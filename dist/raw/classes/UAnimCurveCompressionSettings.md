# UAnimCurveCompressionSettings — Unreal Engine 5.9 Class Reference

> Asset that selects the codec used to compress animation curves, such as morph and material curves.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimCurveCompressionSettings.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAnimCurveCompressionSettings/

## Overview

UAnimCurveCompressionSettings controls compression of animation curves, separate from bone compression. It references one curve compression codec. Animation sequences point at these settings so curve data can be stored more compactly.

**When to use:** Use curve compression settings when animation curves take significant memory or when a project standardizes curve codecs. Use UAnimBoneCompressionSettings for bone tracks.

## Key Properties

- `Codec` (`TObjectPtr<UAnimCurveCompressionCodec>`): Curve compression codec used by these settings.

## Core Functions

### AreSettingsValid

```cpp
bool AreSettingsValid()
```

Returns whether a usable curve codec is assigned.

**Blueprint node:** C++ only

**Gotcha:** A missing codec makes the settings invalid.

```cpp
#include "Animation/AnimCurveCompressionSettings.h"

if (!CurveSettings->AreSettingsValid())
{
    return;
}
```

### Compress

```cpp
bool Compress(const FCompressibleAnimData& AnimSeq, FCompressedAnimSequence& OutCompressedData) const
```

Compresses the curves of an animation into the compressed sequence.

- `AnimSeq (const FCompressibleAnimData&)`: Source animation data.
- `OutCompressedData (FCompressedAnimSequence&)`: Destination compressed data.

**Blueprint node:** C++ only (editor/cook)

**Gotcha:** This is part of the compression pipeline, not a runtime playback API.

```cpp
FCompressedAnimSequence Compressed;
CurveSettings->Compress(AnimData, Compressed);
```
