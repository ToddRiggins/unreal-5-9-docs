# UMaterialParameterCollection — Unreal Engine 5.9 Class Reference

> Global shader parameter asset that broadcasts scalars and vectors (wind, wetness, player position, snow level) to hundreds of materials at once.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Materials/MaterialParameterCollection.h"`
- **Category:** Rendering, Materials, Capture & Foliage
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterialParameterCollection/

## Overview

UMaterialParameterCollection (MPC) stores up to 1024 scalar and 1024 vector parameters shared across every material that references the collection. Instead of creating hundreds of UMaterialInstanceDynamic objects to update global rain wetness, foliage bending around the player, or day/night emissive intensity, you update one MPC parameter per frame in C++ or Blueprint.

**When to use:** Use UMaterialParameterCollection for global world shader state—player position for grass bending, storm wetness, global snow accumulation, radar pulse rings, or hit-stop desaturation.

## Key Properties

- `ScalarParameters` (`TArray<FCollectionScalarParameter>`): Named global float parameters shared with referencing shaders.
- `VectorParameters` (`TArray<FCollectionVectorParameter>`): Named global FLinearColor / 4D vector parameters (e.g., PlayerWorldPos).

## Core Functions

### SetScalarParameterValue

```cpp
static void UKismetMaterialLibrary::SetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, float ParameterValue)
```

Sets a global float parameter on the world's UMaterialParameterCollectionInstance, immediately updating all referencing materials.

- `WorldContextObject`: World context (typically this or GetWorld()).
- `Collection`: Target UMaterialParameterCollection asset.
- `ParameterName`: Exact parameter name defined in the MPC asset.
- `ParameterValue`: New float value.

**Blueprint node:** Set Scalar Parameter Value (Material Parameter Collection)

**Gotcha:** Prefer calling GetWorld()->GetParameterCollectionInstance(MPC)->SetScalarParameterValue(...) in hot Tick loops to avoid repeated lookup overhead.

```cpp
if (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WeatherMPC))
{
    Inst->SetScalarParameterValue(FName("RainWetness"), CurrentWetness);
}
```

### SetVectorParameterValue

```cpp
static void UKismetMaterialLibrary::SetVectorParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, const FLinearColor& ParameterValue)
```

Writes a 4-component vector (FLinearColor or packed XYZ world position + radius) to the collection.

- `WorldContextObject`: World context.
- `Collection`: Target MPC asset.
- `ParameterName`: Vector parameter name.
- `ParameterValue`: FLinearColor (XYZ can store world coordinates, A can store radius or strength).

**Blueprint node:** Set Vector Parameter Value (Material Parameter Collection)

**Gotcha:** Because FLinearColor uses 32-bit floats, huge Large World Coordinates (> 10 km from origin) lose precision—keep foliage-interaction offsets relative or within standard play bounds.

```cpp
if (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WorldMPC))
{
    const FVector Loc = PlayerPawn->GetActorLocation();
    Inst->SetVectorParameterValue(FName("PlayerWorldPos"), FLinearColor(Loc.X, Loc.Y, Loc.Z, 120.f));
}
```

### GetScalarParameterValue

```cpp
bool UMaterialParameterCollectionInstance::GetScalarParameterValue(FName ParameterName, float& OutParameterValue) const
```

Reads the current runtime value of a scalar parameter from the world's collection instance.

- `ParameterName`: Scalar parameter name.
- `OutParameterValue`: Receives the current float value.

**Blueprint node:** Get Scalar Parameter Value

**Gotcha:** Returns false if ParameterName does not exist in the collection—check spelling against the asset.

```cpp
float SnowLevel = 0.f;
if (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WeatherMPC))
{
    Inst->GetScalarParameterValue(FName("SnowCoverage"), SnowLevel);
}
```

### GetScalarParameterByName

```cpp
const FCollectionScalarParameter* GetScalarParameterByName(FName Name) const
```

Looks up a scalar parameter definition and default value directly on the UMaterialParameterCollection asset.

- `Name`: Parameter FName to look up.

**Blueprint node:** N/A (C++ asset query)

**Gotcha:** This returns the asset's DEFAULT value, not the live world value—use GetParameterCollectionInstance() for live runtime values.

```cpp
if (WeatherMPC && WeatherMPC->GetScalarParameterByName(FName("RainWetness")))
{
    UE_LOG(LogTemp, Verbose, TEXT("WeatherMPC supports RainWetness"));
}
```
