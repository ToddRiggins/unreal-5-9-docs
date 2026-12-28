# ALandscapeProxy — Unreal Engine 5.9 Class Reference

> Base actor for landscape terrain. Holds the landscape components, materials, and collision, and answers height and physical material queries.

- **Module:** `Landscape` (`PublicDependencyModuleNames.Add("Landscape");`)
- **Include:** `#include "LandscapeProxy.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ALandscapeProxy/

## Overview

ALandscapeProxy is the base class of landscape actors. ALandscape is the main landscape actor, and ALandscapeStreamingProxy represents a streamed piece of a World Partition landscape. The proxy owns the ULandscapeComponent grid that stores heightmaps and weightmaps. It is the terrain object you query for ground height, similar to Unity's Terrain or Godot's terrain plugins.

**When to use:** Use ALandscapeProxy (or ALandscape) in C++ to query terrain height, change landscape material parameters, or export heightmaps. ALandscape already has a reference page; this page covers the shared proxy behavior used by streaming proxies too.

## Key Properties

- `LandscapeMaterial` (`TObjectPtr<UMaterialInterface>`): Material used to render the landscape.
- `LandscapeComponents` (`TArray<TObjectPtr<ULandscapeComponent>>`): The grid components that make up this proxy.
- `ComponentSizeQuads` (`int32`): Size of each component in quads.

## Core Functions

### GetHeightAtLocation

```cpp
TOptional<float> GetHeightAtLocation(FVector Location, EHeightfieldSource HeightFieldSource = EHeightfieldSource::Complex) const
```

Returns the landscape height at a world location, if the location is over this landscape.

- `Location (FVector)`: World location to sample.
- `HeightFieldSource (EHeightfieldSource)`: Simple or complex collision heightfield.

**Blueprint node:** C++ only

**Gotcha:** Check IsSet() before using the value; it is unset when the location is outside the landscape.

```cpp
#include "LandscapeProxy.h"

bool PlaceOnGround(ALandscapeProxy* Landscape, FVector& Location)
{
    TOptional<float> Height = Landscape->GetHeightAtLocation(Location);
    if (Height.IsSet())
    {
        Location.Z = Height.GetValue();
        return true;
    }
    return false;
}
```

### GetPhysicalMaterialAtLocation

```cpp
UPhysicalMaterial* GetPhysicalMaterialAtLocation(FVector WorldLocation, EHeightfieldSource HeightFieldSource = EHeightfieldSource::Complex) const
```

Returns the physical material of the dominant landscape layer at a location.

- `WorldLocation (FVector)`: World location to sample.

**Blueprint node:** C++ only

**Gotcha:** Layer info objects must have physical materials assigned for this to return something useful.

```cpp
UPhysicalMaterial* Ground = Landscape->GetPhysicalMaterialAtLocation(CharacterLocation);
if (Ground == DirtMaterial)
{
    PlayFootstep(DirtSound);
}
```

### SetLandscapeMaterialScalarParameterValue

```cpp
void SetLandscapeMaterialScalarParameterValue(FName ParameterName, float Value)
```

Sets a scalar parameter on the landscape's material instances.

- `ParameterName (FName)`: Material parameter name.
- `Value (float)`: New value.

**Blueprint node:** Editor Set Landscape Material Scalar Parameter Value

**Gotcha:** Only affects parameters exposed by the landscape material.

```cpp
Landscape->SetLandscapeMaterialScalarParameterValue(TEXT("Wetness"), 0.8f);
```
