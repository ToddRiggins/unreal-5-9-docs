# UEnhancedPlayerInput — Unreal Engine 5.9 Class Reference

> Per-player object that evaluates Enhanced Input mappings and stores the runtime state of each action.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "EnhancedPlayerInput.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedPlayerInput/

## Overview

Every local player controller owns a UPlayerInput. When the project uses Enhanced Input, that object is a UEnhancedPlayerInput. It holds the applied mapping contexts, evaluates keys, runs modifiers and triggers, and dispatches callbacks through the input component stack. Game code usually changes controls through UEnhancedInputLocalPlayerSubsystem and reads results from UEnhancedPlayerInput.

**When to use:** Use UEnhancedInputLocalPlayerSubsystem to add and remove mapping contexts. Use UEnhancedPlayerInput to poll an action's value, inspect its runtime instance, or inject simulated input. For callback-driven controls, bind actions on UEnhancedInputComponent.

## Key Properties

- `ActionInstanceData` (`TMap<TObjectPtr<const UInputAction>, FInputActionInstance>`): Protected runtime instances, keyed by Input Action. Read individual entries with FindActionInstanceData().
- `EnhancedActionMappings` (`TArray<FEnhancedActionKeyMapping>`): Private list of currently active key mappings. Read it through GetEnhancedActionMappingsView().
- `CurrentInputMode` (`FGameplayTagContainer`): Private set of gameplay tags describing the current input mode. Read it with GetCurrentInputMode().

## Core Functions

### GetActionValue

```cpp
FInputActionValue GetActionValue(TObjectPtr<const UInputAction> ForAction) const
```

Returns the current value of an action for this player.

- `ForAction (const UInputAction*)`: Input Action to read.

**Blueprint node:** C++ only

**Gotcha:** If the action is not currently triggering, this returns a zero value of the appropriate type, even if the player is partway through a hold trigger.

```cpp
#include "EnhancedPlayerInput.h"

if (UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))
{
    const FVector2D Move = Input->GetActionValue(MoveAction).Get<FVector2D>();
    UE_LOG(LogTemp, Verbose, TEXT("Move: %s"), *Move.ToString());
}
```

### FindActionInstanceData

```cpp
const FInputActionInstance* FindActionInstanceData(TObjectPtr<const UInputAction> ForAction) const
```

Finds the runtime instance of an action, or returns nullptr if that action is not available.

- `ForAction (const UInputAction*)`: Input Action whose state is requested.

**Blueprint node:** C++ only

**Gotcha:** Check for nullptr before using the returned pointer.

```cpp
if (const UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))
{
    if (const FInputActionInstance* State = Input->FindActionInstanceData(ReloadAction))
    {
        ReloadProgress = State->GetElapsedTime();
    }
}
```

### InjectInputForAction

```cpp
void InjectInputForAction(TObjectPtr<const UInputAction> Action, FInputActionValue RawValue, const TArray<UInputModifier*>& Modifiers = {}, const TArray<UInputTrigger*>& Triggers = {})
```

Simulates input for an action, running its modifiers and delegates as if the input came from the underlying input system. The action's own modifiers and triggers are applied as well.

- `Action`: Input Action to simulate.
- `RawValue (FInputActionValue)`: Raw simulated input.
- `Modifiers`: Additional modifiers for this injected input.
- `Triggers`: Additional triggers for this injected input.

**Blueprint node:** C++ only

**Gotcha:** Construct the value with the type declared by the target Input Action.

```cpp
// An on-screen touch joystick drives the same movement action as the keyboard.
if (UEnhancedPlayerInput* Input = Cast<UEnhancedPlayerInput>(PC->PlayerInput))
{
    Input->InjectInputForAction(MoveAction, FInputActionValue(TouchStickValue));
}
```

### GetEnhancedActionMappingsView

```cpp
TConstArrayView<const FEnhancedActionKeyMapping> GetEnhancedActionMappingsView() const
```

Returns a read-only view of the current Enhanced Input action mappings.

**Blueprint node:** C++ only

**Gotcha:** Do not keep references to these mappings or their triggers and modifiers. They are recreated whenever control mappings are rebuilt.

```cpp
#include "EnhancedInputLibrary.h"

int32 RemappableCount = 0;
for (const FEnhancedActionKeyMapping& Mapping : Input->GetEnhancedActionMappingsView())
{
    if (UEnhancedInputLibrary::IsActionKeyMappingPlayerMappable(Mapping))
    {
        ++RemappableCount;
    }
}
```

### AddIgnoredKey

```cpp
void AddIgnoredKey(const FKey& Key, const UInputAction* Action)
```

Skips one key-to-action mapping until the key is released or is observed to be no longer held.

- `Key (FKey)`: Key to ignore.
- `Action (const UInputAction*)`: Action whose mapping to that key is skipped.

**Blueprint node:** C++ only

**Gotcha:** RemoveIgnoredKey(Key) clears the ignored marker for every action mapped to that key.

```cpp
// Closing a menu with Space should not also make the character jump.
Input->AddIgnoredKey(EKeys::SpaceBar, JumpAction);
```

### FlushPressedKeys

```cpp
virtual void FlushPressedKeys() override
```

Clears the player's pressed-key state, for example when control passes from gameplay to a menu.

**Blueprint node:** Flush Player Input (UEnhancedInputLibrary)

```cpp
void AMyPlayerController::OpenPauseMenu()
{
    if (PlayerInput)
    {
        PlayerInput->FlushPressedKeys();
    }
    SetPause(true);
}
```
