# ULocalPlayer — Unreal Engine 5.9 Class Reference

> Represents each physical human player seated at the local machine—owning their split-screen viewport, platform user ID, and ULocalPlayerSubsystems.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/LocalPlayer.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULocalPlayer/

## Overview

ULocalPlayer persists across level transitions (unlike APlayerController, which is recreated on every map load). It owns all ULocalPlayerSubsystems—including UEnhancedInputLocalPlayerSubsystem and UCommonInputSubsystem—handles split-screen viewport rectangles, and provides the player's FPlatformUserId and FUniqueNetId for online services and save games.

**When to use:** Access ULocalPlayer via PlayerController->GetLocalPlayer() to retrieve LocalPlayerSubsystems, query the player's UniqueNetId, or project/deproject screen coordinates.

## Key Properties

- `ViewportClient` (`TObjectPtr<UGameViewportClient>`): Shared game viewport rendering this local player's view.
- `Origin` (`FVector2D`): Normalized top-left viewport origin for split-screen layouts (0..1).
- `Size` (`FVector2D`): Normalized viewport width and height for split-screen layouts (0..1).

## Key Lifecycle Events

- `PlayerAdded(UGameViewportClient* InViewportClient, FPlatformUserId InUserId)`: Called when a local player joins (single-player startup or local co-op join).
- `PlayerRemoved()`: Called when a local co-op player leaves or the game exits.

## Core Functions

### GetSubsystem

```cpp
template<typename TSubsystemClass> TSubsystemClass* GetSubsystem() const
```

Retrieves a ULocalPlayerSubsystem instance (such as UEnhancedInputLocalPlayerSubsystem) scoped specifically to this local player.

**Blueprint node:** Get Local Player Subsystem

**Gotcha:** GetLocalPlayer() returns nullptr for remote multiplayer players and AI controllers—always null-check it before calling GetSubsystem.

```cpp
if (ULocalPlayer* LP = PlayerController->GetLocalPlayer())
{
    if (auto* InputSys = LP->GetSubsystem<UEnhancedInputLocalPlayerSubsystem>())
    {
        InputSys->AddMappingContext(CombatMappingContext, 1);
    }
}
```

### GetPreferredUniqueNetId

```cpp
FUniqueNetIdRepl GetPreferredUniqueNetId() const
```

Returns the player's platform/online unique ID (Steam, EOS, console) for leaderboards, lobbies, and cloud saves.

**Blueprint node:** Get Unique Net Id

**Gotcha:** In offline PIE without an online subsystem logged in, the returned FUniqueNetIdRepl may be invalid; check IsValid() first.

```cpp
if (ULocalPlayer* LP = GetLocalPlayer())
{
    FUniqueNetIdRepl NetId = LP->GetPreferredUniqueNetId();
    if (NetId.IsValid())
    {
        UE_LOG(LogTemp, Log, TEXT("Local Player NetId: %s"), *NetId->ToString());
    }
}
```

### GetPlatformUserId

```cpp
FPlatformUserId GetPlatformUserId() const
```

Returns the OS/console platform user handle associated with this local player's controller and profile.

**Blueprint node:** Get Platform User Id

**Gotcha:** Prefer FPlatformUserId over raw int32 ControllerId in UE 5.9, as console SDKs map multiple devices to one platform user.

```cpp
if (ULocalPlayer* LP = PC->GetLocalPlayer())
{
    const FPlatformUserId UserId = LP->GetPlatformUserId();
}
```

### GetPlayerController

```cpp
APlayerController* GetPlayerController(const UWorld* InWorld) const
```

Returns the APlayerController currently bound to this LocalPlayer in the specified world.

- `InWorld`: Active UWorld to look up the controller in.

**Blueprint node:** Get Player Controller

**Gotcha:** Passing nullptr for InWorld may return a stale controller during seamless travel; always pass GetWorld().

```cpp
if (APlayerController* PC = GetLocalPlayer()->GetPlayerController(GetWorld()))
{
    PC->ClientPlayForceFeedback(ImpactRumble);
}
```
