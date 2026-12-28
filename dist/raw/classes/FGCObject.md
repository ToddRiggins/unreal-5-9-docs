# FGCObject — Unreal Engine 5.9 Class Reference

> Interface for non-UObject C++ classes that hold UObject pointers and must keep them from being garbage collected.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/GCObject.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGCObject/

## Overview

Garbage collection only sees references stored in UPROPERTY fields of UObjects. If a plain C++ class (such as a Slate widget, a manager singleton, or a render proxy owner) stores a UObject pointer, GC does not know about it and may delete the object. FGCObject lets such a class report its references in AddReferencedObjects(), so GC keeps them alive.

**When to use:** Inherit from FGCObject in non-UObject classes that own or cache UObjects. In many cases TStrongObjectPtr<T> is a simpler alternative.

## Core Functions

### AddReferencedObjects

```cpp
virtual void AddReferencedObjects(FReferenceCollector& Collector) = 0
```

Override to report every UObject pointer this object needs to keep alive.

- `Collector (FReferenceCollector&)`: Collector used to register references.

**Blueprint node:** C++ only

**Gotcha:** Use Collector.AddReferencedObject(Pointer) so GC can null or track the reference correctly.

```cpp
#include "UObject/GCObject.h"

class FMaterialCache : public FGCObject
{
public:
    TObjectPtr<UMaterialInterface> CachedMaterial = nullptr;

    virtual void AddReferencedObjects(FReferenceCollector& Collector) override
    {
        Collector.AddReferencedObject(CachedMaterial);
    }

    virtual FString GetReferencerName() const override
    {
        return TEXT("FMaterialCache");
    }
};
```

### GetReferencerName

```cpp
virtual FString GetReferencerName() const
```

Returns a name used in GC debug output and leak reports.

**Blueprint node:** C++ only

**Gotcha:** A descriptive name makes GC reference chain logs easier to read.

```cpp
virtual FString GetReferencerName() const override { return TEXT("FVoxelPreviewScene"); }
```
