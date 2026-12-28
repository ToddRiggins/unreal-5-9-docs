# UAimOffsetBlendSpace — Unreal Engine 5.9 Class Reference

> A blend space that stores additive aim poses so a character can aim up, down, left, and right.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AimOffsetBlendSpace.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAimOffsetBlendSpace/

## Overview

UAimOffsetBlendSpace is a UBlendSpace whose samples are additive aim poses rather than full-body locomotion clips. The Anim Graph Aim Offset node blends those poses from yaw and pitch and adds the result on top of the base pose. It only accepts compatible additive animation types, which IsValidAdditiveType checks.

**When to use:** Use an Aim Offset asset when aiming should follow camera yaw and pitch without replacing the locomotion pose. Use a normal UBlendSpace for locomotion blending.

## Core Functions

### IsValidAdditiveType

```cpp
virtual bool IsValidAdditiveType(EAdditiveAnimationType AdditiveType) const
```

Returns whether an additive animation type can be used by this aim offset.

- `AdditiveType (EAdditiveAnimationType)`: The additive type of a candidate sample.

**Blueprint node:** C++ only

**Gotcha:** Aim offsets reject animation types they do not support.

```cpp
#include "Animation/AimOffsetBlendSpace.h"

if (!AimOffset->IsValidAdditiveType(SampleAdditiveType))
{
    UE_LOG(LogAnimation, Warning, TEXT("Aim offset samples must use a supported additive type."));
}
```

### IsValidAdditive

```cpp
virtual bool IsValidAdditive()
```

Returns true when this asset is a valid additive animation.

**Blueprint node:** C++ only

**Gotcha:** A false result usually means the samples or base pose are not set up as additive.

```cpp
if (!AimOffset->IsValidAdditive())
{
    return;
}
```
