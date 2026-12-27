# UCameraShakeBase — Unreal Engine 5.9 Class Reference

> Base class for procedural camera shakes (Perlin noise, sine waves, weapon recoil kicks, footsteps, and radial explosion tremors).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Camera/CameraShakeBase.h"`
- **Category:** Sequencer, Camera & Post-Process
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCameraShakeBase/

## Overview

UCameraShakeBase drives modular camera shake patterns (Wave Oscillator, Perlin Noise, Composite, or Sequence shakes) via APlayerCameraManager::StartCameraShake() or UGameplayStatics::PlayWorldCameraShake(). You design the shake pattern in a Blueprint subclass and trigger it with a single C++ line.

**When to use:** Use UCameraShakeBase for gunfire recoil, melee hit-stop impacts, heavy landings, vehicle rumble, earthquakes, and nearby explosions.

## Key Properties

- `bSingleInstance` (`bool`): If true, only one instance of this shake class runs at a time (restarting or blending instead of stacking).
- `ShakeScale` (`float`): Runtime intensity multiplier (0.0 to 1.0+ — great for wiring to a user Accessibility Camera Shake slider).

## Key Lifecycle Events

- `StartShake() / UpdateShake() / StopShake()`: Managed automatically by APlayerCameraManager's CameraModifier_CameraShake.

## Core Functions

### StartShake

```cpp
void StartShake(APlayerCameraManager* Camera, float Scale, ECameraShakePlaySpace PlaySpace, FRotator UserPlaySpaceRot = FRotator::ZeroRotator)
```

Initializes the shake with a scale and coordinate space (normally invoked for you by APlayerCameraManager::StartCameraShake).

- `Camera`: Owning player's APlayerCameraManager.
- `Scale`: Intensity multiplier (1.0 = normal).
- `PlaySpace`: CameraLocal, World, or UserDefined.
- `UserPlaySpaceRot`: Custom rotation when PlaySpace is UserDefined.

**Blueprint node:** Start Camera Shake

**Gotcha:** In gameplay code, call PC->ClientStartCameraShake(MyShakeClass, Scale) or UGameplayStatics::PlayWorldCameraShake() rather than instantiating UCameraShakeBase manually.

```cpp
if (APlayerController* PC = Cast<APlayerController>(GetController()))
{
    PC->ClientStartCameraShake(RecoilShakeClass, /*Scale=*/1.0f);
}
```

### StopShake

```cpp
void StopShake(bool bImmediately = true)
```

Stops an active looping camera shake either immediately or gracefully via its Blend-Out time.

- `bImmediately`: False to let the shake smoothly blend out; true to snap off instantly.

**Blueprint node:** Stop Camera Shake

**Gotcha:** For looping shakes (like sprinting or engine rumble), pass bImmediately = false so the camera doesn't pop.

```cpp
if (APlayerController* PC = GetWorld()->GetFirstPlayerController())
{
    PC->PlayerCameraManager->StopAllInstancesOfCameraShake(EarthquakeShakeClass, /*bImmediately=*/false);
}
```

### SetRootShakePattern

```cpp
void SetRootShakePattern(UCameraShakePattern* InPattern)
```

Assigns the modular UCameraShakePattern (such as UPerlinNoiseCameraShakePattern or UWaveOscillatorCameraShakePattern) that generates offsets.

- `InPattern`: Pattern subobject driving pitch/yaw/roll/location/FOV offsets.

**Blueprint node:** Root Shake Pattern

**Gotcha:** In UE 5.9, legacy UMatineeCameraShake is deprecated — always subclass UCameraShakeBase with a RootShakePattern.

```cpp
UGameplayStatics::PlayWorldCameraShake(
    this,
    ExplosionShakeClass,
    GetActorLocation(),
    /*InnerRadius=*/400.f,
    /*OuterRadius=*/2200.f,
    /*Falloff=*/1.5f
);
```

### IsFinished

```cpp
bool IsFinished() const
```

Returns true once the shake pattern has completed its duration and blend-out.

**Blueprint node:** Is Finished

**Gotcha:** APlayerCameraManager automatically cleans up finished shake instances each tick.

```cpp
const float FinalScale = BaseScale * UserSettings->GetCameraShakeIntensity();
if (FinalScale > KINDA_SMALL_NUMBER)
{
    PC->ClientStartCameraShake(ImpactShakeClass, FinalScale);
}
```
