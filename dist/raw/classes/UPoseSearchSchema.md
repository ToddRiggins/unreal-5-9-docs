# UPoseSearchSchema — Unreal Engine 5.9 Class Reference

> Feature blueprint for Motion Matching that defines which bones, velocities, and trajectory channels are compared during pose search.

- **Module:** `PoseSearch` (`PublicDependencyModuleNames.Add("PoseSearch");`)
- **Include:** `#include "PoseSearch/PoseSearchSchema.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPoseSearchSchema/

## Overview

UPoseSearchSchema configures the exact feature vector built for every pose in a UPoseSearchDatabase—such as foot bone positions, pelvis velocity, and future/past trajectory samples—along with their relative cost weights. Multiple databases can share one schema so transitions between stances (unarmed, rifle, crouched) stay mathematically compatible.

**When to use:** Use UPoseSearchSchema to define the pose-matching channels and bone weights shared across your character's Motion Matching databases.

## Key Properties

- `Skeleton` (`TObjectPtr<USkeleton>`): Target skeleton whose bone hierarchy the schema samples.
- `SampleRate` (`int32`): Frequency in Hz at which animation clips are sampled into discrete poses (typically 30 Hz).
- `Channels` (`TArray<TObjectPtr<UPoseSearchFeatureChannel>>`): Ordered list of feature channels (Trajectory, Pose, Velocity, Heading, Phase).

## Key Lifecycle Events

- `PostLoad()`: Finalizes channel byte offsets and total feature vector dimensionality.

## Core Functions

### GetChannels

```cpp
TConstArrayView<TObjectPtr<UPoseSearchFeatureChannel>> GetChannels() const
```

Returns a read-only view of all feature channels configured on this schema.

**Blueprint node:** N/A (C++ only)

**Gotcha:** Never mutate schema channels at runtime in packaged builds; databases precompute their feature layout from the schema during cook.

```cpp
for (const UPoseSearchFeatureChannel* Channel : LocomotionSchema->GetChannels())
{
    if (Channel)
    {
        UE_LOG(LogTemp, Log, TEXT("Channel: %s (cardinality %d)"), *Channel->GetName(), Channel->GetChannelCardinality());
    }
}
```

### GetRoledSkeleton

```cpp
const FPoseSearchRoledSkeleton* GetRoledSkeleton(const UE::PoseSearch::FRole& Role) const
```

Looks up the skeleton entry assigned to a specific character role (single character or multi-character interaction).

- `Role`: Role identifier (defaults to DefaultRole for single-character locomotion).

**Blueprint node:** N/A (C++ only)

**Gotcha:** Returns nullptr if the role is not configured in Skeletons; always null-check before dereferencing.

```cpp
if (const FPoseSearchRoledSkeleton* DefaultSkel = LocomotionSchema->GetRoledSkeleton(UE::PoseSearch::DefaultRole))
{
    UE_LOG(LogTemp, Log, TEXT("Schema targets skeleton: %s"), *GetNameSafe(DefaultSkel->Skeleton));
}
```

### SchemaCardinality

```cpp
int32 SchemaCardinality
```

Stores the total number of floats per pose feature vector across all channels.

**Blueprint node:** N/A (C++ property)

**Gotcha:** Keep cardinality lean (typically 30–80 floats); excessive channels bloat memory and slow down pose search.

```cpp
UE_LOG(LogTemp, Log, TEXT("Schema '%s' feature vector size: %d floats"),
    *LocomotionSchema->GetName(), LocomotionSchema->SchemaCardinality);
```

### AddChannel

```cpp
void AddChannel(UPoseSearchFeatureChannel* Channel)
```

Appends a new feature channel (such as trajectory or bone pose) to the schema during editor setup.

- `Channel`: Newly created UPoseSearchFeatureChannel subobject owned by this schema.

**Blueprint node:** N/A (Editor / C++ tooling)

**Gotcha:** Call Finalize() or trigger Modify()/PostEditChange() in editor scripts after adding channels so dependent databases rebuild.

```cpp
UPoseSearchFeatureChannel_Trajectory* TrajChannel = NewObject<UPoseSearchFeatureChannel_Trajectory>(Schema);
Schema->AddChannel(TrajChannel);
```
