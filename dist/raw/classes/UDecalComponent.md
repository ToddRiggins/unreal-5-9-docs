# UDecalComponent — Unreal Engine 5.9 Class Reference

> Projects a Deferred Decal material (bullet holes, scorch marks, puddles, graffiti, AoE indicators) onto any world geometry inside its box volume.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/DecalComponent.h"`
- **Category:** Splines, Decals & Dynamic Meshes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDecalComponent/

## Overview

UDecalComponent projects a Material whose Material Domain is set to Deferred Decal along its local -X axis onto static meshes, skeletal meshes, and landscapes within DecalSize. Supports automatic timed fade-out (SetFadeOut), sort ordering for layered decals, and dynamic material instances for animated AoE telegraph rings.

**When to use:** Use UDecalComponent for bullet impacts, blood/scorch splatters, tire tracks, ground AoE spell indicators, and environmental weathering.

## Key Properties

- `DecalMaterial` (`TObjectPtr<UMaterialInterface>`): Material with Material Domain = Deferred Decal.
- `DecalSize` (`FVector`): Half-extents of the projection box (X = projection depth, Y/Z = width/height).
- `SortOrder` (`int32`): Higher SortOrder decals draw on top of lower ones when overlapping.
- `FadeScreenSize` (`float`): Screen-space size threshold below which the decal culls out for performance.

## Key Lifecycle Events

- `SetFadeOut(StartDelay, Duration, bDestroyOwner)`: Starts a smooth alpha fade-out and optionally destroys the owning actor when done.

## Core Functions

### CreateDynamicMaterialInstance

```cpp
UMaterialInstanceDynamic* CreateDynamicMaterialInstance()
```

Creates and assigns a runtime UMaterialInstanceDynamic from DecalMaterial so you can animate scalar/vector parameters.

**Blueprint node:** Create Dynamic Material Instance

**Gotcha:** Cache the returned UMaterialInstanceDynamic* once at spawn; calling this every tick leaks material instances.

```cpp
UMaterialInstanceDynamic* AoEDMI = AoEDecal->CreateDynamicMaterialInstance();
if (AoEDMI)
{
    AoEDMI->SetScalarParameterValue(TEXT("ChargeProgress"), ChargeAlpha);
    AoEDMI->SetVectorParameterValue(TEXT("RingColor"), FLinearColor::Red);
}
```

### SetFadeOut

```cpp
void SetFadeOut(float StartDelay, float Duration, bool bDestroyOwnerAfterFade = true)
```

Fades the decal out smoothly over Duration seconds after StartDelay, optionally destroying its owning actor.

- `StartDelay`: Seconds to remain fully visible before fading.
- `Duration`: Fade-out duration in seconds.
- `bDestroyOwnerAfterFade`: If true, destroys the owning actor once fade completes (set false if attached to a character!).

**Blueprint node:** Set Fade Out

**Gotcha:** NEVER leave bDestroyOwnerAfterFade = true when a decal is attached to a player or enemy character — it will destroy the character when the decal fades!

```cpp
UDecalComponent* Decal = UGameplayStatics::SpawnDecalAttached(
    ScorchMaterial, FVector(12.f, 24.f, 24.f), Hit.GetComponent(), Hit.BoneName,
    Hit.ImpactPoint, Hit.ImpactNormal.Rotation(), EAttachLocation::KeepWorldPosition, 12.f);
if (Decal)
{
    Decal->SetFadeOut(10.f, 2.f, false);
}
```

### SetDecalMaterial

```cpp
void SetDecalMaterial(UMaterialInterface* NewDecalMaterial)
```

Swaps the projected Deferred Decal material at runtime.

- `NewDecalMaterial`: A material whose Material Domain is set to Deferred Decal.

**Blueprint node:** Set Decal Material

**Gotcha:** Assigning a Surface-domain material to a DecalComponent renders nothing and logs a warning.

```cpp
ZoneDecal->SetDecalMaterial(bOwnedByTeamA ? TeamADecalMat : TeamBDecalMat);
```

### SetSortOrder

```cpp
void SetSortOrder(int32 Value)
```

Sets the draw priority when multiple decals overlap on the same surface.

- `Value`: Integer priority; higher values render on top.

**Blueprint node:** Set Sort Order

**Gotcha:** Keep SortOrder values in a small intentional range (0–10) to avoid sorting surprises across levels.

```cpp
SelectionRingDecal->SetSortOrder(5);
```
