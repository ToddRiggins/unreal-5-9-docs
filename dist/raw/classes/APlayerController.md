# APlayerController — Unreal Engine 5.9 Class Reference

> The human player's persistent "brain" — owns input mode, mouse cursor, HUD, camera manager, and Pawn possession.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/PlayerController.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerController/

## Overview

APlayerController represents the human sitting at the keyboard or gamepad. Even if the player's Character dies, respawns, or jumps into a vehicle, their APlayerController stays alive — making it the right home for UI input modes, camera transitions, Enhanced Input mapping contexts, and server RPCs.

**When to use:** Put player-persistent logic (pause menus, cursor toggle, camera blends, possession switching, input context swapping) in APlayerController. Put body-specific logic (jumping, weapon firing, stamina) on the possessed APawn / ACharacter.

## Key Properties

- `bShowMouseCursor` (`uint8`): Shows or hides the OS mouse cursor (enable for menus, inventory, or RTS/top-down games).
- `PlayerCameraManager` (`TObjectPtr<APlayerCameraManager>`): Manages camera fades, shakes, and smooth ViewTarget blends.

## Key Lifecycle Events

- `OnPossess(APawn* InPawn)`: Server-side hook called when this controller takes control of a Pawn.
- `AcknowledgePossession(APawn* P)`: Client-side hook called once the local client confirms it now owns the Pawn.

## Core Functions

### SetInputMode

```cpp
virtual void SetInputMode(const FInputModeDataBase& InData)
```

Switches between Game-only (locked mouse for FPS/3PS), UI-only (full-screen menus), and GameAndUI (cursor visible while camera/hotkeys still work).

- `InData`: FInputModeGameOnly(), FInputModeUIOnly(), or FInputModeGameAndUI().

**Blueprint node:** Set Input Mode Game Only / UI Only / Game And UI

```cpp
void AMyPlayerController::OpenPauseMenu(UUserWidget* PauseWidget)
{
    FInputModeUIOnly Mode;
    Mode.SetWidgetToFocus(PauseWidget->TakeWidget());
    SetInputMode(Mode);
    SetShowMouseCursor(true);
    SetPause(true);
}
```

### SetViewTargetWithBlend

```cpp
virtual void SetViewTargetWithBlend(AActor* NewViewTarget, float BlendTime = 0.f, EViewTargetBlendFunction BlendFunc = VTBlend_Linear, float BlendExp = 0.f, bool bLockOutgoing = false)
```

Smoothly blends the player's camera from their current Pawn to any other Actor with a UCameraComponent (cutscenes, security cams, shopkeepers).

- `NewViewTarget`: Actor to view through (pass GetPawn() to return to gameplay).
- `BlendTime`: Transition duration in seconds.
- `BlendFunc`: Interpolation curve such as VTBlend_Cubic.

**Blueprint node:** Set View Target with Blend

```cpp
PC->SetViewTargetWithBlend(DialogueCameraActor, 0.75f, VTBlend_Cubic);
```

### GetHitResultUnderCursor

```cpp
bool GetHitResultUnderCursor(ECollisionChannel TraceChannel, bool bTraceComplex, FHitResult& HitResult) const
```

Casts a ray from the mouse cursor into the 3D world — the backbone of RTS, MOBA, ARPG, and point-and-click games.

- `TraceChannel`: Collision channel to test (usually ECC_Visibility).
- `bTraceComplex`: False for fast simple collision; true for per-triangle precision.
- `HitResult`: Output FHitResult under the mouse pointer.

**Blueprint node:** Get Hit Result Under Cursor by Channel

```cpp
FHitResult Hit;
if (GetHitResultUnderCursor(ECC_Visibility, false, Hit))
{
    CommandUnitMoveTo(Hit.ImpactPoint);
}
```

### Possess / UnPossess

```cpp
virtual void Possess(APawn* InPawn)
```

Takes control of a new Pawn (server-authoritative in multiplayer) — e.g. entering a vehicle or switching party members.

- `InPawn`: The APawn to possess.

**Blueprint node:** Possess / Un Possess

```cpp
if (HasAuthority() && SpaceshipPawn)
{
    Possess(SpaceshipPawn);
}
```

### DeprojectMousePositionToWorld

```cpp
bool DeprojectMousePositionToWorld(FVector& WorldLocation, FVector& WorldDirection) const
```

Converts the 2D screen mouse coordinates into a 3D world-space origin and ray direction.

- `WorldLocation`: Output ray origin on the near plane.
- `WorldDirection`: Output unit ray direction into the scene.

**Blueprint node:** Convert Mouse Location To World Space

```cpp
FVector RayOrigin, RayDir;
if (DeprojectMousePositionToWorld(RayOrigin, RayDir))
{
    // Intersect ray with the character's horizontal plane (Z = CharZ)
    const double T = (GetPawn()->GetActorLocation().Z - RayOrigin.Z) / RayDir.Z;
    const FVector AimPoint = RayOrigin + RayDir * T;
}
```
