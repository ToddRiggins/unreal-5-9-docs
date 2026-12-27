# UEnhancedInputComponent — Unreal Engine 5.9 Class Reference

> Binds UInputAction assets to your C++ handler functions inside SetupPlayerInputComponent().

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "EnhancedInputComponent.h"`
- **Category:** Input & Data
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputComponent/

## Overview

UEnhancedInputComponent replaces the legacy Action/Axis input bindings. In your Pawn or PlayerController, cast the provided UInputComponent to UEnhancedInputComponent and call BindAction() to receive strongly typed FInputActionValue callbacks for Started, Triggered, Ongoing, Canceled, and Completed events.

**When to use:** Use UEnhancedInputComponent in SetupPlayerInputComponent() on every player-controlled Pawn/Character or PlayerController. Remember to add "EnhancedInput" to PublicDependencyModuleNames in your Build.cs.

## Core Functions

### BindAction

```cpp
template<class UserClass, typename FuncType> FEnhancedInputActionEventBinding& BindAction(const UInputAction* Action, ETriggerEvent TriggerEvent, UserClass* Object, FuncType Func)
```

Connects a UInputAction asset and trigger state (Started, Triggered, Completed) to a C++ member function.

- `Action`: Pointer to your UInputAction asset (usually a UPROPERTY assigned in Blueprint).
- `TriggerEvent`: Started (pressed), Triggered (held/axis), Completed (released), or Canceled.
- `Object, Func`: this and your handler method taking (const FInputActionValue& Value) or ().

**Blueprint node:** EnhancedInputAction <ActionName> event node

```cpp
void AHeroCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        EIC->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AHeroCharacter::Move);
        EIC->BindAction(LookAction, ETriggerEvent::Triggered, this, &AHeroCharacter::Look);
        EIC->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
        EIC->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
    }
}
```

### BindActionValue

```cpp
FEnhancedInputActionValueBinding& BindActionValue(const UInputAction* Action)
```

Lets you poll an Input Action's current value on demand without registering a callback function.

- `Action`: The UInputAction to track.

**Blueprint node:** Get <ActionName> Action Value

```cpp
const FEnhancedInputActionValueBinding& ThrottleVal = EIC->BindActionValue(ThrottleAction);
```

### RemoveBindingByHandle

```cpp
bool RemoveBindingByHandle(const uint32 Handle)
```

Unbinds a single action binding cleanly using the handle returned by BindAction().GetHandle().

- `Handle`: uint32 handle saved when calling BindAction().GetHandle().

**Blueprint node:** N/A (C++ dynamic binding cleanup)

```cpp
EIC->RemoveBindingByHandle(LockpickBindingHandle);
```

### ClearActionBindings

```cpp
void ClearActionBindings()
```

Removes all Enhanced Input action bindings from this component (useful before re-binding for a different control scheme).

**Blueprint node:** N/A (C++ runtime reset)

```cpp
EIC->ClearActionBindings();
```
