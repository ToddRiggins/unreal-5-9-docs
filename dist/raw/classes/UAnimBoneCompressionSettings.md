# UAnimBoneCompressionSettings — Unreal Engine 5.9 Class Reference

> Asset that lists the bone compression codecs tried when compressing animation bone tracks.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimBoneCompressionSettings.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimBoneCompressionSettings/

## Overview

UAnimBoneCompressionSettings controls how bone tracks are compressed. It holds an ordered list of codecs and an error threshold. Animation sequences reference these settings. UBlendSpace, UAnimSequence, and UPhysicsAsset were already documented, so this settings asset is one of the verified replacements in this category.

**When to use:** Use these settings when you need to change animation memory size versus quality for bone tracks. Curve compression is handled by UAnimCurveCompressionSettings.

## Key Properties

- `Codecs` (`TArray<TObjectPtr<UAnimBoneCompressionCodec>>`): Codecs to try, in order.
- `ErrorThreshold` (`float`): Maximum allowed compression error.
- `bForceBelowThreshold` (`bool`): Whether compression keeps trying until the error is below the threshold.

## Core Functions

### AreSettingsValid

```cpp
bool AreSettingsValid()
```

Returns whether the settings contain usable codecs.

**Blueprint node:** C++ only

**Gotcha:** Invalid settings cannot compress animation data correctly.

```cpp
#include "Animation/AnimBoneCompressionSettings.h"

if (!BoneSettings->AreSettingsValid())
{
    UE_LOG(LogAnimation, Warning, TEXT("Bone compression settings are not valid."));
}
```

### Compress

```cpp
bool Compress(const FCompressibleAnimData& AnimSeq, FCompressibleAnimDataResult& OutCompressedData) const
```

Compresses animation bone data with these settings.

- `AnimSeq (const FCompressibleAnimData&)`: Source animation data.
- `OutCompressedData (FCompressibleAnimDataResult&)`: Compressed result.

**Blueprint node:** C++ only (editor/cook)

**Gotcha:** Compression is an editor and cook operation, not a runtime gameplay call.

```cpp
FCompressibleAnimDataResult Result;
const bool bOk = BoneSettings->Compress(AnimData, Result);
```

### GetCodec

```cpp
UAnimBoneCompressionCodec* GetCodec(const FString& DDCHandle)
```

Finds the codec that matches a derived-data handle.

- `DDCHandle (const FString&)`: Codec handle stored in derived data.

**Blueprint node:** C++ only

**Gotcha:** Returns nullptr if no codec matches.

```cpp
UAnimBoneCompressionCodec* Codec = BoneSettings->GetCodec(DDCHandle);
```
