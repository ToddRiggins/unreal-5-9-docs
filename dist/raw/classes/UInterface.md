# UInterface — Unreal Engine 5.9 Class Reference

> The UObject reflection stub paired with an I-prefixed C++ interface so both C++ classes and Blueprints can implement and call the same contract.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Interface.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInterface/

## Overview

Unreal interfaces always come as a pair: a UInterface subclass (marked UINTERFACE(BlueprintType)) that registers the interface with UHT and the Blueprint Editor, and a matching I-prefixed C++ class (such as IInteractable) where you declare BlueprintNativeEvent or BlueprintImplementableEvent methods. Calling the generated Execute_<MethodName>(Target, ...) static helper safely dispatches to either a C++ override or a Blueprint graph implementation.

**When to use:** Use UInterface whenever C++ needs to talk to Blueprint-only actors (or unrelated actor hierarchies) without casting to a specific concrete class or coupling modules together.

## Core Functions

### StaticClass

```cpp
static UClass* StaticClass()
```

Returns the reflected UClass for your U-prefixed interface wrapper (used with ImplementsInterface).

**Blueprint node:** Does Implement Interface

**Gotcha:** Pass UInteractable::StaticClass() (the U-prefixed class), never IInteractable, to ImplementsInterface().

```cpp
if (HitActor && HitActor->GetClass()->ImplementsInterface(UInteractable::StaticClass()))
{
    IInteractable::Execute_Interact(HitActor, PlayerController);
}
```

### Execute_<Method>

```cpp
static ReturnType Execute_Interact(UObject* Target, Args...)
```

UHT-generated static dispatcher that invokes a BlueprintNativeEvent or BlueprintImplementableEvent interface method on either a C++ or Blueprint implementer.

- `Target (UObject*)`: The object implementing the interface.

**Blueprint node:** Interface Message Call

**Gotcha:** Never use Cast<IInteractable>(Actor) if Blueprints can implement the interface—Cast returns nullptr for Blueprint-only implementations. Always check ImplementsInterface() and call Execute_*.

```cpp
void TryInteract(AActor* Target, APawn* InstigatorPawn)
{
    if (Target && Target->Implements<UInteractable>())
    {
        IInteractable::Execute_OnInteract(Target, InstigatorPawn);
    }
}
```

### UObject::Implements

```cpp
template<typename InterfaceType> bool Implements() const
```

Shorthand check on any UObject that returns true whether the object implements the interface in C++ or in Blueprint Class Settings.

**Blueprint node:** Does Implement Interface

**Gotcha:** Takes the U-prefixed class (UInteractable) as the template parameter.

```cpp
for (AActor* Overlapping : OverlappingActors)
{
    if (Overlapping->Implements<UDamageable>())
    {
        IDamageable::Execute_ReceiveDamage(Overlapping, 25.f, this);
    }
}
```

### TScriptInterface

```cpp
TScriptInterface<IInteractable> ActiveTarget
```

UPROPERTY-safe wrapper storing both the UObject pointer (for GC) and the interface pointer for C++ and Blueprint properties.

**Blueprint node:** Interface Variable

**Gotcha:** Use TScriptInterface<IMyInterface> instead of raw IMyInterface* in UPROPERTY fields so the garbage collector tracks the underlying UObject.

```cpp
UPROPERTY(BlueprintReadWrite, Category = "Interaction")
TScriptInterface<IInteractable> FocusedTarget;

// Later:
if (FocusedTarget.GetObject())
{
    IInteractable::Execute_OnInteract(FocusedTarget.GetObject(), this);
}
```
