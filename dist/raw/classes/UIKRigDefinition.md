# UIKRigDefinition — Unreal Engine 5.9 Class Reference

> Data asset defining skeletal IK solvers, goals, bone chains, and retarget roots for full-body IK and cross-skeleton animation retargeting.

- **Module:** `IKRig` (`PublicDependencyModuleNames.Add("IKRig");`)
- **Include:** `#include "Rig/IKRigDefinition.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UIKRigDefinition/

## Overview

UIKRigDefinition describes how a skeleton's limbs, spine, and head are organized into named retarget chains (e.g., LeftLeg, RightArm, Spine) and solved via IK solvers like Full-Body IK (FBIK). It powers both runtime IK Rig AnimGraph nodes (foot placement, weapon aim, hand reaches) and UIKRetargeter cross-character animation transfer.

**When to use:** Use UIKRigDefinition whenever you need runtime Full-Body IK in an Animation Blueprint or need to map bone chains for IK Retargeting between different character proportions.

## Key Properties

- `PreviewSkeletalMesh` (`TSoftObjectPtr<USkeletalMesh>`): Skeletal mesh used to preview and author goals and chains in the IK Rig Editor.
- `Skeleton` (`FIKRigSkeleton`): Cached bone hierarchy and reference pose used by the IK solvers.

## Key Lifecycle Events

- `PostLoad()`: Validates solver stacks and bone chain mappings after the asset loads.

## Core Functions

### GetGoalArray

```cpp
const TArray<UIKRigEffectorGoal*>& GetGoalArray() const
```

Returns all IK effector goals (hand targets, foot targets, look-at goals) defined in this IK Rig.

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Goal names must match exactly when feeding transforms from an AnimInstance or IKRigComponent at runtime.

```cpp
for (const UIKRigEffectorGoal* Goal : CharacterIKRig->GetGoalArray())
{
    if (Goal)
    {
        UE_LOG(LogTemp, Log, TEXT("IK Goal: %s -> Bone: %s"), *Goal->GoalName.ToString(), *Goal->BoneName.ToString());
    }
}
```

### GetRetargetChains

```cpp
const TArray<FBoneChain>& GetRetargetChains() const
```

Returns the list of named bone chains (start bone to end bone) used for animation retargeting.

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Chain names are case-insensitive FNames; matching names between source and target IK Rigs lets the retargeter auto-map limbs.

```cpp
for (const FBoneChain& Chain : CharacterIKRig->GetRetargetChains())
{
    UE_LOG(LogTemp, Verbose, TEXT("Chain %s: %s -> %s"),
        *Chain.ChainName.ToString(), *Chain.StartBone.BoneName.ToString(), *Chain.EndBone.BoneName.ToString());
}
```

### GetRetargetRoot

```cpp
const FName& GetRetargetRoot() const
```

Returns the name of the pelvis/root bone designated as the retargeting root.

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Without a valid retarget root (usually pelvis), vertical hip motion and stride scaling will not transfer cleanly between skeletons.

```cpp
const FName RootBone = CharacterIKRig->GetRetargetRoot();
UE_LOG(LogTemp, Log, TEXT("Retarget root bone: %s"), *RootBone.ToString());
```

### GetRetargetChainByName

```cpp
const FBoneChain* GetRetargetChainByName(FName ChainName) const
```

Finds a specific bone chain definition by its FName, returning nullptr if not present.

- `ChainName`: Name of the retarget chain (e.g., 'RightArm', 'Spine').

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Always check the returned pointer for nullptr before reading StartBone or EndBone.

```cpp
if (const FBoneChain* RightArm = CharacterIKRig->GetRetargetChainByName(FName("RightArm")))
{
    UE_LOG(LogTemp, Log, TEXT("RightArm starts at %s and ends at %s"),
        *RightArm->StartBone.BoneName.ToString(), *RightArm->EndBone.BoneName.ToString());
}
```
