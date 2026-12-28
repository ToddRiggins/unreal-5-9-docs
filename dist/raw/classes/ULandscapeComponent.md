# ULandscapeComponent — Unreal Engine 5.9 Class Reference

> One tile of a landscape: a heightmap section plus weightmaps for painted layers, collision, and grass.

- **Module:** `Landscape` (`PublicDependencyModuleNames.Add("Landscape");`)
- **Include:** `#include "LandscapeComponent.h"`
- **Category:** Landscape, Voxel Geometry Script & XR
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ULandscapeComponent/

## Overview

A landscape is split into a grid of ULandscapeComponent tiles. Each component stores a heightmap texture, weightmap textures for painted layers, and a collision component. Understanding components helps when you read or modify terrain data, debug LOD, or work with grass and physical materials.

**When to use:** Use ULandscapeComponent when working with a specific terrain tile, for example reading layer weights at a location or forcing an LOD for debugging.

## Key Properties

- `SectionBaseX / SectionBaseY` (`int32`): Offset of this component in landscape vertex coordinates.
- `ComponentSizeQuads` (`int32`): Component size in quads.
- `WeightmapLayerAllocations` (`TArray<FWeightmapLayerAllocationInfo>`): Which painted layers are stored in which weightmap channels.

## Core Functions

### GetHeightmap

```cpp
UTexture2D* GetHeightmap(bool bEditing = false) const
```

Returns the heightmap texture of this component.

- `bEditing (bool)`: Return the edit-layer heightmap when editing.

**Blueprint node:** C++ only

**Gotcha:** Height data is packed into texture channels; decode it rather than reading colors directly.

```cpp
#include "LandscapeComponent.h"

UTexture2D* Heightmap = LandscapeComponent->GetHeightmap();
```

### GetLayerWeightAtLocation

```cpp
float GetLayerWeightAtLocation(const FVector& InLocation, ULandscapeLayerInfoObject* LayerInfo, TArray<uint8>* LayerCache = nullptr, bool bUseEditingWeightmap = false)
```

Returns the painted weight (0 to 1) of a layer at a world location.

- `InLocation (const FVector&)`: World location.
- `LayerInfo (ULandscapeLayerInfoObject*)`: Layer to query.

**Blueprint node:** C++ only

**Gotcha:** Weights are blended across layers; the dominant layer has the highest weight.

```cpp
const float GrassWeight = LandscapeComponent->GetLayerWeightAtLocation(PlayerLocation, GrassLayerInfo);
if (GrassWeight > 0.5f)
{
    // Player stands on grass.
}
```

### SetForcedLOD

```cpp
void SetForcedLOD(int32 InForcedLOD)
```

Forces a specific LOD for this component (-1 restores automatic LOD).

- `InForcedLOD (int32)`: LOD index, or -1 for auto.

**Blueprint node:** Set Forced LOD

**Gotcha:** Mostly a debugging or cinematic tool.

```cpp
LandscapeComponent->SetForcedLOD(0);
```
