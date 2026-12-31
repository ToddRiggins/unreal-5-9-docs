# FInputActionInstance — Unreal Engine 5.9 Class Reference

> Runtime state of one Enhanced Input action, including its current trigger event, combined value, and how long it has been active.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "InputAction.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionInstance/

## Overview

UEnhancedPlayerInput keeps an FInputActionInstance for each action it evaluates. The instance combines every key or stick mapped to that action, applies modifiers, and runs triggers. Bind an Enhanced Input handler that takes const FInputActionInstance& to read timing information directly, for example to draw a bow charge meter or decide whether releasing a button fires a weak or strong shot.

**When to use:** Use FInputActionInstance when your handler needs timing or trigger state. Use FInputActionValue for simple handlers that only move the character or camera.

## Key Properties

- `SourceAction` (`TObjectPtr<const UInputAction>`): Private reference to the Input Action asset that created this instance. Read it with GetSourceAction().
- `TriggerEvent` (`ETriggerEvent`): Protected current trigger event.
- `LastTriggeredWorldTime` (`float`): Protected world time when the action last evaluated as triggered.
- `ElapsedProcessedTime` (`float`): Protected time accumulated while the action is being processed.
- `ElapsedTriggeredTime` (`float`): Protected time accumulated while the action is triggered.
- `Triggers` (`TArray<TObjectPtr<UInputTrigger>>`): Protected triggers attached to this runtime instance.
- `Modifiers` (`TArray<TObjectPtr<UInputModifier>>`): Protected modifiers attached to this runtime instance.

## Core Functions

### GetValue

```cpp
FInputActionValue GetValue() const
```

Returns the current action value.

**Blueprint node:** C++ only

**Gotcha:** Returns zero whenever the current trigger event is not ETriggerEvent::Triggered.

```cpp
// Handler: void OnSprint(const FInputActionInstance& Instance)
const float SprintAmount = Instance.GetValue().Get<float>();
UE_LOG(LogTemp, Log, TEXT("Sprint amount %.2f"), SprintAmount);
```

### GetElapsedTime

```cpp
float GetElapsedTime() const
```

Returns the total time the action has spent evaluating its triggers, covering both Ongoing and Triggered states.

**Blueprint node:** C++ only

**Gotcha:** Include "InputAction.h" to use FInputActionInstance.

```cpp
void AHeroCharacter::OnChargeShot(const FInputActionInstance& Instance)
{
    const float Charge = FMath::Clamp(Instance.GetElapsedTime() / 1.5f, 0.f, 1.f);
    UpdateChargeMeter(Charge);
}
```

### GetTriggeredTime

```cpp
float GetTriggeredTime() const
```

Returns only the time during which the action has been actively triggered.

**Blueprint node:** C++ only

```cpp
// Bound to ETriggerEvent::Triggered on a hold action.
if (Instance.GetTriggeredTime() > 2.f)
{
    OverheatBeamWeapon();
}
```

### GetTriggerEvent

```cpp
ETriggerEvent GetTriggerEvent() const
```

Returns the current trigger event for the action.

**Blueprint node:** C++ only

```cpp
if (Instance.GetTriggerEvent() == ETriggerEvent::Completed)
{
    ReleaseChargedArrow();
}
else if (Instance.GetTriggerEvent() == ETriggerEvent::Canceled)
{
    CancelChargedArrow();
}
```

### GetLastTriggeredWorldTime

```cpp
float GetLastTriggeredWorldTime() const
```

Returns the world time at which the action was last actively triggered.

**Blueprint node:** C++ only

**Gotcha:** Use the same world clock as the player whose input you are inspecting.

```cpp
const float SinceLastDodge = GetWorld()->GetTimeSeconds() - Instance.GetLastTriggeredWorldTime();
UE_LOG(LogTemp, Verbose, TEXT("Last dodge input %.2f seconds ago"), SinceLastDodge);
```

### GetSourceAction

```cpp
TObjectPtr<const UInputAction> GetSourceAction() const
```

Returns the Input Action asset behind this instance, allowing one handler to serve several actions.

**Blueprint node:** C++ only

```cpp
const UInputAction* Action = Instance.GetSourceAction();
if (Action == JumpAction)
{
    Jump();
}
else if (Action == CrouchAction)
{
    Crouch();
}
```
