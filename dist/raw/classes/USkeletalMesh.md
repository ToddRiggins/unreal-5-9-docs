# USkeletalMesh — Unreal Engine 5.9 Class Reference

> The skeletal mesh asset: skinned geometry bound to a skeleton, used by characters and anything that deforms with bones.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/SkeletalMesh.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkeletalMesh/

## Overview

USkeletalMesh stores vertices skinned to bones, a link to its skeleton, materials, LODs, and morph targets. A USkeletalMeshComponent renders the mesh and evaluates its animation. Animation assets are authored against a USkeleton, so meshes that share a skeleton can share animations.

**When to use:** Use USkeletalMesh when you need the character mesh asset itself: its skeleton, bounds, materials, or LOD count.

## Core Functions

### GetSkeleton

```cpp
USkeleton* GetSkeleton() const
```

Returns the skeleton asset this skeletal mesh is bound to.

**Blueprint node:** Get Skeleton

**Gotcha:** Animations play correctly only when they are compatible with this skeleton.

```cpp
if (CosmeticMesh->GetSkeleton() == HeroMesh->GetSkeleton())
{
    HeroBody->SetSkeletalMeshAsset(CosmeticMesh);
}
```

### GetBounds

```cpp
FBoxSphereBounds GetBounds() const
```

Returns the imported bounds of the skeletal mesh.

**Blueprint node:** Get Bounds

**Gotcha:** Animated poses can extend past the imported bounds. Use component bounds when the current pose matters.

```cpp
const float Height = CharacterMesh->GetBounds().BoxExtent.Z * 2.f;
Nameplate->SetRelativeLocation(FVector(0.f, 0.f, Height + 20.f));
```

### GetMaterials

```cpp
TArray<FSkeletalMaterial>& GetMaterials()
```

Returns the material slots defined on the skeletal mesh asset.

**Blueprint node:** Get Materials

**Gotcha:** Editing asset materials affects every component that uses the mesh. Override materials on the component for one character.

```cpp
const int32 SlotCount = HeroMesh->GetMaterials().Num();
```

### GetLODNum

```cpp
int32 GetLODNum() const
```

Returns the number of LOD levels in the skeletal mesh.

**Blueprint node:** Get LOD Num

**Gotcha:** LOD indices are zero-based. USkeletalMeshComponent::SetForcedLOD() is 1-based, and 0 means automatic LOD selection.

```cpp
const int32 LODCount = CrowdMesh->GetLODNum();
CrowdBody->SetForcedLOD(LODCount);
```
