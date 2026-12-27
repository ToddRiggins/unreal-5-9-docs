# UGameFrameworkComponentManager — Unreal Engine 5.9 Class Reference

> Lyra-style GameInstance subsystem that dynamically injects gameplay components onto actors at spawn and broadcasts extension events across decoupled features.

- **Module:** `ModularGameplay` (`PublicDependencyModuleNames.Add("ModularGameplay");`)
- **Include:** `#include "Components/GameFrameworkComponentManager.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameFrameworkComponentManager/

## Overview

UGameFrameworkComponentManager lets Game Feature Plugins and modular systems attach components (like inventory, health, or weapon managers) to ACharacter, APlayerController, or AGameState classes without editing those base classes directly. Actors opt in by calling AddReceiver() in PreInitializeComponents(), and feature modules register AddComponentRequest() or SendExtensionEvent() to coordinate initialization cleanly.

**When to use:** Use UGameFrameworkComponentManager when building modular, Lyra-style architectures or Game Feature Plugins where features inject components onto existing actors without tight coupling.

## Key Lifecycle Events

- `AddReceiver(AActor* Receiver)`: Registers an actor so any pending or future component requests targeting its class are instantiated automatically.
- `RemoveReceiver(AActor* Receiver)`: Unregisters the actor during EndPlay and cleans up extension handles.

## Core Functions

### AddReceiver

```cpp
void AddReceiver(AActor* Receiver, bool bAddOnlyInGameWorlds = true)
```

Registers an actor as a receiver so modular component requests matching its class (or base class) are automatically spawned on it.

- `Receiver`: Actor opting in to modular component injection (typically called in PreInitializeComponents).
- `bAddOnlyInGameWorlds`: When true, skips editor preview worlds.

**Blueprint node:** Add Receiver

**Gotcha:** Call AddReceiver(this) in PreInitializeComponents() and RemoveReceiver(this) in EndPlay(), or derive from AModularCharacter / AModularPlayerController which do this automatically.

```cpp
void AMyModularCharacter::PreInitializeComponents()
{
    Super::PreInitializeComponents();
    UGameFrameworkComponentManager::AddGameFrameworkComponentReceiver(this);
}
```

### AddComponentRequest

```cpp
TSharedPtr<FComponentRequestHandle> AddComponentRequest(const TSoftClassPtr<AActor>& ReceiverClass, TSubclassOf<UActorComponent> ComponentClass, EComponentRequestOptions Options = EComponentRequestOptions::Default)
```

Requests that ComponentClass be added to every existing and future actor matching ReceiverClass for as long as the returned handle stays alive.

- `ReceiverClass`: Soft class pointer to the target actor class (e.g. AMyHeroCharacter).
- `ComponentClass`: UActorComponent subclass to inject.
- `Options`: Optional server-only / client-only creation flags.

**Blueprint node:** Add Component Request (via GameFeatureAction_AddComponents)

**Gotcha:** Store the returned TSharedPtr<FComponentRequestHandle>—as soon as the shared pointer goes out of scope, all injected components are automatically removed!

```cpp
if (auto* GFCM = UGameInstance::GetSubsystem<UGameFrameworkComponentManager>(GetGameInstance()))
{
    GrappleRequestHandle = GFCM->AddComponentRequest(AMyHeroCharacter::StaticClass(), UGrapplingHookComponent::StaticClass());
}
```

### SendExtensionEvent

```cpp
static void SendExtensionEvent(AActor* Receiver, FName EventName, bool bOnlyInGameWorlds = true)
```

Broadcasts a named lifecycle event (such as GameActorReady) to all extension handlers listening on Receiver.

- `Receiver`: Actor on which the milestone occurred.
- `EventName`: Custom FName event tag (e.g. NAME_GameActorReady).
- `bOnlyInGameWorlds`: When true, ignores editor preview worlds.

**Blueprint node:** Send Extension Event

**Gotcha:** Use SendExtensionEvent() to notify injected components once replicated PlayerState or ASC initialization finishes, avoiding fragile BeginPlay ordering bugs.

```cpp
UGameFrameworkComponentManager::SendGameFrameworkComponentExtensionEvent(this, UGameFrameworkComponentManager::NAME_GameActorReady);
```

### AddExtensionHandler

```cpp
TSharedPtr<FComponentRequestHandle> AddExtensionHandler(const TSoftClassPtr<AActor>& ReceiverClass, FExtensionHandlerDelegate ExtensionHandler)
```

Registers a delegate invoked whenever ReceiverClass spawns or receives an extension event.

- `ReceiverClass`: Target actor class to observe.
- `ExtensionHandler`: Delegate receiving (AActor* Actor, FName EventName).

**Blueprint node:** N/A (C++ modular architecture)

**Gotcha:** Just like AddComponentRequest(), keep the returned FComponentRequestHandle alive for as long as you want the handler active.

```cpp
ExtensionHandle = GFCM->AddExtensionHandler(
    APawn::StaticClass(),
    UGameFrameworkComponentManager::FExtensionHandlerDelegate::CreateUObject(this, &UMyFeatureSubsystem::HandlePawnExtension));
```
