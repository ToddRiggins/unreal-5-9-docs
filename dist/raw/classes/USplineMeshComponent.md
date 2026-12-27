# USplineMeshComponent — Unreal Engine 5.9 Class Reference

> Deforms a UStaticMesh smoothly between a start point/tangent and an end point/tangent — ideal for curved roads, pipes, cables, and bridges.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/SplineMeshComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USplineMeshComponent/

## Overview

USplineMeshComponent takes a regular Static Mesh and bends its vertices along a cubic Hermite spline defined by StartPos/StartTangent and EndPos/EndTangent. In UE 5.9, Nanite Spline Meshes are supported directly, enabling high-detail curved roads, pipes, and trim sheets without manual LOD hand-authoring.

**When to use:** Use USplineMeshComponent in Construction Scripts or procedural builders to stretch modular Static Meshes smoothly along a USplineComponent.

## Key Properties

- `ForwardAxis` (`ESplineMeshAxis::Type`): Which local mesh axis (X, Y, or Z) bends along the spline direction.
- `SplineParams` (`FSplineMeshParams`): Struct holding StartPos, StartTangent, EndPos, EndTangent, StartScale, EndScale, and Roll.
- `bSmoothInterpRollScale` (`bool`): Uses smooth Hermite interpolation for roll and scale instead of linear.

## Key Lifecycle Events

- `UpdateMesh()`: Recomputes collision and render deformation after changing start/end positions or tangents.

## Core Functions

### SetStartAndEnd

```cpp
void SetStartAndEnd(FVector StartPos, FVector StartTangent, FVector EndPos, FVector EndTangent, bool bUpdateMesh = true)
```

Sets the local-space start and end positions and tangents that deform the mesh.

- `StartPos`: Start position in component-local space.
- `StartTangent`: Start tangent vector in local space.
- `EndPos`: End position in component-local space.
- `EndTangent`: End tangent vector in local space.
- `bUpdateMesh`: If true, immediately updates deformed rendering and collision.

**Blueprint node:** Set Start and End

**Gotcha:** Positions and tangents must be in LOCAL space of the SplineMeshComponent — passing world-space coordinates from USplineComponent will offset the mesh wildly.

```cpp
FVector StartPos, StartTan, EndPos, EndTan;
RoadSpline->GetLocationAndTangentAtSplinePoint(i, StartPos, StartTan, ESplineCoordinateSpace::Local);
RoadSpline->GetLocationAndTangentAtSplinePoint(i + 1, EndPos, EndTan, ESplineCoordinateSpace::Local);

USplineMeshComponent* Seg = NewObject<USplineMeshComponent>(this);
Seg->SetStaticMesh(RoadSegmentMesh);
Seg->SetForwardAxis(ESplineMeshAxis::X);
Seg->SetStartAndEnd(StartPos, StartTan, EndPos, EndTan, true);
Seg->AttachToComponent(RoadSpline, FAttachmentTransformRules::KeepRelativeTransform);
Seg->RegisterComponent();
```

### SetStartScale

```cpp
void SetStartScale(FVector2D StartScale, bool bUpdateMesh = true)
```

Scales the cross-section (width/height) of the mesh at the start point.

- `StartScale`: 2D cross-section scale perpendicular to ForwardAxis.
- `bUpdateMesh`: Whether to rebuild deformation immediately.

**Blueprint node:** Set Start Scale

**Gotcha:** Pair with SetEndScale() to taper vines, tentacles, or narrowing riverbeds smoothly.

```cpp
VineSeg->SetStartScale(FVector2D(1.5f, 1.5f), false);
VineSeg->SetEndScale(FVector2D(0.4f, 0.4f), true);
```

### SetStartRoll

```cpp
void SetStartRoll(float StartRoll, bool bUpdateMesh = true)
```

Sets the twist angle (in radians) around ForwardAxis at the start of the segment.

- `StartRoll`: Roll angle in radians.
- `bUpdateMesh`: Whether to rebuild deformation immediately.

**Blueprint node:** Set Start Roll

**Gotcha:** Takes RADIANS (not degrees) — use FMath::DegreesToRadians() when converting from designer inputs.

```cpp
TrackSeg->SetStartRoll(FMath::DegreesToRadians(15.f), false);
TrackSeg->SetEndRoll(FMath::DegreesToRadians(15.f), true);
```

### SetForwardAxis

```cpp
void SetForwardAxis(ESplineMeshAxis::Type InForwardAxis, bool bUpdateMesh = true)
```

Defines which local axis of the Static Mesh stretches along the spline.

- `InForwardAxis`: ESplineMeshAxis::X, Y, or Z.
- `bUpdateMesh`: Whether to rebuild deformation immediately.

**Blueprint node:** Set Forward Axis

**Gotcha:** If your modular pipe or road mesh stretches sideways, its authored forward axis is likely Y instead of X.

```cpp
PipeSeg->SetForwardAxis(ESplineMeshAxis::Y, true);
```
