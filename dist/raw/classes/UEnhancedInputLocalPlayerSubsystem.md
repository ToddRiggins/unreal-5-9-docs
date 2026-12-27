# UEnhancedInputLocalPlayerSubsystem — Unreal Engine 5.9 Class Reference

> Per-local-player subsystem that adds, removes, and prioritizes Input Mapping Contexts (OnFoot, Vehicle, UI).

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "EnhancedInputSubsystems.h"`
- **Category:** Input & Data
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLocalPlayerSubsystem/

## Overview

UEnhancedInputLocalPlayerSubsystem is where you activate UInputMappingContext assets for a player. Because contexts have integer priorities, you can stack a "Vehicle" context (priority 1) on top of "Default" (priority 0) when the player enters a car, then remove it when they step out.

**When to use:** Call ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()) in BeginPlay or AcknowledgePossession to register your Input Mapping Contexts.

## Core Functions

### AddMappingContext

```cpp
virtual void AddMappingContext(const UInputMappingContext* MappingContext, int32 Priority, const FModifyContextOptions& Options = FModifyContextOptions())
```

Activates an Input Mapping Context for this local player. Higher Priority values win when two contexts bind the same key.

- `MappingContext`: The UInputMappingContext asset to enable.
- `Priority`: Integer priority (0 = base gameplay, 1 = vehicle/combat override, 2 = menu).

**Blueprint node:** Add Mapping Context

**Gotcha:** Always check GetLocalPlayer() — on dedicated servers or remote proxies, LocalPlayer is null.

```cpp
if (APlayerController* PC = Cast<APlayerController>(GetController()))
{
    if (auto* Subsystem = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
    {
        Subsystem->AddMappingContext(DefaultMappingContext, /*Priority=*/0);
    }
}
```

### RemoveMappingContext

```cpp
virtual void RemoveMappingContext(const UInputMappingContext* MappingContext, const FModifyContextOptions& Options = FModifyContextOptions())
```

Deactivates a previously added Input Mapping Context (e.g. exiting a vehicle or closing an inventory screen).

- `MappingContext`: The UInputMappingContext asset to remove.

**Blueprint node:** Remove Mapping Context

```cpp
Subsystem->RemoveMappingContext(DrivingMappingContext);
```

### ClearAllMappings

```cpp
virtual void ClearAllMappings()
```

Removes every active mapping context for this player before switching to a totally different mode (like a main menu or cutscene).

**Blueprint node:** Clear All Mappings

```cpp
Subsystem->ClearAllMappings();
Subsystem->AddMappingContext(CutsceneSkipContext, 0);
```

### HasMappingContext

```cpp
bool HasMappingContext(const UInputMappingContext* MappingContext) const
```

Returns true if the given Input Mapping Context is currently active on this local player.

- `MappingContext`: Context asset to check.

**Blueprint node:** Has Mapping Context

```cpp
if (!Subsystem->HasMappingContext(AimingContext))
{
    Subsystem->AddMappingContext(AimingContext, 1);
}
```
