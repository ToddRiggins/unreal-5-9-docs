# UKismetMaterialLibrary — Unreal Engine 5.9 Class Reference

> Blueprint and C++ helpers for creating dynamic material instances and reading or writing Material Parameter Collection values.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/KismetMaterialLibrary.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetMaterialLibrary/

## Overview

UKismetMaterialLibrary is a static function library. Its best-known function creates a UMaterialInstanceDynamic from a parent material so gameplay code can change colors, scalars, and textures without editing the shared asset. It also gets and sets scalar and vector parameters on a Material Parameter Collection, which many materials can read at once.

**When to use:** Use it when gameplay needs to tint a mesh, drive a global material parameter such as wetness or team color, or create a dynamic material instance from C++ or Blueprints.

## Core Functions

### CreateDynamicMaterialInstance

```cpp
static UMaterialInstanceDynamic* CreateDynamicMaterialInstance(UObject* WorldContextObject, UMaterialInterface* Parent, FName OptionalName = NAME_None, EMIDCreationFlags CreationFlags = EMIDCreationFlags::None)
```

Creates a dynamic material instance from a parent material.

- `WorldContextObject`: World context used to create the instance.
- `Parent`: Parent material or material instance.
- `OptionalName`: Optional name for the new instance.

**Blueprint node:** Create Dynamic Material Instance

**Gotcha:** Store the returned pointer and reuse it. Creating a new dynamic instance every tick wastes memory.

```cpp
HitFlashMID = UKismetMaterialLibrary::CreateDynamicMaterialInstance(this, EnemyBaseMaterial);
EnemyMesh->SetMaterial(0, HitFlashMID);
HitFlashMID->SetScalarParameterValue(TEXT("Flash"), 1.f);
```

### SetScalarParameterValue

```cpp
static void SetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, float ParameterValue)
```

Sets a scalar parameter on a Material Parameter Collection.

- `Collection`: The material parameter collection asset.
- `ParameterName`: Name of the scalar parameter.
- `ParameterValue`: New scalar value.

**Blueprint node:** Set Scalar Parameter Value

**Gotcha:** The parameter name must match the collection exactly, including spelling.

```cpp
UKismetMaterialLibrary::SetScalarParameterValue(this, WeatherCollection, TEXT("Wetness"), 0.75f);
```

### GetScalarParameterValue

```cpp
static float GetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName)
```

Reads a scalar parameter from a Material Parameter Collection.

- `Collection`: The material parameter collection asset.
- `ParameterName`: Name of the scalar parameter.

**Blueprint node:** Get Scalar Parameter Value

**Gotcha:** Returns 0 if the collection or parameter is missing, so verify the name when a value looks wrong.

```cpp
const float Wetness = UKismetMaterialLibrary::GetScalarParameterValue(this, WeatherCollection, TEXT("Wetness"));
```

### SetVectorParameterValue

```cpp
static void SetVectorParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, const FLinearColor& ParameterValue)
```

Sets a vector parameter on a Material Parameter Collection.

- `Collection`: The material parameter collection asset.
- `ParameterName`: Name of the vector parameter.
- `ParameterValue`: New linear color value.

**Blueprint node:** Set Vector Parameter Value

**Gotcha:** Collection changes are global to the world. Use a dynamic material instance when only one object should change.

```cpp
UKismetMaterialLibrary::SetVectorParameterValue(this, TeamCollection, TEXT("TeamColor"), FLinearColor::Blue);
```
