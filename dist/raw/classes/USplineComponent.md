# USplineComponent — Unreal Engine 5.9 Class Reference

> Editable 3D Bezier/Catmull-Rom curve component for roads, rails, camera tracks, AI patrol routes, cables, and PCG path sampling.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SplineComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USplineComponent/

## Overview

USplineComponent stores an ordered array of control points with positions, tangents, rotations, and scales, and evaluates smooth 3D curves at any distance or time along the spline. It is the backbone for spline-following cameras, roller coasters, race tracks, river meshes, and PCG road/fence generators.

**When to use:** Use USplineComponent whenever an actor, camera, projectile, mesh chain, or PCG graph needs to follow or sample a smooth 3D path.

## Key Properties

- `bClosedLoop` (`bool`): Connects the last spline point smoothly back to point 0.
- `ReparamStepsPerSegment` (`int32`): Subdivision resolution used for accurate distance-to-time lookup tables.
- `EditorUnselectedSplineSegmentColor` (`FLinearColor`): Viewport wireframe color for visualizing the spline in the editor.

## Key Lifecycle Events

- `UpdateSpline()`: Rebuilds internal distance lookup tables after modifying points in C++.

## Core Functions

### GetLocationAtDistanceAlongSpline

```cpp
FVector GetLocationAtDistanceAlongSpline(float Distance, ESplineCoordinateSpace::Type CoordinateSpace) const
```

Returns the exact 3D point on the spline at a given arc-length distance (in centimeters) from the start.

- `Distance`: Distance along the spline in cm (0 to GetSplineLength()).
- `CoordinateSpace`: ESplineCoordinateSpace::World or ESplineCoordinateSpace::Local.

**Blueprint node:** Get Location at Distance Along Spline

**Gotcha:** Always use Distance-based queries (not InputKey/Time) when moving objects at constant speed — InputKey speed varies with segment length.

```cpp
DistanceTraveled = FMath::Fmod(DistanceTraveled + SpeedCmPerSec * DeltaTime, TrackSpline->GetSplineLength());
const FVector NewLoc = TrackSpline->GetLocationAtDistanceAlongSpline(DistanceTraveled, ESplineCoordinateSpace::World);
const FRotator NewRot = TrackSpline->GetRotationAtDistanceAlongSpline(DistanceTraveled, ESplineCoordinateSpace::World);
SetActorLocationAndRotation(NewLoc, NewRot);
```

### GetTransformAtDistanceAlongSpline

```cpp
FTransform GetTransformAtDistanceAlongSpline(float Distance, ESplineCoordinateSpace::Type CoordinateSpace, bool bUseScale = false) const
```

Returns location, rotation, and optionally scale at a distance along the spline in a single call.

- `Distance`: Distance along the spline in cm.
- `CoordinateSpace`: World or Local coordinate space.
- `bUseScale`: If true, includes interpolated spline point scale.

**Blueprint node:** Get Transform at Distance Along Spline

**Gotcha:** Set bUseScale = false when placing rigid props like fence posts so spline stretching does not distort them.

```cpp
const float Len = RoadSpline->GetSplineLength();
for (float D = 0.f; D < Len; D += 600.f)
{
    const FTransform Xf = RoadSpline->GetTransformAtDistanceAlongSpline(D, ESplineCoordinateSpace::World, false);
    LampISM->AddInstance(Xf, true);
}
```

### FindLocationClosestToWorldLocation

```cpp
FVector FindLocationClosestToWorldLocation(const FVector& WorldLocation, ESplineCoordinateSpace::Type CoordinateSpace) const
```

Projects an arbitrary world position onto the nearest point on the spline.

- `WorldLocation`: Query point in world space (e.g. the player's current position).
- `CoordinateSpace`: Coordinate space for the returned closest point.

**Blueprint node:** Find Location Closest to World Location

**Gotcha:** Great for snapping a grind-rail character or constraining a 2.5D side-scroller camera to a curved track.

```cpp
const FVector SnapPoint = RailSpline->FindLocationClosestToWorldLocation(
    PlayerChar->GetActorLocation(), ESplineCoordinateSpace::World);
```

### AddSplinePoint

```cpp
void AddSplinePoint(const FVector& Position, ESplineCoordinateSpace::Type CoordinateSpace, bool bUpdateSpline = true)
```

Appends a new control point to the spline at runtime or in Construction Script.

- `Position`: Point position in the specified coordinate space.
- `CoordinateSpace`: World or Local space.
- `bUpdateSpline`: Set false while adding many points in a loop, then call UpdateSpline() once at the end.

**Blueprint node:** Add Spline Point

**Gotcha:** Passing bUpdateSpline = true inside a 100-point loop rebuilds the lookup table 100 times; batch with false and call UpdateSpline() once.

```cpp
ArcSpline->ClearSplinePoints(false);
for (const FVector& Pt : PathPoints)
{
    ArcSpline->AddSplinePoint(Pt, ESplineCoordinateSpace::World, false);
}
ArcSpline->UpdateSpline();
```
