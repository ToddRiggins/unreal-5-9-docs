# UInputComponent — Unreal Engine 5.9 Class Reference

> Component that connects player input to an actor's functions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/InputComponent.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputComponent/

## Overview

UInputComponent stores input bindings. Pawns receive one when possessed, and any actor can enable input to receive its own bindings. The base component binds named actions and axes from the project input settings, or binds directly to keys. UEnhancedInputComponent derives from UInputComponent and adds bindings for Enhanced Input action assets. Each player has a stack of input components; priority and blocking decide which component receives input first.

**When to use:** Use UEnhancedInputComponent for new game controls. Keep using UInputComponent for legacy bindings, direct debug keys, or shared logic such as clearing bindings and blocking input to lower components.

## Key Properties

- `Priority` (`int32`): Priority assigned to this component when it is pushed onto the input stack.
- `bBlockInput` (`uint8`): When true, prevents input from reaching components lower on the input stack.

## Core Functions

### BindAction

```cpp
template<class UserClass> FInputActionBinding& BindAction(const FName ActionName, const EInputEvent KeyEvent, UserClass* Object, typename FInputActionHandlerSignature::TMethodPtr<UserClass> Func)
```

Binds a member function to an action mapping defined in the project input settings.

- `ActionName (FName)`: Name of the action mapping in project settings.
- `KeyEvent (EInputEvent)`: Event that runs the handler, such as IE_Pressed or IE_Released.
- `Object / Func`: Object to call and its handler function.

**Blueprint node:** Input Action events

**Gotcha:** UEnhancedInputComponent deletes this legacy overload by default. Call through the base UInputComponent pointer, or migrate the binding to an Input Action asset. The returned reference is valid only until another action is bound.

```cpp
#include "Components/InputComponent.h"

// PlayerInputComponent is the UInputComponent passed to SetupPlayerInputComponent.
PlayerInputComponent->BindAction(TEXT("Interact"), IE_Pressed, this, &AHeroCharacter::Interact);
```

### BindKey

```cpp
template<class UserClass> FInputKeyBinding& BindKey(const FKey Key, const EInputEvent KeyEvent, UserClass* Object, typename FInputActionHandlerSignature::TMethodPtr<UserClass> Func)
```

Binds a handler directly to a specific key without creating a named mapping.

- `Key (FKey)`: The key to listen for.
- `KeyEvent (EInputEvent)`: Key event that triggers the handler.

**Blueprint node:** Keyboard Event

**Gotcha:** Hard-coded keys cannot be remapped easily by players. Prefer Enhanced Input actions for normal gameplay controls.

```cpp
InputComponent->BindKey(EKeys::F9, IE_Pressed, this, &AMyPlayerController::ToggleDebugOverlay);
```

### BindAxis

```cpp
template<class UserClass> FInputAxisBinding& BindAxis(const FName AxisName, UserClass* Object, typename FInputAxisHandlerSignature::TMethodPtr<UserClass> Func)
```

Binds a handler that receives a float value from a named axis mapping.

- `AxisName (FName)`: Name of the axis mapping.

**Blueprint node:** Input Axis events

```cpp
InputComponent->BindAxis(TEXT("MoveForward"), this, &AHeroCharacter::MoveForward);

// void AHeroCharacter::MoveForward(float Amount);
```

### GetAxisValue

```cpp
float GetAxisValue(const FName AxisName) const
```

Returns the current value of the named axis.

**Blueprint node:** C++ only

```cpp
if (InputComponent)
{
    const float Steering = InputComponent->GetAxisValue(TEXT("Turn"));
    UE_LOG(LogTemp, Verbose, TEXT("Steering %.2f"), Steering);
}
```

### ClearBindingsForObject

```cpp
virtual void ClearBindingsForObject(UObject* InOwner)
```

Removes input callback delegates that belong to a given object.

- `InOwner (UObject*)`: Object whose callback delegates should be removed.

**Blueprint node:** C++ only

```cpp
// Stop a dropped weapon from receiving input through its owner.
PlayerInputComponent->ClearBindingsForObject(DroppedWeapon);
```

### RemoveActionBinding

```cpp
void RemoveActionBinding(FName ActionName, EInputEvent KeyEvent)
```

Removes the action binding for a named action and key event.

**Blueprint node:** C++ only

**Gotcha:** Use ClearActionBindings() to remove every action binding.

```cpp
// Disable the legacy fire action during a tutorial.
InputComponent->RemoveActionBinding(TEXT("Fire"), IE_Pressed);
```
