# USpringArmComponent — Unreal Engine 5.9 Class Reference

> A collision-aware camera boom that keeps a third-person camera from clipping through walls and adds smooth lag.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/SpringArmComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpringArmComponent/

## Overview

USpringArmComponent acts like a selfie stick for your UCameraComponent. It places child components TargetArmLength cm behind its pivot, automatically pulls the camera inward when a wall gets in the way (bDoCollisionTest), and optionally adds silky position and rotation lag.

**When to use:** Use USpringArmComponent for third-person action/adventure, racing, and top-down cameras. Always attach your UCameraComponent to USpringArmComponent::SocketName.

## Key Properties

- `TargetArmLength` (`float`): Desired distance from pivot to camera in cm (e.g. 350.f).
- `bUsePawnControlRotation` (`uint8`): Rotates the boom with the PlayerController's ControlRotation (standard for 3rd-person orbit cameras).
- `bDoCollisionTest` (`uint8`): Runs a sphere sweep each frame to pull the camera in front of walls.
- `bEnableCameraLag` (`uint8`): Smoothly trails behind the character using CameraLagSpeed.
- `SocketOffset` (`FVector`): Over-the-shoulder offset (e.g. FVector(0, 60, 20) for right-shoulder aiming).

## Core Functions

### SetupAttachment(..., USpringArmComponent::SocketName)

```cpp
static const FName SocketName
```

Attach your UCameraComponent to USpringArmComponent::SocketName so it sits at the end of the boom.

**Blueprint node:** Camera attached as child of SpringArm in Components panel

```cpp
CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
CameraBoom->SetupAttachment(RootComponent);
CameraBoom->TargetArmLength = 350.f;
CameraBoom->bUsePawnControlRotation = true;
CameraBoom->bEnableCameraLag = true;
CameraBoom->CameraLagSpeed = 10.f;

FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
FollowCamera->bUsePawnControlRotation = false;
```

### IsCollisionFixApplied

```cpp
bool IsCollisionFixApplied() const
```

Returns true when the spring arm is currently pulled inward because a wall or ceiling is blocking the full arm length.

**Blueprint node:** Is Collision Fix Applied

```cpp
if (CameraBoom->IsCollisionFixApplied())
{
    const float Dist = FVector::Dist(CameraBoom->GetComponentLocation(), FollowCamera->GetComponentLocation());
    GetMesh()->SetVisibility(Dist > 60.f);
}
```

### GetTargetRotation

```cpp
FRotator GetTargetRotation() const
```

Returns the desired boom rotation before camera rotation lag is applied.

**Blueprint node:** Get Target Rotation

```cpp
const FRotator AimRot = CameraBoom->GetTargetRotation();
```

### GetUnfixedCameraPosition

```cpp
FVector GetUnfixedCameraPosition() const
```

Returns where the camera would be if wall collision had not pulled it inward.

**Blueprint node:** Get Unfixed Camera Position

```cpp
const double PullInCm = FVector::Dist(CameraBoom->GetUnfixedCameraPosition(), FollowCamera->GetComponentLocation());
```
