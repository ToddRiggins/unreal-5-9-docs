# UPoseAsset — Unreal Engine 5.9 Class Reference

> An animation asset that stores named poses, often used for facial poses and pose blending.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/PoseAsset.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPoseAsset/

## Overview

UPoseAsset stores named poses extracted from an animation or a skeletal mesh. Poses can be full poses or additive poses relative to a base pose. The Anim Graph Pose Asset node blends these named poses by weight, which is common for faces and corrective poses.

**When to use:** Use UPoseAsset when you have a library of named poses to blend. Use UAnimSequence for motion over time, and UMorphTarget for vertex-level mesh deformation.

## Key Properties

- `bAdditivePose` (`bool`): Whether the stored poses are additive.
- `BasePoseIndex` (`int32`): Index of the base pose used when poses are additive.
- `SourceAnimation` (`TObjectPtr<UAnimSequence>`): Animation the poses were created from, if any.
- `PoseContainer` (`FPoseDataContainer`): Stored pose names, tracks, and curve data.

## Core Functions

### GetNumPoses

```cpp
int32 GetNumPoses()
```

Returns how many poses the asset contains.

**Blueprint node:** C++ only

**Gotcha:** Pose indices can change if poses are deleted.

```cpp
#include "Animation/PoseAsset.h"

const int32 PoseCount = PoseAsset->GetNumPoses();
```

### ContainsPose

```cpp
bool ContainsPose(const FName& InPoseName) const
```

Returns true if a pose with this name exists.

- `InPoseName (const FName&)`: Pose name to find.

**Blueprint node:** C++ only

**Gotcha:** The name must match the authored pose name.

```cpp
if (PoseAsset->ContainsPose(TEXT("Smile")))
{
    const int32 Index = PoseAsset->GetPoseIndexByName(TEXT("Smile"));
}
```

### GetPoseIndexByName

```cpp
const int32 GetPoseIndexByName(const FName& InBasePoseName) const
```

Returns the index of a named pose, or INDEX_NONE if it is missing.

- `InBasePoseName (const FName&)`: Pose name.

**Blueprint node:** C++ only

**Gotcha:** Check for INDEX_NONE before using the index.

```cpp
const int32 SmileIndex = PoseAsset->GetPoseIndexByName(TEXT("Smile"));
```
