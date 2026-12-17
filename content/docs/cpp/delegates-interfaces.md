---
title: "Delegates, Interfaces & Subsystems"
description: "Use native and dynamic delegates, implement UINTERFACE contracts for C++ and Blueprint, structure systems as subsystems, and load soft references safely in UE 5.9."
section: cpp
order: 5
level: Intermediate
tags: [cpp, delegates, interfaces, subsystems, soft-references]
updated: "2026-12-17"
official:
  - title: "Delegates and Lambda Functions in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/delegates-and-lambda-functions-in-unreal-engine?application_version=5.9"
  - title: "Interfaces in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9"
  - title: "Event Dispatchers and Delegates Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine?application_version=5.9"
---

Delegates decouple a sender from the code that reacts to it: an actor broadcasts "I took damage" and whatever cares — a HUD, an AI controller, a quest system — binds a callback. Interfaces let unrelated classes share a contract such as `ReactToTrigger`. Subsystems give engine-managed systems a defined lifetime without adding singleton actors. This page covers all three, plus soft references for on-demand asset loading.

## Delegates: native vs. dynamic

| Family | Declaration | Blueprint | Binding | Broadcast / execute |
|---|---|---|---|---|
| Single-cast native | `DECLARE_DELEGATE[_RetVal][_OneParam...]` | No | `BindUObject`, `BindSP`, `BindRaw`, `BindLambda`, `BindStatic` | `Execute`, `ExecuteIfBound` |
| Multicast native | `DECLARE_MULTICAST_DELEGATE[_OneParam...]` | No | `AddUObject`, `AddSP`, `AddLambda`, `AddWeakLambda` | `Broadcast` |
| Single-cast dynamic | `DECLARE_DYNAMIC_DELEGATE[_OneParam...]` | As a parameter | `BindUFunction` (UFUNCTION target) | `Execute`, `IsBound` |
| Multicast dynamic | `DECLARE_DYNAMIC_MULTICAST_DELEGATE[_OneParam...]` | Yes, event dispatcher | `AddDynamic`, `AddUniqueDynamic`, `RemoveDynamic`, `RemoveAll` | `Broadcast` |
| Event | `DECLARE_EVENT(OwnerClass, FEventName)` | No | `AddUObject`, `AddLambda` | `Broadcast` restricted to the owning class |
| Sparse dynamic multicast | `DECLARE_DYNAMIC_MULTICAST_SPARSE_DELEGATE_...` | Yes | Same as dynamic multicast | Same as dynamic multicast |

- **Native delegates** are fast and support lambdas, but are invisible to reflection and cannot be `UPROPERTY()` members or Blueprint dispatchers.
- **Dynamic delegates** are reflected, bind by UFUNCTION name, and can be exposed to Blueprint at the cost of a reflection lookup.
- **Sparse dynamic delegates** are dynamic multicast delegates with sparse storage, used by engine component events such as `OnComponentBeginOverlap` and `OnComponentHit`; bind them like any dynamic multicast delegate.
- **Events** (`DECLARE_EVENT`) are native multicast delegates whose `Broadcast` is private to the declaring class.

Dynamic macros take parameter names; native macros take only types. For example, `DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnHealthChanged, float, NewHealth, float, NewMaxHealth)` declares a Blueprint-assignable event with two float parameters.

### Multicast event dispatcher in C++

```cpp
// HealthOrb.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "HealthOrb.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FOnHealthChanged, float, NewHealth, float, NewMaxHealth);

UCLASS(Blueprintable)
class MYGAME_API AHealthOrb : public AActor
{
    GENERATED_BODY()

public:
    UPROPERTY(BlueprintAssignable, Category = "Events")
    FOnHealthChanged OnHealthChanged;

    UFUNCTION(BlueprintCallable, Category = "Health")
    void ApplyDamage(float Amount);

private:
    float Health = 100.0f;
    float MaxHealth = 100.0f;
};
```

```cpp
// HealthOrb.cpp
#include "HealthOrb.h"

void AHealthOrb::ApplyDamage(float Amount)
{
    Health = FMath::Clamp(Health - Amount, 0.0f, MaxHealth);
    OnHealthChanged.Broadcast(Health, MaxHealth);
}
```

The receiver binds in `BeginPlay` and unbinds in `EndPlay`. The handler **must** be a `UFUNCTION()` whose parameter list matches the delegate exactly:

```cpp
// HealthBarActor.h (excerpt)
UFUNCTION()
void HandleHealthChanged(float NewHealth, float NewMaxHealth);

// HealthBarActor.cpp
void AHealthBarActor::BeginPlay()
{
    Super::BeginPlay();
    if (Orb)
    {
        Orb->OnHealthChanged.AddDynamic(this, &AHealthBarActor::HandleHealthChanged);
    }
}

void AHealthBarActor::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    if (Orb)
    {
        Orb->OnHealthChanged.RemoveDynamic(this, &AHealthBarActor::HandleHealthChanged);
    }
    Super::EndPlay(EndPlayReason);
}

void AHealthBarActor::HandleHealthChanged(float NewHealth, float NewMaxHealth)
{
    // Update UI...
}
```

`RemoveAll(this)` removes every dynamic binding for that object. Calling `Broadcast` with no listener bound is safe; `IsBound()` tells you whether anything will run.

:::note Native multicast delegates
Native multicast delegates use `AddUObject(this, &AClass::Handler)` and `RemoveAll(this)` or `Remove(Handle)`. The handler does not need `UFUNCTION()`. Use `AddWeakLambda(this, [this]() { ... })` when capturing `this` in a lambda bound to a long-lived delegate, so the binding stops firing after the object is destroyed. Native single-cast delegates use `BindUObject` / `BindLambda` and `ExecuteIfBound(...)`.
:::

### Dynamic single-cast delegates

When a single callback must be passed around or stored, use `DECLARE_DYNAMIC_DELEGATE_*` and bind a UFUNCTION by name with `BindUFunction`:

```cpp
DECLARE_DYNAMIC_DELEGATE_OneParam(FOnItemPicked, FName, ItemId);

UPROPERTY()
FOnItemPicked OnItemPicked;

void APickupSpawner::HandleItemPicked(FName ItemId)
{
    // UFUNCTION target...
}
```

```cpp
OnItemPicked.BindUFunction(this, FName("HandleItemPicked"));
if (OnItemPicked.IsBound())
{
    OnItemPicked.Execute(FName("Key"));
}
```

:::tabs
:::tab C++
Native multicast delegates (`DECLARE_MULTICAST_DELEGATE_*`) are the lowest-overhead choice for C++-to-C++ notifications. Broadcast with `OnDamaged.Broadcast(Damage)`; subscribe with `OnDamaged.AddUObject(this, &ASystem::HandleDamaged)`. Remember that native single-cast delegates must be checked with `IsBound()` before `Execute` or called with `ExecuteIfBound`.
:::
:::tab Blueprint
A `BlueprintAssignable` dynamic multicast delegate appears in the My Blueprint panel and Details panel as an event dispatcher (the Blueprint name for the C++ `FOnHealthChanged` is **On Health Changed**). Drag **Assign On Health Changed** in the Event Graph to create an event node, or call **Call On Health Changed** from another Blueprint to broadcast it. Blueprint event dispatch graphs are evaluated synchronously at the broadcast call.
:::
:::

## Interfaces

A `UINTERFACE` is a reflected contract. It uses two classes: an empty `U`-prefixed class that exposes the interface to reflection, and an `I`-prefixed class that declares the functions. Classes implement it by inheriting from the `I` class.

```cpp
// Interactable.h
#pragma once

#include "CoreMinimal.h"
#include "UObject/Interface.h"
#include "Interactable.generated.h"

UINTERFACE(MinimalAPI, Blueprintable)
class UInteractable : public UInterface
{
    GENERATED_BODY()
};

class IInteractable
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Interaction")
    bool ReactToTrigger(AActor* TriggerActor);
};
```

`BlueprintNativeEvent` gives C++ a default implementation named `ReactToTrigger_Implementation`, while allowing Blueprint classes to override it. A `BlueprintImplementableEvent` interface function is defined only in Blueprint. Pure C++ interface functions (no `UFUNCTION`) must be `virtual` and cannot be implemented by Blueprint classes.

Implementing in an actor:

```cpp
// Trap.h (excerpt)
UCLASS(Blueprintable)
class MYGAME_API ATrap : public AActor, public IInteractable
{
    GENERATED_BODY()

public:
    virtual bool ReactToTrigger_Implementation(AActor* TriggerActor) override;
};

// Trap.cpp
bool ATrap::ReactToTrigger_Implementation(AActor* TriggerActor)
{
    UE_LOG(LogTemp, Log, TEXT("%s triggered by %s"), *GetName(), *GetNameSafe(TriggerActor));
    return true;
}
```

Calling an interface function from C++ uses the generated `Execute_` wrapper, which works for C++ implementers and Blueprint implementers alike:

```cpp
void ATriggerVolume::Trigger(AActor* Target)
{
    if (Target && Target->Implements<UInteractable>())
    {
        IInteractable::Execute_ReactToTrigger(Target, this);
    }
}
```

- `Target->Implements<UInteractable>()` (or `Target->GetClass()->ImplementsInterface(UInteractable::StaticClass())`) checks both C++ and Blueprint implementations.
- `Cast<IInteractable>(Target)` succeeds only for C++ implementations; Blueprint-only implementers return `nullptr`.
- `TScriptInterface<IInteractable>` stores both the object and its interface pointer, works with Blueprint-only implementers when accessed through `Execute_`, and can be held in a `UPROPERTY()`.

:::tabs
:::tab C++
Add `UInteractable` with `MinimalAPI` to the `UINTERFACE` declaration when the interface is used across modules. Implement `_Implementation` in C++ for `BlueprintNativeEvent` functions; for `BlueprintImplementableEvent` functions, never define them in C++ — call `IInteractable::Execute_FunctionName(Object, Args...)` instead. Avoid calling `FunctionName_Implementation` directly on objects that may be Blueprint subclasses; always go through `Execute_`.
:::
:::tab Blueprint
Open a Blueprint class, go to **Class Settings → Interfaces → Add**, and pick **Interactable**. The **React To Trigger** event appears in the Event Graph; implement it and return a bool. Blueprint classes can also implement Blueprint interfaces created in the Blueprint editor. From Blueprint, call interface functions with the interface message node or a Cast to the interface; in C++, always use `Execute_` for Blueprint-implementable interfaces.
:::
:::

## Subsystems

Subsystems are automatically created `UObject`s that share the lifetime of an engine construct. They replace ad-hoc singletons and GameMode actors used only as data holders. Override `Initialize` and `Deinitialize` for setup and cleanup, `ShouldCreateSubsystem` to conditionally skip creation, and call `Collection.InitializeDependency<T>()` in `Initialize` when one subsystem must exist before another.

| Subsystem base | Lifetime | Getter | Module notes |
|---|---|---|---|
| `UEngineSubsystem` | Engine process | `GEngine->GetEngineSubsystem<T>()` | Engine module; global services |
| `UEditorSubsystem` | Editor session only | `GEditor->GetEditorSubsystem<T>()` | Editor modules only; guard with `#if WITH_EDITOR`; include `"EditorSubsystem.h"` |
| `UGameInstanceSubsystem` | Game instance, across level loads | `GetGameInstance()->GetSubsystem<T>()` | Runtime module; save systems, persistent services |
| `UWorldSubsystem` | One world/map | `GetWorld()->GetSubsystem<T>()` | Runtime module; `UTickableWorldSubsystem` ticks with the world; `OnWorldBeginPlay(UWorld&)` |
| `ULocalPlayerSubsystem` | One local player | `LocalPlayer->GetSubsystem<T>()` | Per-player UI/input state |

A GameInstance subsystem that persists inventory across maps:

```cpp
// InventorySubsystem.h
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "InventorySubsystem.generated.h"

UCLASS()
class MYGAME_API UInventorySubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;
    virtual bool ShouldCreateSubsystem(UObject* Outer) const override;

    UFUNCTION(BlueprintCallable, Category = "Inventory")
    void AddItem(FName ItemId, int32 Count = 1);

    UFUNCTION(BlueprintPure, Category = "Inventory")
    int32 GetItemCount(FName ItemId) const;

private:
    TMap<FName, int32> Items;
};
```

```cpp
// InventorySubsystem.cpp
#include "InventorySubsystem.h"
#include "Subsystems/SubsystemCollection.h"

void UInventorySubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    Items.Reserve(32);

    // If this subsystem needs another one ready first:
    // UCurrencySubsystem* Currency = Collection.InitializeDependency<UCurrencySubsystem>();
}

void UInventorySubsystem::Deinitialize()
{
    Items.Reset();
    Super::Deinitialize();
}

bool UInventorySubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    return Super::ShouldCreateSubsystem(Outer) && !IsRunningCommandlet();
}

void UInventorySubsystem::AddItem(FName ItemId, int32 Count)
{
    Items.FindOrAdd(ItemId) += Count;
}

int32 UInventorySubsystem::GetItemCount(FName ItemId) const
{
    const int32* Found = Items.Find(ItemId);
    return Found ? *Found : 0;
}
```

Access it from an actor or component:

```cpp
if (UGameInstance* GameInstance = GetGameInstance())
{
    if (UInventorySubsystem* Inventory = GameInstance->GetSubsystem<UInventorySubsystem>())
    {
        Inventory->AddItem(FName("Key"));
        UE_LOG(LogTemp, Log, TEXT("Keys: %d"), Inventory->GetItemCount(FName("Key")));
    }
}
```

- Subsystems do not need to be added to actors, levels, or the `UPROPERTY` chain — the owning construct creates and roots them.
- `ULocalPlayerSubsystem` is the right home for per-player state; get it through `LocalPlayer->GetSubsystem<T>()` or `ULocalPlayer::GetSubsystem<T>(LocalPlayer)`.
- Blueprint can access GameInstance, World, and LocalPlayer subsystems through the `Get Game Instance Subsystem` / `Get World Subsystem` / `Get Local Player Subsystem` nodes (`USubsystemBlueprintLibrary`), or through your own `BlueprintCallable` wrapper functions.
- A `UWorldSubsystem` is recreated on map change; never cache one across level loads or keep a `UWorld*` in a GameInstance subsystem.

## Soft references

A hard `UPROPERTY() TObjectPtr<UStaticMesh>` reference loads its asset whenever the owning object loads and keeps it in memory. For large optional assets, store a soft reference and choose when to load it:

```cpp
UPROPERTY(EditDefaultsOnly, Category = "Assets")
TSoftObjectPtr<UStaticMesh> PreviewMesh;
```

```cpp
// Blocking load: acceptable for menus and small preloads, not during combat.
if (UStaticMesh* Mesh = PreviewMesh.LoadSynchronous())
{
    MeshComponent->SetStaticMesh(Mesh);
}
```

For asynchronous loading, ask the asset manager's streamable manager:

```cpp
#include "Engine/AssetManager.h"
#include "Engine/StreamableManager.h"

void ATrophyCase::RequestPreviewMesh()
{
    if (PreviewMesh.IsNull())
    {
        return;
    }

    UAssetManager::GetStreamableManager().RequestAsyncLoad(
        PreviewMesh.ToSoftObjectPath(),
        FStreamableDelegate::CreateUObject(this, &ATrophyCase::OnPreviewMeshLoaded));
}

void ATrophyCase::OnPreviewMeshLoaded()
{
    if (UStaticMesh* LoadedMesh = PreviewMesh.Get())
    {
        MeshComponent->SetStaticMesh(LoadedMesh);
    }
}
```

`TSoftObjectPtr` is editor-pickable and path-serialized. `LoadSynchronous()` returns the loaded object or `nullptr` and blocks the game thread. `RequestAsyncLoad` returns a `TSharedPtr<FStreamableHandle>`; keep it if you need to query progress, cancel, or hold the asset beyond the callback. The callback runs on the game thread; check that the requesting object is still valid before using it, and assign the loaded asset to a real `UPROPERTY`/component reference if it must stay loaded.

Pitfalls:

- Soft references are not loaded automatically; `Get()` returns null until something loads the asset.
- Once loaded, the asset is garbage-collected unless a hard reference (a `UPROPERTY` on a reachable object, or a live streamable handle) keeps it alive.
- Moving or renaming an asset breaks a raw `FSoftObjectPath` unless redirectors fix it.

See [C++ Cookbook: Recipes for Gameplay](doc/cpp/cookbook) for end-to-end uses of these patterns, [Gameplay Framework](doc/gameplay/framework) for how GameInstance, World, and player objects relate, and [Enhanced Input in 5.9](doc/gameplay/enhanced-input) for the input subsystem setup built on `ULocalPlayerSubsystem`.
