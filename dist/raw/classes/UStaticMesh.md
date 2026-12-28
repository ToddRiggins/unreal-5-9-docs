# UStaticMesh — Unreal Engine 5.9 Class Reference

> The static mesh asset: fixed geometry with LODs, material slots, collision, and Nanite settings that mesh components place in a level.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/StaticMesh.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStaticMesh/

## Overview

UStaticMesh is the mesh asset you import and see in the Content Browser. It stores render geometry for each LOD, material slots, simple and complex collision, sockets, and Nanite settings. A UStaticMeshComponent, or an instanced mesh component, points at this asset and draws it. The asset itself is shared, so changing it affects every actor that uses it.

**When to use:** Use UStaticMesh when you need information about a mesh asset, such as its bounds, LOD count, or default materials, or when you assign a mesh to a component at runtime.

## Key Properties

- `bAllowCPUAccess` (`bool`): Keeps mesh data available on the CPU, which some runtime reads and procedural workflows need.

## Core Functions

### GetNumLODs

```cpp
int32 GetNumLODs() const
```

Returns how many LOD levels the static mesh has.

**Blueprint node:** Get Num LODs

**Gotcha:** Nanite meshes still have fallback LOD data, so this count does not describe the Nanite cluster hierarchy.

```cpp
if (UStaticMesh* Mesh = PickupMesh->GetStaticMesh())
{
    UE_LOG(LogTemp, Log, TEXT("%s has %d LODs"), *Mesh->GetName(), Mesh->GetNumLODs());
}
```

### GetBoundingBox

```cpp
FBox GetBoundingBox() const
```

Returns the axis-aligned bounding box of the mesh in local space.

**Blueprint node:** Get Bounding Box

**Gotcha:** The box is in mesh local space. Apply the component transform before comparing it with world positions.

```cpp
const FBox LocalBox = PropMesh->GetBoundingBox();
const float Spacing = LocalBox.GetSize().X + 10.f;
```

### GetBounds

```cpp
FBoxSphereBounds GetBounds() const
```

Returns the mesh bounds as a box plus a bounding sphere.

**Blueprint node:** Get Bounds

**Gotcha:** Scale the sphere radius by the actor scale when you use it for world-space distance checks.

```cpp
const float Radius = RockMesh->GetBounds().SphereRadius * RockActor->GetActorScale3D().GetMax();
```

### GetMaterial

```cpp
UMaterialInterface* GetMaterial(int32 MaterialIndex) const
```

Returns the default material assigned to a material slot on the mesh asset.

- `MaterialIndex`: Zero-based material slot index.

**Blueprint node:** Get Material

**Gotcha:** This reads the asset default. A component override made with SetMaterial() is stored on the component, not here.

```cpp
UMaterialInterface* DefaultMat = CrateMesh->GetMaterial(0);
if (DefaultMat && DefaultMat->GetName().Contains(TEXT("Wood")))
{
    CrateComponent->SetMaterial(0, PaintedWoodMaterial);
}
```
