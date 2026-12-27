# FBox — Unreal Engine 5.9 Class Reference

> Axis-aligned 3D bounding box (AABB) defined by Min and Max corners for spatial queries, actor bounds, frustum culling, and procedural placement.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Math/Box.h"`
- **Category:** Core C++ Objects, Math & Utility Structs
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FBox/

## Overview

FBox represents a world- or local-space Axis-Aligned Bounding Box (Min, Max, and IsValid). Unreal uses FBox everywhere for actor bounds (AActor::GetComponentsBoundingBox()), procedural room overlap checks, random spawn sampling, and octree/navigation queries.

**When to use:** Use FBox for fast 3D volume overlap checks, computing combined actor bounds, clamping positions inside play areas, or sampling random points inside a zone.

## Key Properties

- `Min` (`FVector`): Minimum X, Y, Z corner of the bounding box.
- `Max` (`FVector`): Maximum X, Y, Z corner of the bounding box.
- `IsValid` (`uint8`): 1 if the box contains valid extents, 0 if uninitialized (ForceInit).

## Core Functions

### IsInside

```cpp
bool IsInside(const FVector& In) const
```

Returns true if the 3D point lies strictly inside the bounding box.

- `In`: 3D point to test.

**Blueprint node:** Is Point in Box

**Gotcha:** Use IsInsideOrOn(Point) if points lying exactly on the box boundary should also count as inside.

```cpp
const FBox SafeZone = SafeZoneActor->GetComponentsBoundingBox();
if (SafeZone.IsInsideOrOn(Player->GetActorLocation()))
{
    bPlayerInSafeZone = true;
}
```

### Intersect

```cpp
bool Intersect(const FBox& Other) const
```

Fast O(1) AABB overlap test returning true if this box overlaps another FBox.

- `Other`: Second bounding box to test against.

**Blueprint node:** N/A (C++ math)

**Gotcha:** Great for rejecting overlapping procedural dungeon rooms before spawning actors.

```cpp
for (const FBox& PlacedRoom : PlacedRoomBounds)
{
    if (CandidateRoomBox.ExpandBy(-10.f).Intersect(PlacedRoom))
    {
        return false; // Overlaps an existing room
    }
}
```

### GetCenterAndExtents

```cpp
void GetCenterAndExtents(FVector& Center, FVector& Extents) const
```

Outputs the center point and half-size extents of the box in one call.

- `Center`: Receives (Min + Max) * 0.5.
- `Extents`: Receives (Max - Min) * 0.5 (half-dimensions).

**Blueprint node:** Get Box Center and Extents

**Gotcha:** Remember Extents is HALF the box width/depth/height—which matches FCollisionShape::MakeBox(Extents) and DrawDebugBox directly!

```cpp
FVector Center, HalfExtents;
TargetBounds.GetCenterAndExtents(Center, HalfExtents);
GetWorld()->OverlapMultiByChannel(Overlaps, Center, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeBox(HalfExtents));
```

### ExpandBy

```cpp
FBox ExpandBy(double W) const
```

Returns a new FBox grown (or shrunk if negative) uniformly on all six faces by W centimeters.

- `W`: Padding in centimeters (positive grows, negative shrinks).

**Blueprint node:** Expand Box

**Gotcha:** Combine multiple boxes effortlessly with CombinedBox += OtherBox; after initializing FBox CombinedBox(ForceInit);.

```cpp
FBox GroupBounds(ForceInit);
for (AActor* Prop : Props)
{
    GroupBounds += Prop->GetComponentsBoundingBox();
}
const FBox PaddedBounds = GroupBounds.ExpandBy(50.f);
```
