# UMaterial — Unreal Engine 5.9 Class Reference

> Master shader graph asset defining surface shading model, blend mode, domain, and compiled HLSL shaders.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/Material.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterial/

## Overview

UMaterial represents a full Unreal Material Graph asset authored in the Material Editor. In production games, you keep a small set of well-parameterized master UMaterials and create lightweight UMaterialInstanceConstant assets for art variations and UMaterialInstanceDynamic objects for runtime gameplay effects.

**When to use:** Use UMaterial when querying master shader properties, default engine fallback materials, or building editor material-authoring tools.

## Key Lifecycle Events

- `GetDefaultMaterial(EMaterialDomain)`: Returns Unreal's built-in fallback material for a given domain (Surface, PostProcess, UI, Decal).

## Core Functions

### GetDefaultMaterial

```cpp
static UMaterial* GetDefaultMaterial(EMaterialDomain Domain)
```

Returns the engine's safe built-in fallback UMaterial for the specified material domain.

- `Domain`: Material domain such as MD_Surface, MD_PostProcess, or MD_UI.

**Blueprint node:** C++ only

**Gotcha:** Use GetDefaultMaterial(MD_Surface) as a safe fallback in procedural mesh tools so missing assets never crash rendering.

```cpp
UMaterialInterface* Mat = CustomMaterial ? CustomMaterial : UMaterial::GetDefaultMaterial(MD_Surface);
DynamicMeshComp->SetMaterial(0, Mat);
```

### IsTwoSided

```cpp
virtual bool IsTwoSided() const override
```

Returns true if the master material renders both front and back faces.

**Blueprint node:** C++ only

**Gotcha:** Two-sided materials disable backface culling; use them intentionally for foliage, cloth, and thin glass rather than solid props.

```cpp
if (BaseMaterial->IsTwoSided())
{
    UE_LOG(LogTemp, Verbose, TEXT("Material renders both faces"));
}
```

### IsMasked

```cpp
virtual bool IsMasked() const override
```

Returns true if the material uses masked alpha-cutout blending.

**Blueprint node:** C++ only

**Gotcha:** Masked materials are much cheaper than translucent materials and work cleanly with Nanite and Lumen.

```cpp
const bool bUsesAlphaCutout = BaseMaterial->IsMasked();
```

### GetShadingModels

```cpp
virtual FMaterialShadingModelField GetShadingModels() const override
```

Returns the bitfield of shading models (DefaultLit, Unlit, Subsurface, ClearCoat, Hair) used by this material.

**Blueprint node:** C++ only

**Gotcha:** Check HasShadingModel(MSM_Unlit) when validating UI or emissive VFX materials in automated asset validators.

```cpp
const bool bIsUnlit = BaseMaterial->GetShadingModels().HasShadingModel(MSM_Unlit);
```
