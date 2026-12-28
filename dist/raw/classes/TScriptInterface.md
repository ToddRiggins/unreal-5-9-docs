# TScriptInterface — Unreal Engine 5.9 Class Reference

> Stores both a UObject pointer and its interface pointer, so interface references can be UPROPERTY fields and work with Blueprint implementers.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/ScriptInterface.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TScriptInterface/

## Overview

A raw IMyInterface* cannot be stored in a UPROPERTY, and the garbage collector would not see it. TScriptInterface<IMyInterface> stores the UObject and the interface pointer together. It can be a UPROPERTY, shows an object picker filtered by the interface in the editor, and works when the interface is implemented only in Blueprints (call through IMyInterface::Execute_Function).

**When to use:** Use TScriptInterface<IMyInterface> for UPROPERTY references to objects that implement an interface, especially when Blueprints may implement it.

## Key Properties

- `ObjectPointer` (`TObjectPtr<UObject>`): The UObject that implements the interface.
- `InterfacePointer` (`T*`): Pointer to the interface implementation on that object.

## Core Functions

### SetObject

```cpp
void SetObject(UObject* InObject)
```

Sets the underlying object and resolves the interface pointer.

- `InObject (UObject*)`: Object that implements the interface.

**Blueprint node:** C++ only

**Gotcha:** If the object does not implement the native interface but implements it in Blueprint, GetInterface() may be null; use Execute_ calls.

```cpp
#include "UObject/ScriptInterface.h"

UPROPERTY(EditAnywhere, BlueprintReadWrite)
TScriptInterface<IInteractable> CurrentTarget;

void AHeroCharacter::SetTarget(AActor* NewTarget)
{
    CurrentTarget.SetObject(NewTarget);
    CurrentTarget.SetInterface(Cast<IInteractable>(NewTarget));
}
```

### GetObject

```cpp
UObject* GetObject() const
```

Returns the UObject that implements the interface.

**Blueprint node:** C++ only

**Gotcha:** Cast to AActor or your class when needed.

```cpp
if (AActor* TargetActor = Cast<AActor>(CurrentTarget.GetObject()))
{
    DrawOutline(TargetActor);
}
```

### GetInterface

```cpp
T* GetInterface() const
```

Returns the native interface pointer, or nullptr if the object implements the interface only in Blueprints.

**Blueprint node:** C++ only

**Gotcha:** For Blueprint implementations, call IInteractable::Execute_Interact(CurrentTarget.GetObject()) instead.

```cpp
if (UObject* Obj = CurrentTarget.GetObject())
{
    IInteractable::Execute_Interact(Obj, this);
}
```
