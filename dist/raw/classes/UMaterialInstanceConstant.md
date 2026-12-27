# UMaterialInstanceConstant — Unreal Engine 5.9 Class Reference

> Editor-authored static Material Instance asset (MI_*) cooked for zero runtime parameter overhead and static switch permutations.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialInstanceConstant.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialInstanceConstant/

## Overview

UMaterialInstanceConstant is the asset class created whenever an artist clicks Create Material Instance in the Content Browser. Unlike UMaterialInstanceDynamic, its parameters are baked at edit/cook time (including static switch parameters) and cannot be mutated in packaged builds.

**When to use:** Use UMaterialInstanceConstant in editor automation tools, asset importers, and data validators that configure or inspect static MI_* assets.

## Key Lifecycle Events

- `SetScalarParameterValueEditorOnly / SetTextureParameterValueEditorOnly`: Editor-only helpers for authoring Material Instance assets from C++ scripts.

## Core Functions

### K2_GetScalarParameterValue

```cpp
float K2_GetScalarParameterValue(FName ParameterName) const
```

Returns the value of a named scalar parameter on this Material Instance Constant (or 0 if not found).

- `ParameterName`: Exact FName of the scalar parameter.

**Blueprint node:** Get Scalar Parameter Value

**Gotcha:** For runtime parameter animation in gameplay, create a UMaterialInstanceDynamic from this asset via UMaterialInstanceDynamic::Create().

```cpp
const float Roughness = MatInstConst->K2_GetScalarParameterValue(FName(TEXT("RoughnessScale")));
```

### K2_GetVectorParameterValue

```cpp
FLinearColor K2_GetVectorParameterValue(FName ParameterName) const
```

Returns the FLinearColor value of a named vector parameter on this Material Instance Constant.

- `ParameterName`: Exact FName of the vector parameter.

**Blueprint node:** Get Vector Parameter Value

**Gotcha:** K2_GetVectorParameterValue returns FLinearColor::Black if the parameter name does not exist—double-check exact spelling.

```cpp
const FLinearColor SkinTint = MatInstConst->K2_GetVectorParameterValue(FName(TEXT("PrimaryTint")));
```

### K2_GetTextureParameterValue

```cpp
UTexture* K2_GetTextureParameterValue(FName ParameterName) const
```

Returns the UTexture assigned to a named texture parameter on this Material Instance Constant.

- `ParameterName`: Exact FName of the texture parameter.

**Blueprint node:** Get Texture Parameter Value

**Gotcha:** Returns nullptr if the parameter is missing or unassigned.

```cpp
UTexture* NormalMap = MatInstConst->K2_GetTextureParameterValue(FName(TEXT("NormalMap")));
```

### SetParentEditorOnly

```cpp
void SetParentEditorOnly(UMaterialInterface* NewParent, bool RecacheAll = true)
```

Editor-only function that assigns a new parent UMaterial or UMaterialInstanceConstant during automated asset generation.

- `NewParent`: Parent material asset to inherit from.
- `RecacheAll`: When true, immediately refreshes cached shader uniform expressions.

**Blueprint node:** Editor Scripting (UMaterialEditingLibrary)

**Gotcha:** Wrap calls to SetParentEditorOnly inside #if WITH_EDITOR so packaged shipping builds compile cleanly.

```cpp
#if WITH_EDITOR
NewMIC->SetParentEditorOnly(MasterMaterial);
NewMIC->PostEditChange();
#endif
```
