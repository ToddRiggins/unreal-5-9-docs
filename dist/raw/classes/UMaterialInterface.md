# UMaterialInterface — Unreal Engine 5.9 Class Reference

> Common base class for both base UMaterial graphs and all Material Instances, used everywhere materials are assigned to meshes or decals.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialInterface.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialInterface/

## Overview

UMaterialInterface is the type you should always use in UPROPERTY pointers and function signatures whenever an actor, weapon, or UI brush accepts a material. Accepting UMaterialInterface lets designers assign either a base UMaterial, an editor-created UMaterialInstanceConstant, or a runtime UMaterialInstanceDynamic seamlessly.

**When to use:** Use UMaterialInterface for all material UPROPERTY references, mesh SetMaterial calls, and querying base blend mode or physical material.

## Key Lifecycle Events

- `GetBaseMaterial()`: Walks the parent chain to return the root UMaterial asset.
- `GetPhysicalMaterial()`: Returns the UPhysicalMaterial used for footstep audio, friction, and impact decals.

## Core Functions

### GetBaseMaterial

```cpp
virtual UMaterial* GetBaseMaterial()
```

Traverses parent material instances and returns the root compiled UMaterial graph.

**Blueprint node:** Get Base Material

**Gotcha:** Prefer calling GetBlendMode() or GetPhysicalMaterial() directly on UMaterialInterface unless you specifically need root UMaterial properties.

```cpp
if (UMaterialInterface* Mat = MeshComp->GetMaterial(0))
{
    if (UMaterial* BaseMat = Mat->GetBaseMaterial())
    {
        UE_LOG(LogTemp, Log, TEXT("Root material: %s"), *BaseMat->GetName());
    }
}
```

### GetPhysicalMaterial

```cpp
virtual UPhysicalMaterial* GetPhysicalMaterial() const
```

Returns the physical surface material assigned to this material for footsteps, hit sparks, and bullet penetration.

**Blueprint node:** Get Physical Material

**Gotcha:** Enable bReturnPhysicalMaterial = true on FCollisionQueryParams when line-tracing so FHitResult::PhysMaterial is populated automatically.

```cpp
if (UPhysicalMaterial* PhysMat = MatInterface->GetPhysicalMaterial())
{
    const EPhysicalSurface Surface = PhysMat->SurfaceType;
    PlayFootstepForSurface(Surface);
}
```

### GetBlendMode

```cpp
virtual EBlendMode GetBlendMode() const
```

Returns the material's rendering blend mode (Opaque, Masked, Translucent, Additive, Modulate).

**Blueprint node:** Get Blend Mode

**Gotcha:** Use GetBlendMode() to detect translucent materials when sorting custom preview thumbnails or toggling shadow casting.

```cpp
if (MatInterface && MatInterface->GetBlendMode() == BLEND_Translucent)
{
    PreviewMesh->SetCastShadow(false);
}
```

### GetScalarParameterValue

```cpp
bool GetScalarParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, float& OutValue, bool bOveriddenOnly = false) const
```

Reads a named scalar parameter value from a material or material instance.

- `ParameterInfo`: FHashedMaterialParameterInfo constructed from the parameter FName.
- `OutValue`: Receives the scalar parameter value if found.
- `bOveriddenOnly`: When true, succeeds only if overridden on this instance.

**Blueprint node:** Get Scalar Parameter Value

**Gotcha:** Cache the returned value or FHashedMaterialParameterInfo if you query parameters frequently.

```cpp
float EmissivePower = 1.0f;
MatInterface->GetScalarParameterValue(FHashedMaterialParameterInfo(FName(TEXT("EmissivePower"))), EmissivePower);
```
