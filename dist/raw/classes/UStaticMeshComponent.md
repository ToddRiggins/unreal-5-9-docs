# UStaticMeshComponent — Unreal Engine 5.9 Class Reference

> Renders a non-deforming 3D mesh asset (UStaticMesh), supporting Nanite, Lumen, and Chaos collision.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/StaticMeshComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStaticMeshComponent/

## Overview

UStaticMeshComponent is the workhorse visual component for environment props, buildings, pickups, weapons, vehicles, and Nanite geometry. It inherits all physics, collision, and material-slot capabilities from UPrimitiveComponent.

**When to use:** Use UStaticMeshComponent for any rigid 3D mesh. If you have hundreds or thousands of identical static meshes (trees, bolts, grass), use UInstancedStaticMeshComponent. If the mesh deforms with bones/animations, use USkeletalMeshComponent.

## Key Properties

- `StaticMesh` (`TObjectPtr<UStaticMesh>`): The UStaticMesh asset rendered by this component (prefer GetStaticMesh() / SetStaticMesh()).

## Core Functions

### SetStaticMesh

```cpp
virtual bool SetStaticMesh(UStaticMesh* NewMesh)
```

Swaps the displayed UStaticMesh asset at runtime (e.g. changing a destructible prop to a broken mesh, or swapping weapon attachments).

- `NewMesh`: The UStaticMesh asset to assign (or nullptr to clear).

**Blueprint node:** Set Static Mesh

```cpp
if (SmashedMesh)
{
    CrateMeshComp->SetStaticMesh(SmashedMesh);
}
```

### GetSocketTransform / DoesSocketExist

```cpp
FTransform GetSocketTransform(FName InSocketName, ERelativeTransformSpace TransformSpace = RTS_World) const
```

Reads the world or local transform of a named socket authored in the Static Mesh Editor (like a weapon muzzle or lamp bulb point).

- `InSocketName`: Socket name configured on the UStaticMesh asset.
- `TransformSpace`: RTS_World (default), RTS_Actor, or RTS_Component.

**Blueprint node:** Get Socket Transform

```cpp
if (GunMesh->DoesSocketExist(TEXT("Muzzle")))
{
    const FTransform MuzzleTM = GunMesh->GetSocketTransform(TEXT("Muzzle"));
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(this, MuzzleVFX, MuzzleTM.GetLocation(), MuzzleTM.Rotator());
}
```

### GetLocalBounds

```cpp
void GetLocalBounds(FVector& Min, FVector& Max) const
```

Outputs the unscaled local-space bounding box corners of the static mesh — handy for snapping objects cleanly onto floors.

- `Min, Max`: Output FVectors for the minimum and maximum local corners.

**Blueprint node:** Get Local Bounds

```cpp
FVector Min, Max;
PropMesh->GetLocalBounds(Min, Max);
const double TopOffsetZ = Max.Z * PropMesh->GetComponentScale().Z;
```

### SetRenderCustomDepth

```cpp
void SetRenderCustomDepth(bool bValue)
```

Toggles Custom Depth rendering on this mesh so post-process outline shaders can highlight interactable items.

- `bValue`: True to include in the Custom Depth buffer (used for selection outlines).

**Blueprint node:** Set Render Custom Depth

```cpp
void ALootChest::SetHighlighted(bool bHighlight)
{
    ChestMesh->SetRenderCustomDepth(bHighlight);
    ChestMesh->SetCustomDepthStencilValue(bHighlight ? 1 : 0);
}
```
