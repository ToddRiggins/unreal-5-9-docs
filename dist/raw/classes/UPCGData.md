# UPCGData — Unreal Engine 5.9 Class Reference

> Base class for all data that flows between PCG nodes, such as point data, spline data, and attribute sets.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "PCGData.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGData/

## Overview

PCG graphs pass data objects along edges. UPCGData is the base class of those objects. It owns metadata (attributes) and knows its data type. Spatial data types such as point data, spline data, and volume data derive from UPCGSpatialData, which derives from UPCGData.

**When to use:** Use UPCGData in custom PCG elements when reading inputs or producing outputs generically, before casting to a specific data type.

## Key Properties

- `UID` (`uint64`): Unique ID used for caching.

## Core Functions

### ConstMetadata

```cpp
virtual const UPCGMetadata* ConstMetadata() const
```

Returns the metadata (attributes) stored on this data, read-only.

**Blueprint node:** C++ only

**Gotcha:** Some data types store metadata differently; check for nullptr.

```cpp
#include "PCGData.h"

if (const UPCGMetadata* Metadata = InputData->ConstMetadata())
{
    UE_LOG(LogPCG, Log, TEXT("Attributes: %d"), Metadata->GetAttributeCount());
}
```

### DuplicateData

```cpp
UPCGData* DuplicateData(FPCGContext* Context, bool bInitializeMetadata = true) const
```

Creates a copy of this data, optionally initializing metadata.

- `Context (FPCGContext*)`: Current PCG execution context.
- `bInitializeMetadata (bool)`: Initialize metadata on the copy.

**Blueprint node:** Duplicate Data

**Gotcha:** Modify the duplicate instead of shared input data.

```cpp
UPCGData* Copy = InputData->DuplicateData(Context);
```

### GetDataType

```cpp
virtual EPCGDataType GetDataType() const
```

Returns the PCG data type flags for this data.

**Blueprint node:** C++ only

**Gotcha:** Prefer casting to the concrete class when you need type-specific functions.

```cpp
if (const UPCGPointData* Points = Cast<UPCGPointData>(InputData))
{
    UE_LOG(LogPCG, Log, TEXT("Points: %d"), Points->GetNumPoints());
}
```
