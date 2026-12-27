# UIKRetargeter — Unreal Engine 5.9 Class Reference

> Runtime and offline animation retargeting asset that transfers poses between two skeletons with different proportions and bone hierarchies.

- **Module:** `IKRig` (`PublicDependencyModuleNames.Add("IKRig");`)
- **Include:** `#include "Retargeter/IKRetargeter.h"`
- **Category:** Motion Matching, IK & Animation Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UIKRetargeter/

## Overview

UIKRetargeter pairs a source UIKRigDefinition and a target UIKRigDefinition with chain mappings, stride warping, root height scaling, and IK goal blending. You can use it offline to duplicate animation libraries onto new characters, or directly at runtime inside an Animation Blueprint via the Retarget Pose From Mesh node.

**When to use:** Use UIKRetargeter to share one locomotion or combat animation set across tall, short, stylized, or non-humanoid characters at runtime or in batch editor pipelines.

## Key Properties

- `SourceIKRigAsset` (`TSoftObjectPtr<UIKRigDefinition>`): IK Rig describing the skeleton that owns the source animations.
- `TargetIKRigAsset` (`TSoftObjectPtr<UIKRigDefinition>`): IK Rig describing the destination character skeleton.

## Key Lifecycle Events

- `PostLoad()`: Synchronizes chain settings and default retarget pose references.

## Core Functions

### GetSourceIKRig

```cpp
const UIKRigDefinition* GetSourceIKRig() const
```

Returns the loaded source UIKRigDefinition asset driving the retargeter.

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Returns nullptr if the soft asset reference has not been assigned or loaded yet.

```cpp
if (RetargetAsset && RetargetAsset->GetSourceIKRig() && RetargetAsset->GetTargetIKRig())
{
    UE_LOG(LogTemp, Log, TEXT("Retargeter ready: %s -> %s"),
        *RetargetAsset->GetSourceIKRig()->GetName(),
        *RetargetAsset->GetTargetIKRig()->GetName());
}
```

### GetTargetIKRig

```cpp
const UIKRigDefinition* GetTargetIKRig() const
```

Returns the loaded target UIKRigDefinition asset receiving the retargeted pose.

**Blueprint node:** N/A (C++ inspection)

**Gotcha:** Ensure the target SkeletalMeshComponent uses a compatible skeleton with this target IK Rig.

```cpp
if (const UIKRigDefinition* TargetRig = RetargetAsset->GetTargetIKRig())
{
    UE_LOG(LogTemp, Log, TEXT("Target Rig: %s"), *TargetRig->GetName());
}
```

### GetGlobalSettingsFromRetargetAsset

```cpp
static FRetargetGlobalSettings GetGlobalSettingsFromRetargetAsset(const UIKRetargeter* RetargetAsset, const FName OptionalProfileName, FRetargetGlobalSettings& OutSettings)
```

Reads global retargeting flags (enable root, FK, IK, and stride warping) from a retargeter asset or named profile.

- `RetargetAsset`: The UIKRetargeter asset to query.
- `OptionalProfileName`: Named profile override, or NAME_None for default settings.
- `OutSettings`: Populated global settings struct.

**Blueprint node:** Get Global Settings from Retarget Asset

**Gotcha:** Use profiles when switching between gameplay contexts (e.g., disabling stride warping during seated cinematics).

```cpp
FRetargetGlobalSettings GlobalSettings;
UIKRetargeter::GetGlobalSettingsFromRetargetAsset(RetargetAsset, NAME_None, GlobalSettings);
GlobalSettings.bEnableIK = true;
```

### SetGlobalSettingsInRetargetProfile

```cpp
static void SetGlobalSettingsInRetargetProfile(FRetargetProfile& RetargetProfile, const FRetargetGlobalSettings& GlobalSettings)
```

Overrides global retargeting options inside a runtime FRetargetProfile passed to an AnimGraph Retarget node.

- `RetargetProfile`: Mutable runtime profile struct bound to the AnimGraph node.
- `GlobalSettings`: Updated global flags to apply.

**Blueprint node:** Set Global Settings in Retarget Profile

**Gotcha:** Mutate a per-character FRetargetProfile rather than modifying the shared UIKRetargeter asset at runtime.

```cpp
FRetargetGlobalSettings Settings;
Settings.bEnableRoot = true;
Settings.bEnableFK = true;
Settings.bEnableIK = !bIsRagdollBlending;
UIKRetargeter::SetGlobalSettingsInRetargetProfile(RuntimeRetargetProfile, Settings);
```
