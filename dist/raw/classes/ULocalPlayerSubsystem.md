# ULocalPlayerSubsystem — Unreal Engine 5.9 Class Reference

> Auto-managed singleton subsystem scoped to each local player—ideal for split-screen-safe HUD managers, input profiles, and accessibility preferences.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/LocalPlayerSubsystem.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULocalPlayerSubsystem/

## Overview

ULocalPlayerSubsystem is instantiated automatically by Unreal for every ULocalPlayer (1 in single-player/online, 2–4 in couch split-screen) and persists across level transitions for as long as that player remains signed in. It keeps player-specific client systems cleanly isolated without cluttering APlayerController.

**When to use:** Subclass ULocalPlayerSubsystem for per-player client features that survive map loads: HUD/UI routers, Enhanced Input helpers, controller vibration settings, or local player profiles.

## Key Lifecycle Events

- `Initialize()`: Called once when the LocalPlayer is created.
- `Deinitialize()`: Called when the LocalPlayer is removed or the game exits.

## Core Functions

### GetLocalPlayer

```cpp
template<typename LocalPlayerType = ULocalPlayer> LocalPlayerType* GetLocalPlayer() const
```

Returns the owning ULocalPlayer (or your custom ULocalPlayer subclass).

**Blueprint node:** N/A (C++ subsystem method)

**Gotcha:** Use GetLocalPlayer()->GetPlayerController(GetWorld()) to reach the player's current APlayerController (which changes across Seamless/Non-Seamless map loads).

```cpp
if (ULocalPlayer* LP = PlayerController->GetLocalPlayer())
{
    if (UPlayerProfileSubsystem* ProfileSub = LP->GetSubsystem<UPlayerProfileSubsystem>())
    {
        ProfileSub->ApplyAccessibilitySettings();
    }
}
```

### Initialize

```cpp
virtual void Initialize(FSubsystemCollectionBase& Collection)
```

Lifecycle hook invoked automatically when the subsystem is created for a LocalPlayer.

- `Collection`: Subsystem collection—call Collection.InitializeDependency<UOtherSub>() to guarantee init order.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Dedicated servers have NO LocalPlayers, so ULocalPlayerSubsystems never instantiate on dedicated servers—perfect for client-only logic.

```cpp
void UMyPlayerSettingsSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    Collection.InitializeDependency<UEnhancedInputLocalPlayerSubsystem>();
    LoadSavedPreferences();
}
```

### Deinitialize

```cpp
virtual void Deinitialize()
```

Cleanup hook called when the LocalPlayer is destroyed or PIE stops.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Always unbind delegates and flush unsaved settings in Deinitialize() to keep PIE restarts clean.

```cpp
void UMyPlayerSettingsSubsystem::Deinitialize()
{
    SavePreferencesToDisk();
    Super::Deinitialize();
}
```

### ShouldCreateSubsystem

```cpp
virtual bool ShouldCreateSubsystem(UObject* Outer) const
```

Optional filter returning false to skip creating this subsystem (for example, if a Blueprint subclass replaces it).

- `Outer`: The ULocalPlayer requesting subsystem creation.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Return Super::ShouldCreateSubsystem(Outer) when overriding so engine rules stay respected.

```cpp
bool UMyBaseLocalSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    TArray<UClass*> Derived;
    GetDerivedClasses(GetClass(), Derived, false);
    return Derived.Num() == 0 && Super::ShouldCreateSubsystem(Outer);
}
```
