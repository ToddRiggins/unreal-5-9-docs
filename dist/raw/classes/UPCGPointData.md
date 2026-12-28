# UPCGPointData — Unreal Engine 5.9 Class Reference

> PCG data that stores an array of points, each with transform, density, bounds, color, seed, and metadata.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "Data/PCGPointData.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGPointData/

## Overview

Points are the most common PCG data. UPCGPointData holds FPCGPoint entries. Each point has a transform, density, bounds, steepness, color, seed, and a metadata entry key for custom attributes. Samplers create points, filters remove them, and spawners turn them into meshes. In newer engine versions, UPCGBasePointData is the common base, and UPCGPointData is the array-backed implementation.

**When to use:** Use UPCGPointData in custom PCG nodes or Blueprint elements that generate, filter, or inspect points.

## Core Functions

### GetPoints

```cpp
const TArray<FPCGPoint>& GetPoints() const
```

Returns the points array, read-only.

**Blueprint node:** Get Points (Blueprint element helpers)

**Gotcha:** In UE 5.9, prefer the base point data accessors when writing generic code that supports all point data types.

```cpp
#include "Data/PCGPointData.h"

int32 DenseCount = 0;
for (const FPCGPoint& Point : PointData->GetPoints())
{
    if (Point.Density > 0.5f) ++DenseCount;
}
```

### GetMutablePoints

```cpp
TArray<FPCGPoint>& GetMutablePoints()
```

Returns the points array for modification.

**Blueprint node:** C++ only

**Gotcha:** Changing points can dirty the octree used for spatial queries.

```cpp
for (FPCGPoint& Point : PointData->GetMutablePoints())
{
    Point.Transform.AddToTranslation(FVector(0, 0, 100));
}
```

### GetNumPoints

```cpp
virtual int32 GetNumPoints() const
```

Returns the number of points.

**Blueprint node:** Get Num Points

**Gotcha:** An empty point data is valid and simply spawns nothing.

```cpp
if (PointData->GetNumPoints() == 0) return;
```
