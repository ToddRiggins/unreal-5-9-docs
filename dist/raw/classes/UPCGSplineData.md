# UPCGSplineData — Unreal Engine 5.9 Class Reference

> PCG data representing a spline, used to sample points along paths, roads, and rivers.

- **Module:** `PCG` (`PublicDependencyModuleNames.Add("PCG");`)
- **Include:** `#include "Data/PCGSplineData.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPCGSplineData/

## Overview

UPCGSplineData wraps spline curves for PCG graphs. It can come from spline components in the level (via Get Spline Data) and be sampled into points along the spline, used as a path for spawning fences, roads, or props, or projected onto surfaces.

**When to use:** Use spline data when procedural content follows a curve, such as fences along a road or lights along a path.

## Key Properties

- `SplineStruct` (`FPCGSplineStruct`): The spline curve data.

## Core Functions

### Initialize

```cpp
void Initialize(const USplineComponent* InSpline)
```

Initializes the spline data from a spline component.

- `InSpline (const USplineComponent*)`: Source spline component.

**Blueprint node:** C++ only (graph: Get Spline Data)

**Gotcha:** The spline data copies the curve; later edits to the component are not reflected automatically.

```cpp
#include "Data/PCGSplineData.h"

UPCGSplineData* SplineData = NewObject<UPCGSplineData>();
SplineData->Initialize(RoadSpline);
```

### GetSplinePoints

```cpp
const TArray<FSplinePoint>& GetSplinePoints() const
```

Returns the spline control points.

**Blueprint node:** C++ only

**Gotcha:** Control points are not evenly spaced samples along the curve.

```cpp
UE_LOG(LogPCG, Log, TEXT("Spline control points: %d"), SplineData->GetSplinePoints().Num());
```

### IsClosed

```cpp
virtual bool IsClosed() const
```

Returns true if the spline forms a closed loop.

**Blueprint node:** C++ only

**Gotcha:** Closed splines connect the last point back to the first.

```cpp
const bool bLoop = SplineData->IsClosed();
```
