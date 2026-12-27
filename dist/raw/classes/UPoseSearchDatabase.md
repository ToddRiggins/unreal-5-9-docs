# UPoseSearchDatabase — Unreal Engine 5.9 Class Reference

> Motion Matching animation library that indexes poses and motion trajectories across dozens of clips for responsive, blending-free locomotion.

- **Module:** `PoseSearch` (`PublicDependencyModuleNames.Add("PoseSearch");`)
- **Include:** `#include "PoseSearch/PoseSearchDatabase.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPoseSearchDatabase/

## Overview

UPoseSearchDatabase stores references to AnimSequences, BlendSpaces, and AnimComposites alongside precomputed pose feature vectors defined by a UPoseSearchSchema. At runtime, the Motion Matching node searches the database every frame to pick the animation frame whose bone positions, velocities, and predicted trajectory best match the character.

**When to use:** Use UPoseSearchDatabase when building responsive AAA-style locomotion (jogging, starts, stops, pivots, strafing) with Motion Matching instead of complex hand-wired state machines.

## Key Properties

- `Schema` (`TObjectPtr<const UPoseSearchSchema>`): Schema asset defining which bones, velocities, and trajectory samples are indexed.
- `AnimationAssets` (`TArray<FInstancedStruct>`): List of animation clips, BlendSpaces, and composites indexed into this database.
- `PoseSearchMode` (`EPoseSearchMode`): Search strategy (BruteForce or PCAKDTree) trading memory for runtime query speed.

## Key Lifecycle Events

- `PostLoad()`: Ensures the derived pose search index is ready or queued for asynchronous building.

## Core Functions

### GetNumAnimationAssets

```cpp
int32 GetNumAnimationAssets() const
```

Returns the total number of animation assets registered in this Motion Matching database.

**Blueprint node:** N/A (C++ runtime inspection)

**Gotcha:** Disabled animation entries still count in the array; check IsAnimationAssetEnabled() before assuming every slot is searchable.

```cpp
if (LocomotionDatabase)
{
    const int32 ClipCount = LocomotionDatabase->GetNumAnimationAssets();
    UE_LOG(LogTemp, Log, TEXT("Motion Matching DB '%s' holds %d clips"), *LocomotionDatabase->GetName(), ClipCount);
}
```

### GetSearchIndex

```cpp
const UE::PoseSearch::FSearchIndex& GetSearchIndex() const
```

Returns the compiled pose feature index containing pose metadata, cost weights, and acceleration structures.

**Blueprint node:** N/A (C++ only)

**Gotcha:** In editor builds, the search index may still be compiling asynchronously; verify !GetSearchIndex().IsEmpty() before inspecting poses.

```cpp
const UE::PoseSearch::FSearchIndex& Index = LocomotionDatabase->GetSearchIndex();
if (!Index.IsEmpty())
{
    const int32 NumPoses = Index.GetNumPoses();
    UE_LOG(LogTemp, Verbose, TEXT("Indexed %d searchable poses"), NumPoses);
}
```

### GetAnimationAssetStruct

```cpp
const FInstancedStruct& GetAnimationAssetStruct(int32 Index) const
```

Retrieves the wrapper struct (sequence, blendspace, or composite entry) at the given database index.

- `Index`: Zero-based index into AnimationAssets.

**Blueprint node:** N/A (C++ only)

**Gotcha:** Bounds-check Index against GetNumAnimationAssets() first; passing an out-of-range index triggers an assertion.

```cpp
for (int32 i = 0; i < LocomotionDatabase->GetNumAnimationAssets(); ++i)
{
    const FInstancedStruct& Entry = LocomotionDatabase->GetAnimationAssetStruct(i);
    if (const FPoseSearchDatabaseSequence* Seq = Entry.GetPtr<FPoseSearchDatabaseSequence>())
    {
        UE_LOG(LogTemp, Verbose, TEXT("Clip %d: %s"), i, *GetNameSafe(Seq->Sequence));
    }
}
```

### Contains

```cpp
bool Contains(const UObject* Object) const
```

Checks whether a specific UAnimSequence, UBlendSpace, or UAnimComposite is already included in the database.

- `Object`: Animation asset pointer to search for.

**Blueprint node:** N/A (C++ only)

**Gotcha:** Performs a linear scan over AnimationAssets; call during editor tooling or initialization rather than every frame.

```cpp
if (CombatDatabase && PivotClip && !CombatDatabase->Contains(PivotClip))
{
    UE_LOG(LogTemp, Warning, TEXT("Missing expected pivot clip %s in CombatDatabase"), *PivotClip->GetName());
}
```
