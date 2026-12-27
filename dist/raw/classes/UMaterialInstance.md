# UMaterialInstance — Unreal Engine 5.9 Class Reference

> Shared base class for Material Instances that inherit a parent shader graph while overriding scalar, vector, texture, and static switch parameters.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialInstance.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialInstance/

## Overview

UMaterialInstance sits between UMaterialInterface and its two concrete subclasses: UMaterialInstanceConstant (editor-authored assets) and UMaterialInstanceDynamic (runtime-mutable instances). It exposes Parent chains, parameter override arrays, and inheritance checks.

**When to use:** Use UMaterialInstance when inspecting parent-child material inheritance or reading overridden parameter arrays generically.

## Key Lifecycle Events

- `IsChildOf(const UMaterialInterface*)`: Checks whether this instance derives directly or indirectly from a given parent material.

## Core Functions

### IsChildOf

```cpp
virtual bool IsChildOf(const UMaterialInterface* Material) const override
```

Returns true if this material instance inherits from the specified parent UMaterialInterface anywhere up its chain.

- `Material`: Candidate ancestor UMaterial or UMaterialInstance.

**Blueprint node:** C++ only

**Gotcha:** IsChildOf walks the entire parent hierarchy, making it ideal for validating that character skins derive from your master character shader.

```cpp
if (UMaterialInstance* MI = Cast<UMaterialInstance>(MeshComp->GetMaterial(0)))
{
    if (MI->IsChildOf(MasterCharacterMaterial))
    {
        ApplyDamageOverlay(MI);
    }
}
```

### GetVectorParameterValue

```cpp
virtual bool GetVectorParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, FLinearColor& OutValue, bool bOveriddenOnly = false) const override
```

Reads a linear color/vector parameter value from the instance or its parent chain.

- `ParameterInfo`: Parameter name wrapped in FHashedMaterialParameterInfo.
- `OutValue`: Output FLinearColor value.
- `bOveriddenOnly`: When true, only matches parameters explicitly overridden on this instance.

**Blueprint node:** Get Vector Parameter Value

**Gotcha:** Vector parameters in materials are stored in linear color space (FLinearColor), not sRGB FColor.

```cpp
FLinearColor TeamTint = FLinearColor::White;
MatInstance->GetVectorParameterValue(FHashedMaterialParameterInfo(FName(TEXT("TeamColor"))), TeamTint);
```

### GetTextureParameterValue

```cpp
virtual bool GetTextureParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, UTexture*& OutValue, bool bOveriddenOnly = false) const override
```

Retrieves the UTexture bound to a named texture parameter on this material instance.

- `ParameterInfo`: Texture parameter name info.
- `OutValue`: Output pointer receiving the UTexture.
- `bOveriddenOnly`: When true, succeeds only if overridden on this instance.

**Blueprint node:** Get Texture Parameter Value

**Gotcha:** Always null-check OutValue after GetTextureParameterValue returns true, as a parameter slot can be overridden to None.

```cpp
UTexture* AlbedoTex = nullptr;
if (MatInstance->GetTextureParameterValue(FHashedMaterialParameterInfo(FName(TEXT("BaseColorMap"))), AlbedoTex) && AlbedoTex)
{
    UE_LOG(LogTemp, Log, TEXT("Albedo texture: %s"), *AlbedoTex->GetName());
}
```

### Parent (property)

```cpp
TObjectPtr<UMaterialInterface> Parent
```

Direct parent UMaterial or UMaterialInstance from which this instance inherits its shader and default parameters.

**Blueprint node:** Get Parent

**Gotcha:** Never mutate Parent on a cooked UMaterialInstanceConstant at runtime; create a UMaterialInstanceDynamic instead.

```cpp
if (MatInstance && MatInstance->Parent)
{
    UE_LOG(LogTemp, Log, TEXT("Parent material: %s"), *MatInstance->Parent->GetName());
}
```
