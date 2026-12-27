# UObject — Unreal Engine 5.9 Class Reference

> Root base class of every reflected, garbage-collected Unreal object—Assets, Components, Actors, Widgets, and Subsystems.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Object.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UObject/

## Overview

UObject is the foundation of Unreal's entire object model. Inheriting from UObject (with UCLASS() and GENERATED_BODY()) gives your class runtime reflection (UClass), automatic garbage collection, Blueprint exposure, serialization, replication support, and NewObject<T>() instantiation.

**When to use:** Subclass UObject for lightweight reflected data objects, runtime inventory items, or ability payloads that don't need a world transform (use AActor or UActorComponent when they do).

## Key Lifecycle Events

- `PostInitProperties()`: Called right after C++ constructor and default property initialization.
- `PostLoad()`: Called after an asset or saved UObject finishes deserializing from disk.
- `BeginDestroy()`: Called by the garbage collector just before the object's memory is reclaimed.

## Core Functions

### GetWorld

```cpp
virtual UWorld* GetWorld() const
```

Returns the UWorld this object lives in by walking its Outer chain (or nullptr for pure assets/CDOs).

**Blueprint node:** N/A (implicit WorldContextObject)

**Gotcha:** Custom UObject subclasses return nullptr from GetWorld() unless you override GetWorld() to forward to GetOuter()->GetWorld()—needed for timers and Blueprint latent nodes!

```cpp
UWorld* UInventoryItemInstance::GetWorld() const
{
    if (HasAllFlags(RF_ClassDefaultObject)) return nullptr;
    return GetOuter() ? GetOuter()->GetWorld() : nullptr;
}
```

### GetOuter

```cpp
UObject* GetOuter() const
```

Returns the owning parent UObject passed into NewObject<T>(Outer) when this object was created.

**Blueprint node:** Get Outer Object

**Gotcha:** GetOuter() is NOT a GC reference by itself—the owner must still hold a UPROPERTY() pointer to prevent garbage collection.

```cpp
if (AActor* OwningActor = GetTypedOuter<AActor>())
{
    UE_LOG(LogTemp, Log, TEXT("Owned by actor: %s"), *OwningActor->GetName());
}
```

### IsA

```cpp
template<typename T> bool IsA() const
```

Fast reflection check returning true if this object is an instance of class T or any subclass of T.

**Blueprint node:** Class Is Child Of / Cast

**Gotcha:** If you need to call methods on T immediately afterward, use Cast<T>(Obj) directly instead of calling IsA<T>() followed by Cast<T>().

```cpp
if (TargetObj && TargetObj->IsA<APawn>())
{
    UE_LOG(LogTemp, Verbose, TEXT("Target is a Pawn"));
}
```

### GetName

```cpp
FString GetName() const
```

Returns the object's unique instance name inside its Outer (never call on a null pointer—use GetNameSafe(Ptr) instead).

**Blueprint node:** Get Object Name

**Gotcha:** Calling Obj->GetName() on a nullptr crashes immediately; always use GetNameSafe(Obj) in logs.

```cpp
UE_LOG(LogTemp, Log, TEXT("Equipped item: %s (Class: %s)"),
    *GetNameSafe(EquippedItem),
    *GetNameSafe(EquippedItem ? EquippedItem->GetClass() : nullptr));
```
