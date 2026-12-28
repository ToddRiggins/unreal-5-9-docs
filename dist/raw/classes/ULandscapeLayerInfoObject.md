# ULandscapeLayerInfoObject — Unreal Engine 5.9 Class Reference

> Asset that defines a paintable landscape layer: its name, physical material, hardness, and blend behavior.

- **Module:** `Landscape` (`PublicDependencyModuleNames.Add("Landscape");`)
- **Include:** `#include "LandscapeLayerInfoObject.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULandscapeLayerInfoObject/

## Overview

ULandscapeLayerInfoObject describes one paint layer of a landscape, such as Grass, Dirt, or Rock. It stores the layer name, the physical material used for footsteps and traces, and blending options. Weightmaps in landscape components store how much of each layer is painted at each point.

**When to use:** Create layer info assets for each terrain layer, assign them in the Landscape paint mode, and use them in C++ queries such as GetLayerWeightAtLocation.

## Key Properties

- `LayerName` (`FName`): Name of the layer.
- `PhysMaterial` (`TObjectPtr<UPhysicalMaterial>`): Physical material associated with this layer.
- `Hardness` (`float`): Hardness used by erosion tools.

## Core Functions

### GetLayerName

```cpp
FName GetLayerName() const
```

Returns the layer name.

**Blueprint node:** C++ only

**Gotcha:** Layer names must match the layer names used in the landscape material.

```cpp
#include "LandscapeLayerInfoObject.h"

UE_LOG(LogTemp, Log, TEXT("Layer: %s"), *LayerInfo->GetLayerName().ToString());
```

### GetPhysicalMaterial

```cpp
UPhysicalMaterial* GetPhysicalMaterial() const
```

Returns the physical material assigned to the layer.

**Blueprint node:** C++ only

**Gotcha:** May be nullptr if no physical material is assigned.

```cpp
if (UPhysicalMaterial* PhysMat = LayerInfo->GetPhysicalMaterial())
{
    // Choose a footstep sound from PhysMat->SurfaceType.
}
```

### SetLayerName

```cpp
void SetLayerName(FName InName)
```

Renames the layer (editor).

- `InName (FName)`: New layer name.

**Blueprint node:** C++ only (editor)

**Gotcha:** Renaming a layer can break material layer references; update the landscape material too.

```cpp
#if WITH_EDITOR
LayerInfo->SetLayerName(TEXT("Moss"));
#endif
```
