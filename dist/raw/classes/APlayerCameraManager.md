# APlayerCameraManager — Unreal Engine 5.9 Class Reference

> Per-player camera director owned by APlayerController that computes final view POV, blends between cameras, runs camera shakes, and fades the screen.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Camera/PlayerCameraManager.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerCameraManager/

## Overview

Every local APlayerController automatically spawns an APlayerCameraManager (accessible via PC->PlayerCameraManager). It is the single source of truth for the player's final eye position, rotation, and FOV — and the cleanest place to trigger screen fades, camera shakes, pitch limits, and smooth camera blends.

**When to use:** Use APlayerCameraManager for screen fades (fade to black on respawn/teleport), camera shakes (explosions, weapon recoil), reading exact camera world location/rotation for aiming traces, and clamping look pitch (ViewPitchMin / ViewPitchMax).

## Key Properties

- `ViewPitchMin / ViewPitchMax` (`float`): Vertical look angle clamps in degrees (defaults -89.9° to +89.9°).
- `DefaultFOV` (`float`): Default horizontal Field of View in degrees (typically 90°).

## Key Lifecycle Events

- `UpdateViewTarget(FTViewTarget& OutVT, float DeltaTime)`: Computes the final camera POV every frame.

## Core Functions

### StartCameraFade

```cpp
virtual void StartCameraFade(float FromAlpha, float ToAlpha, float Duration, FLinearColor Color, bool bShouldFadeAudio = false, bool bHoldWhenFinished = false)
```

Smoothly fades the player's screen to or from a solid color (typically black) over Duration seconds, optionally fading audio too.

- `FromAlpha / ToAlpha`: Start and end opacity (0.0 = clear, 1.0 = fully opaque).
- `Duration`: Fade length in seconds.
- `Color`: Fade color (usually FLinearColor::Black).
- `bShouldFadeAudio`: Also fades game audio volume when true.
- `bHoldWhenFinished`: Keeps the screen black at the end instead of snapping back to clear.

**Blueprint node:** Start Camera Fade

**Gotcha:** Set bHoldWhenFinished = true when fading to black before a teleport or level load, then call StartCameraFade(1.f, 0.f, ...) to fade back in.

```cpp
if (APlayerController* PC = GetController<APlayerController>())
{
    if (PC->PlayerCameraManager)
    {
        PC->PlayerCameraManager->StartCameraFade(0.f, 1.f, 0.6f, FLinearColor::Black, true, /*bHoldWhenFinished=*/true);
    }
}
```

### StartCameraShake

```cpp
virtual UCameraShakeBase* StartCameraShake(TSubclassOf<UCameraShakeBase> ShakeClass, float Scale = 1.f, ECameraShakePlaySpace PlaySpace = ECameraShakePlaySpace::CameraLocal, FRotator UserPlaySpaceRot = FRotator::ZeroRotator)
```

Plays a UCameraShakeBase asset (Perlin noise, wave oscillator, or sequence shake) scaled by intensity.

- `ShakeClass`: Blueprint subclass of UCameraShakeBase.
- `Scale`: Intensity multiplier (e.g. scaled by distance from an explosion).
- `PlaySpace`: CameraLocal (default), World, or UserDefined.

**Blueprint node:** Start Camera Shake

**Gotcha:** Check PC->IsLocalController() and PlayerCameraManager != nullptr — dedicated servers have no local camera manager.

```cpp
if (APlayerController* PC = GetController<APlayerController>())
{
    if (PC->PlayerCameraManager && FireShakeClass)
    {
        PC->PlayerCameraManager->StartCameraShake(FireShakeClass, /*Scale=*/1.0f);
    }
}
```

### GetCameraLocation / GetCameraRotation

```cpp
virtual FVector GetCameraLocation() const
```

Returns the exact final rendered camera world position and rotation (including spring-arm collision, shakes, and blends).

**Blueprint node:** Get Camera Location / Get Camera Rotation

**Gotcha:** Use GetCameraLocation() + GetCameraRotation().Vector() as the start/direction for first- and third-person aiming line traces.

```cpp
const FVector Start = PC->PlayerCameraManager->GetCameraLocation();
const FVector End = Start + PC->PlayerCameraManager->GetCameraRotation().Vector() * 10000.f;
FHitResult Hit;
GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility);
```

### SetFOV / UnlockFOV

```cpp
virtual void SetFOV(float NewFOV)
```

Locks the camera Field of View to a specific angle (for example, zooming in for ADS or sniper scopes) until UnlockFOV() restores the default.

- `NewFOV`: Horizontal Field of View in degrees (e.g. 55.f for ADS zoom).

**Blueprint node:** Set FOV / Unlock FOV

**Gotcha:** For smooth ADS zoom transitions, interpolate a float toward your target FOV each frame or adjust your UCameraComponent::FieldOfView.

```cpp
PC->PlayerCameraManager->SetFOV(bAiming ? 60.f : 90.f);
```
