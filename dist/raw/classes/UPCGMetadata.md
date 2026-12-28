# UPCGMetadata — Unreal Engine 5.9 Class Reference

> Stores named attributes (floats, ints, vectors, strings, and more) associated with PCG points and other data.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "Metadata/PCGMetadata.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGMetadata/

## Overview

PCG metadata is like a table of custom columns attached to data. UPCGMetadata holds attributes by name and type. Points reference metadata entries by key. Attributes flow through the graph and can drive filters, transforms, or spawner choices, for example storing a "Biome" or "Scale" value per point.

**When to use:** Use UPCGMetadata in custom nodes to add or read per-point attributes.

## Core Functions

### FindOrCreateAttribute

```cpp
template<typename T> FPCGMetadataAttribute<T>* FindOrCreateAttribute(FName AttributeName, const T& DefaultValue, bool bAllowsInterpolation, bool bOverrideParent)
```

Finds an attribute by name or creates it with a default value.

- `AttributeName (FName)`: Attribute name.
- `DefaultValue (const T&)`: Default value for entries without a value.
- `bAllowsInterpolation (bool)`: Whether values can be interpolated.
- `bOverrideParent (bool)`: Override a parent attribute with the same name.

**Blueprint node:** Create Attribute (Blueprint)

**Gotcha:** The template type must match the existing attribute type.

```cpp
#include "Metadata/PCGMetadata.h"

FPCGMetadataAttribute<float>* ScaleAttr = Metadata->FindOrCreateAttribute<float>(TEXT("Scale"), 1.0f, true, false);
```

### HasAttribute

```cpp
bool HasAttribute(FName AttributeName) const
```

Returns true if an attribute with this name exists.

- `AttributeName (FName)`: Attribute name.

**Blueprint node:** Has Attribute

**Gotcha:** Check before reading to avoid null attributes.

```cpp
if (Metadata->HasAttribute(TEXT("Biome")))
{
    // Read biome values.
}
```

### GetAttributeCount

```cpp
int32 GetAttributeCount() const
```

Returns the number of attributes stored.

**Blueprint node:** Get Attribute Count

**Gotcha:** Includes attributes inherited from parent metadata.

```cpp
UE_LOG(LogPCG, Log, TEXT("Metadata attributes: %d"), Metadata->GetAttributeCount());
```
