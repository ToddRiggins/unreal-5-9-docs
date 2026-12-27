# UReflectionCaptureComponent — Unreal Engine 5.9 Class Reference

> Scene component that captures localized environment cubemaps to provide crisp fallback reflections for metallic and glossy surfaces.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/ReflectionCaptureComponent.h"`
- **Category:** Materials, Mesh Bases & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UReflectionCaptureComponent/

## Overview

UReflectionCaptureComponent (and its Sphere and Box subclasses) bakes or captures a static cubemap of surrounding geometry and lighting. Even in Lumen-enabled UE 5.9 projects, reflection captures serve as fast fallback reflections for off-screen surfaces, translucent glass, and lower scalability tiers.

**When to use:** Use UReflectionCaptureComponent when placing localized glossy reflection probes, tuning reflection brightness, or refreshing captures after dynamic lighting swaps.

## Key Lifecycle Events

- `MarkDirtyForRecapture()`: Marks the capture cubemap stale so the renderer recaptures it.

## Core Functions

### MarkDirtyForRecapture

```cpp
void MarkDirtyForRecapture()
```

Flags this reflection capture as dirty so the engine recaptures its environment cubemap.

**Blueprint node:** C++ only

**Gotcha:** Recapturing reflection probes causes a brief GPU stall; only trigger it during loading screens or major lighting state switches, never during active combat.

```cpp
if (UReflectionCaptureComponent* Probe = RoomReflectionActor->GetCaptureComponent())
{
    Probe->MarkDirtyForRecapture();
}
```

### GetInfluenceBoundingRadius

```cpp
virtual float GetInfluenceBoundingRadius() const
```

Returns the world-space radius within which this reflection capture influences glossy materials.

**Blueprint node:** C++ only

**Gotcha:** Keep capture influence radii tight to individual rooms so indoor reflections do not bleed through walls onto outdoor surfaces.

```cpp
const float Radius = Probe->GetInfluenceBoundingRadius();
```

### SetCaptureIsDirty

```cpp
void SetCaptureIsDirty()
```

Marks the reflection capture's derived data dirty so the next capture build updates it.

**Blueprint node:** C++ only

**Gotcha:** Call UReflectionCaptureComponent::UpdateReflectionCaptureContents(GetWorld()) after marking multiple probes dirty to batch the recapture.

```cpp
Probe->SetCaptureIsDirty();
UReflectionCaptureComponent::UpdateReflectionCaptureContents(GetWorld());
```

### Brightness (property)

```cpp
float Brightness
```

Scalar multiplier adjusting the intensity of captured reflections (default 1.0).

**Blueprint node:** Brightness (property)

**Gotcha:** Keep Brightness at 1.0 for physically accurate PBR; tweak only for stylized art direction.

```cpp
if (Probe->Brightness > 2.0f)
{
    UE_LOG(LogTemp, Warning, TEXT("Reflection probe %s has high brightness: %.2f"), *Probe->GetName(), Probe->Brightness);
}
```
