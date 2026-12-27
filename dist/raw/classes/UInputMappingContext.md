# UInputMappingContext — Unreal Engine 5.9 Class Reference

> Enhanced Input keybinding layer that maps physical keys, mouse axes, and gamepad inputs to UInputAction assets with triggers, modifiers, and priority stacking.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputMappingContext.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputMappingContext/

## Overview

UInputMappingContext (IMC) groups related control bindings into swappable priority layers—such as IMC_OnFoot, IMC_Vehicle, IMC_Swimming, and IMC_UI. You add or remove contexts dynamically on UEnhancedInputLocalPlayerSubsystem so entering a vehicle or opening a radial wheel cleanly overrides conflicting keys without tangled boolean branches.

**When to use:** Use UInputMappingContext for every control scheme layer in your game, and stack/swap them via UEnhancedInputLocalPlayerSubsystem::AddMappingContext().

## Key Properties

- `Mappings` (`TArray<FEnhancedActionKeyMapping>`): List of key-to-UInputAction bindings, complete with per-key Triggers (Hold, Tap) and Modifiers (Swizzle, Negate, DeadZone).

## Core Functions

### MapKey

```cpp
FEnhancedActionKeyMapping& MapKey(const UInputAction* Action, FKey ToKey)
```

Programmatically binds a physical FKey (keyboard, mouse, or gamepad button) to a UInputAction inside this context.

- `Action`: Target UInputAction asset.
- `ToKey`: Physical key (e.g., EKeys::SpaceBar, EKeys::Gamepad_FaceButton_Bottom).

**Blueprint node:** Map Key

**Gotcha:** For player-customizable key remapping at runtime, use UEnhancedInputUserSettings (UE 5.3+) rather than mutating the shared IMC asset directly.

```cpp
if (UEnhancedInputLocalPlayerSubsystem* InputSub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
{
    InputSub->AddMappingContext(VehicleMappingContext, /*Priority=*/ 10);
}
```

### UnmapKey

```cpp
void UnmapKey(const UInputAction* Action, FKey Key)
```

Removes a specific key binding for the given UInputAction from this context.

- `Action`: Target UInputAction.
- `Key`: Physical FKey to unbind.

**Blueprint node:** Unmap Key

**Gotcha:** After modifying mappings at runtime, call InputSub->RequestRebuildControlMappings() so active input processing reflects the change immediately.

```cpp
if (UEnhancedInputLocalPlayerSubsystem* InputSub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
{
    InputSub->RemoveMappingContext(VehicleMappingContext);
}
```

### GetMappings

```cpp
const TArray<FEnhancedActionKeyMapping>& GetMappings() const
```

Returns all action-to-key mappings configured inside this context—handy for generating dynamic controls-help screens.

**Blueprint node:** Get Mappings

**Gotcha:** Use InputSub->QueryKeysMappedToAction(Action) when you want the player's currently active keys across ALL stacked contexts (including user remaps).

```cpp
for (const FEnhancedActionKeyMapping& Mapping : OnFootContext->GetMappings())
{
    if (Mapping.Action == JumpAction)
    {
        UE_LOG(LogTemp, Log, TEXT("Jump bound to: %s"), *Mapping.Key.GetDisplayName().ToString());
    }
}
```

### UnmapAllKeysFromAction

```cpp
void UnmapAllKeysFromAction(const UInputAction* Action)
```

Clears every key binding associated with a specific UInputAction in this context.

- `Action`: UInputAction whose bindings should be cleared.

**Blueprint node:** Unmap All Keys from Action

**Gotcha:** Useful before re-populating a runtime-created transient UInputMappingContext.

```cpp
RuntimeContext->UnmapAllKeysFromAction(InteractAction);
RuntimeContext->MapKey(InteractAction, NewInteractKey);
```
