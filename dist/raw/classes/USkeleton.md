# USkeleton — Unreal Engine 5.9 Class Reference

> The skeleton asset that stores the bone hierarchy, sockets, slots, and retargeting data shared by skeletal meshes and animations.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/Skeleton.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USkeleton/

## Overview

USkeleton is the shared bone hierarchy used by skeletal meshes and animation assets. It is not the mesh itself: USkeletalMesh owns the rendered geometry, while USkeleton links bones to animation tracks and stores sockets, slot groups, blend profiles, and compatible-skeleton links. Animations authored for one skeleton play on another mesh only when the skeletons match or are marked compatible.

**When to use:** Use USkeleton when you need bone names, sockets, animation slots, or compatibility between meshes and animations. For bone transforms on a live character, use USkeletalMeshComponent.

## Key Properties

- `Sockets` (`TArray<TObjectPtr<USkeletalMeshSocket>>`): Named sockets attached to bones, used as attachment points.
- `AnimationNotifies` (`TArray<FName>`): Skeleton-level animation notify names.
- `SlotGroups` (`TArray<FAnimSlotGroup>`): Serialized slot groups and slot names used by montages.
- `BlendProfiles` (`TArray<TObjectPtr<UBlendProfile>>`): Blend profiles available on this skeleton.

## Core Functions

### FindSocket

```cpp
USkeletalMeshSocket* FindSocket(FName InSocketName) const
```

Finds a skeleton socket by name.

- `InSocketName (FName)`: Socket name to look up.

**Blueprint node:** C++ only

**Gotcha:** Returns nullptr when the socket does not exist. Sockets can also live on the skeletal mesh.

```cpp
#include "Animation/Skeleton.h"

USkeletalMeshSocket* Socket = Skeleton->FindSocket(TEXT("WeaponSocket"));
if (Socket)
{
    // Use Socket->BoneName and the socket transform.
}
```

### GetReferenceSkeleton

```cpp
const FReferenceSkeleton& GetReferenceSkeleton()
```

Returns the reference skeleton with bone names, parents, and the reference pose.

**Blueprint node:** C++ only

**Gotcha:** Skeleton bone indices are not always the same as mesh bone indices.

```cpp
const FReferenceSkeleton& RefSkeleton = Skeleton->GetReferenceSkeleton();
const int32 BoneIndex = RefSkeleton.FindBoneIndex(TEXT("hand_r"));
```

### AddCompatibleSkeleton

```cpp
void AddCompatibleSkeleton(const USkeleton* SourceSkeleton)
```

Marks another skeleton as compatible so its animations can be used with this one.

- `SourceSkeleton (const USkeleton*)`: Skeleton to treat as compatible.

**Blueprint node:** C++ only

**Gotcha:** Compatibility does not retarget mismatched hierarchies by itself.

```cpp
Skeleton->AddCompatibleSkeleton(OtherSkeleton);
```
