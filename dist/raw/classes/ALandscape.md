# ALandscape — Unreal Engine 5.9 Class Reference

> Unreal's heightmap terrain actor supporting Nanite tessellation, edit layers, painted material/grass layers, and seamless World Partition streaming.

- **Module:** `Landscape` (`PublicDependencyModuleNames.Add("Landscape");`)
- **Include:** `#include "Landscape.h"`
- **Category:** World Partition & PCG
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ALandscape/

## Overview

ALandscape (and its streamed ALandscapeStreamingProxy tiles) represents large outdoor terrain. It supports multi-layer material blending, procedural grass types, spline roads, runtime virtual texturing (RVT), and Chaos heightfield collision. Add "Landscape" to Build.cs when querying terrain height or layers directly in C++.

**When to use:** Use ALandscape for outdoor terrains, open-world biomes, hills, valleys, and PCG surface sampling. For small rocky outcrops or caves with overhangs, combine ALandscape with Nanite Static Meshes.

## Key Properties

- `LandscapeMaterial` (`TObjectPtr<UMaterialInterface>`): Master terrain material using Landscape Layer Blend nodes and optional RVT output.
- `bEnableNanite` (`bool`): Renders the terrain through Unreal's Nanite virtualized geometry pipeline.

## Key Lifecycle Events

- `ALandscapeProxy`: In World Partition levels, individual terrain tiles are ALandscapeStreamingProxy actors sharing the root ALandscape settings.

## Core Functions

### GetHeightAtLocation

```cpp
TOptional<float> GetHeightAtLocation(FVector Location, EHeightfieldSource QueryType = EHeightfieldSource::Complex) const
```

Queries the exact world-space Z height of the landscape directly under a world X/Y coordinate without running a full physics line trace.

- `Location`: World-space X/Y location to sample.
- `QueryType`: Complex (render heightfield) or Simple (collision heightfield).

**Blueprint node:** C++ Terrain Query

**Gotcha:** Returns an unset TOptional<float> if Location is outside the landscape bounds or the streaming proxy tile is unloaded — always check IsSet()!

```cpp
if (TOptional<float> TerrainZ = Landscape->GetHeightAtLocation(SpawnPos))
{
    SpawnPos.Z = TerrainZ.GetValue();
    TentActor->SetActorLocation(SpawnPos);
}
```

### GetLandscapeActor

```cpp
virtual ALandscape* GetLandscapeActor() override
```

Returns the root ALandscape actor even when called on a streamed ALandscapeStreamingProxy tile.

**Blueprint node:** C++ Helper

**Gotcha:** When a line trace hits terrain in a World Partition map, Hit.GetActor() is often an ALandscapeStreamingProxy — cast to ALandscapeProxy first, then call GetLandscapeActor().

```cpp
if (ALandscapeProxy* Proxy = Cast<ALandscapeProxy>(Hit.GetActor()))
{
    ALandscape* RootLandscape = Proxy->GetLandscapeActor();
}
```

### ChangeComponentScreenSizeToUseSubSections

```cpp
void ChangeComponentScreenSizeToUseSubSections(float InComponentScreenSizeToUseSubSections)
```

Adjusts the screen-size LOD threshold at which landscape components split into finer subsections.

- `InComponentScreenSizeToUseSubSections`: Normalized screen-size threshold (0.0 to 1.0).

**Blueprint node:** Change Component Screen Size to Use Sub Sections

**Gotcha:** Only affects non-Nanite landscape LOD transitions; Nanite landscapes manage tessellation automatically.

```cpp
Landscape->ChangeComponentScreenSizeToUseSubSections(0.65f);
```

### SetLandscapeMaterialScalarParameterValue

```cpp
void SetLandscapeMaterialScalarParameterValue(FName ParameterName, float Value)
```

Updates a dynamic scalar parameter (such as snow coverage or wetness) across all landscape material instances.

- `ParameterName`: Scalar parameter name inside the Landscape Material.
- `Value`: New scalar value (e.g., 0.0 = dry, 1.0 = snow-covered).

**Blueprint node:** Set Landscape Material Scalar Parameter Value

**Gotcha:** For global weather effects shared by terrain AND props, consider using a Material Parameter Collection (MPC) alongside or instead of per-landscape parameters.

```cpp
Landscape->SetLandscapeMaterialScalarParameterValue(TEXT("SnowAmount"), CurrentSnowCoverage);
```
