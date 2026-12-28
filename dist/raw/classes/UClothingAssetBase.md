# UClothingAssetBase — Unreal Engine 5.9 Class Reference

> Base class for clothing assets that bind simulated cloth data to a skeletal mesh.

- **Module:** `ClothingSystemRuntimeInterface` (`PublicDependencyModuleNames.Add("ClothingSystemRuntimeInterface");`)
- **Include:** `#include "ClothingAssetBase.h"`
- **Category:** Chaos Vehicles, Cloth & Physics Control
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClothingAssetBase/

## Overview

UClothingAssetBase is the engine-facing base for cloth assets. A clothing asset stores the cloth mesh, simulation settings, and the binding that maps cloth vertices onto the skeletal mesh, similar to a cloth setup resource in Unity or a soft-body setup. Concrete implementations, such as the Chaos cloth asset, derive from it. Gameplay code usually meets it through USkeletalMesh, which keeps a list of clothing assets.

**When to use:** Use UClothingAssetBase when you need to inspect or bind clothing on a skeletal mesh from C++ without depending on a specific cloth solver. Author the cloth itself in the editor's clothing tools.

## Key Properties

- `ImportedFilePath (FString, editor only)` (`FString`): Path of the file the clothing data was imported from.

## Core Functions

### BindToSkeletalMesh

```cpp
virtual void BindToSkeletalMesh(USkeletalMesh* InSkelMesh, const int32 InMeshLodIndex, const int32 InSectionIndex, const int32 InAssetLodIndex)
```

Binds this clothing asset to a section of a skeletal mesh LOD.

- `InSkelMesh (USkeletalMesh*)`: Mesh to bind to.
- `InMeshLodIndex (int32)`: LOD of the skeletal mesh.
- `InSectionIndex (int32)`: Section within that LOD.
- `InAssetLodIndex (int32)`: LOD of the clothing asset.

**Blueprint node:** C++ only

**Gotcha:** Editor-time operation. Changing bindings at runtime is not supported for shipped content.

```cpp
#include "ClothingAssetBase.h"

#if WITH_EDITOR
void BindCape(UClothingAssetBase* Cloth, USkeletalMesh* Mesh)
{
    Cloth->BindToSkeletalMesh(Mesh, 0, 0, 0);
}
#endif
```

### GetNumLods

```cpp
virtual int32 GetNumLods() const
```

Returns how many clothing LODs the asset contains.

**Blueprint node:** C++ only

**Gotcha:** Clothing LODs are separate from skeletal mesh LODs; a mesh LOD references one clothing LOD.

```cpp
UE_LOG(LogTemp, Log, TEXT("Cloth LODs: %d"), Cloth->GetNumLods());
```

### GetAssetGuid

```cpp
virtual const FGuid& GetAssetGuid() const
```

Returns the unique ID used to match clothing data to mesh sections.

**Blueprint node:** C++ only

**Gotcha:** Mesh sections store this GUID, so duplicating or reimporting cloth can change which asset a section uses.

```cpp
for (UClothingAssetBase* Asset : Mesh->GetMeshClothingAssets())
{
    UE_LOG(LogTemp, Log, TEXT("Cloth %s"), *Asset->GetAssetGuid().ToString());
}
```
