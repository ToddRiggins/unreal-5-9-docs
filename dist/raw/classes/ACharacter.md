# ACharacter — Unreal Engine 5.9 Class Reference

> A specialized Pawn with a capsule collider, skeletal mesh, and networked walking/jumping movement.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/Character.h"`
- **Category:** Actors & Pawns
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACharacter/

## Overview

ACharacter is Unreal's ready-to-use humanoid (or bipedal/creature) pawn. It comes pre-wired with three core components: a UCapsuleComponent as its root collider, a USkeletalMeshComponent for animations, and a UCharacterMovementComponent that handles walking, slopes, steps, jumping, crouching, swimming, flying, and full client-predicted multiplayer replication.

**When to use:** Use ACharacter for any player or NPC that walks on floors, climbs stairs, jumps, or plays skeletal animations. Use APawn instead for vehicles, spaceships, or physics-driven spheres where a vertical capsule collider would get in the way.

## Key Properties

- `CapsuleComponent` (`TObjectPtr<UCapsuleComponent>`): Root collision capsule (access via GetCapsuleComponent()).
- `Mesh` (`TObjectPtr<USkeletalMeshComponent>`): Character skeletal mesh attached to the capsule (access via GetMesh()).
- `CharacterMovement` (`TObjectPtr<UCharacterMovementComponent>`): Drives walking, jumping, gravity, and networked movement (access via GetCharacterMovement()).
- `JumpMaxCount` (`int32`): Number of jumps allowed before landing (set to 2 for double-jump).

## Key Lifecycle Events

- `Landed(const FHitResult& Hit)`: Called automatically when the character touches the ground after falling. Great for landing VFX, sounds, or fall damage.
- `OnMovementModeChanged(EMovementMode PrevMode, uint8 PrevCustomMode)`: Fires whenever movement switches between Walking, Falling, Swimming, Flying, or Custom.

## Core Functions

### Jump / StopJumping

```cpp
virtual void Jump()
```

Triggers a jump on the next movement update; call StopJumping() on button release for variable jump height when JumpMaxHoldTime > 0.

**Blueprint node:** Jump / Stop Jumping

```cpp
EnhancedInput->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
EnhancedInput->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
```

### LaunchCharacter

```cpp
virtual void LaunchCharacter(FVector LaunchVelocity, bool bXYOverride, bool bZOverride)
```

Applies an immediate launch velocity — ideal for jump pads, knockback, or dashes.

- `LaunchVelocity`: World-space velocity vector in cm/s.
- `bXYOverride`: If true, replaces horizontal velocity instead of adding to it.
- `bZOverride`: If true, replaces vertical velocity (great for consistent jump-pad height).

**Blueprint node:** Launch Character

```cpp
void ABouncePad::OnPadOverlap(AActor* OtherActor)
{
    if (ACharacter* Char = Cast<ACharacter>(OtherActor))
    {
        Char->LaunchCharacter(FVector(0.f, 0.f, 1200.f), /*bXYOverride=*/false, /*bZOverride=*/true);
    }
}
```

### Crouch / UnCrouch

```cpp
virtual void Crouch(bool bClientSimulation = false)
```

Shrinks the character's collision capsule to CrouchedHalfHeight and slows movement to MaxWalkSpeedCrouched.

- `bClientSimulation`: Leave false in gameplay code; used internally for multiplayer replication.

**Blueprint node:** Crouch / Un Crouch

**Gotcha:** You must enable GetCharacterMovement()->NavAgentProps.bCanCrouch = true; in your constructor or Crouch() will be ignored.

```cpp
void AHeroCharacter::ToggleCrouch()
{
    if (bIsCrouched) UnCrouch();
    else Crouch();
}
```

### PlayAnimMontage

```cpp
virtual float PlayAnimMontage(UAnimMontage* AnimMontage, float InPlayRate = 1.f, FName StartSectionName = NAME_None)
```

Plays an animation montage on the character's skeletal mesh and returns its duration in seconds.

- `AnimMontage`: The UAnimMontage asset to play (e.g. sword swing, reload, roll).
- `InPlayRate`: Playback speed multiplier (1.0 = normal).
- `StartSectionName`: Optional montage section name to jump straight to.

**Blueprint node:** Play Anim Montage

```cpp
if (AttackMontage)
{
    const float Duration = PlayAnimMontage(AttackMontage, 1.15f, TEXT("Combo1"));
}
```

### GetCharacterMovement / GetMesh / GetCapsuleComponent

```cpp
UCharacterMovementComponent* GetCharacterMovement() const
```

Fast inline getters for the character's built-in movement, skeletal mesh, and capsule components.

**Blueprint node:** Get Character Movement / Get Mesh / Get Capsule Component

```cpp
void AHeroCharacter::SetSprinting(bool bSprinting)
{
    GetCharacterMovement()->MaxWalkSpeed = bSprinting ? 750.f : 450.f;
}
```
