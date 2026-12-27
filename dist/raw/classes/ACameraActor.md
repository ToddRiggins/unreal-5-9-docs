# ACameraActor — Unreal Engine 5.9 Class Reference

> Placeable camera actor wrapping a UCameraComponent for fixed security cameras, menu backdrops, dialogue shots, and level view targets.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Camera/CameraActor.h"`
- **Category:** Cameras, Mover & Movement Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraActor/

## Overview

ACameraActor is the simplest standalone camera you can place in a level or spawn at runtime and pass to APlayerController::SetViewTargetWithBlend(). It owns a UCameraComponent with standard field-of-view, aspect ratio, and post-process settings without the physical lens overhead of ACineCameraActor.

**When to use:** Use ACameraActor for main-menu cameras, fixed surveillance feeds, shop inspection angles, or lightweight scripted camera cuts.

## Key Lifecycle Events

- `GetCameraComponent()`: Returns the inner UCameraComponent for adjusting FOV, projection mode, or post-process overrides.
- `SetViewTargetWithBlend(...)`: Blends a PlayerController smoothly onto this ACameraActor.

## Core Functions

### GetCameraComponent

```cpp
UCameraComponent* GetCameraComponent() const
```

Returns the UCameraComponent owned by this camera actor.

**Blueprint node:** Get Camera Component

**Gotcha:** Modify FOV and post-process settings on the returned UCameraComponent, not on the actor transform.

```cpp
if (UCameraComponent* CamComp = MenuCameraActor->GetCameraComponent())
{
    CamComp->SetFieldOfView(65.0f);
}
```

### GetAutoActivatePlayerIndex

```cpp
int32 GetAutoActivatePlayerIndex() const
```

Returns the player index that automatically uses this camera as its view target on BeginPlay, or INDEX_NONE if disabled.

**Blueprint node:** Get Auto Activate Player Index

**Gotcha:** Be careful leaving AutoActivateForPlayer set to Player 0 on test cameras in a level, as it overrides the player pawn's camera on spawn.

```cpp
if (MenuCameraActor->GetAutoActivatePlayerIndex() == 0)
{
    UE_LOG(LogTemp, Log, TEXT("Menu camera takes over Player 0 automatically"));
}
```

### SetViewTargetWithBlend (usage)

```cpp
void APlayerController::SetViewTargetWithBlend(AActor* NewViewTarget, float BlendTime = 0.f, EViewTargetBlendFunction BlendFunc = VTBlend_Linear, float BlendExp = 0.f, bool bLockOutgoing = false)
```

Smoothly transitions the local player's active view onto this ACameraActor.

- `NewViewTarget`: Target ACameraActor to view through.
- `BlendTime`: Transition duration in seconds.

**Blueprint node:** Set View Target with Blend

**Gotcha:** Pass VTBlend_Cubic for natural ease-in/ease-out camera transitions instead of robotic linear blends.

```cpp
if (APlayerController* PC = GetWorld()->GetFirstPlayerController())
{
    PC->SetViewTargetWithBlend(WorkbenchCamera, 0.65f, VTBlend_Cubic);
}
```

### SetActorLocationAndRotation

```cpp
bool SetActorLocationAndRotation(FVector NewLocation, FRotator NewRotation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Moves and aims the camera actor toward a world target.

- `NewLocation`: New world position for the camera.
- `NewRotation`: New world orientation for the camera.

**Blueprint node:** Set Actor Location and Rotation

**Gotcha:** Use UKismetMathLibrary::FindLookAtRotation() to compute clean aim rotations toward a character or prop.

```cpp
const FVector CamPos = NpcHeadPos + NpcForward * 180.f + FVector(0.f, 0.f, 15.f);
const FRotator LookRot = (NpcHeadPos - CamPos).Rotation();
DialogueCamera->SetActorLocationAndRotation(CamPos, LookRot);
```
