# AActor — Unreal Engine 5.9 Class Reference

> Base class for anything that can be placed in or spawned into a level.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/Actor.h"`
- **Category:** Actors & Pawns
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/

## Overview

AActor is the fundamental world object in Unreal Engine — similar to a GameObject in Unity or a Node3D in Godot, except an Actor owns a collection of Components (meshes, colliders, lights, audio, custom logic). Actors participate in the level lifecycle (BeginPlay, Tick, EndPlay), network replication, damage events, and level streaming.

**When to use:** Use AActor for props, pickups, doors, triggers, projectiles, and interactive level objects. If a player or AI needs to possess and drive it, subclass APawn or ACharacter instead. If it does not exist in the 3D world at all (like a save file or config asset), use UObject or UDataAsset.

## Key Properties

- `RootComponent` (`TObjectPtr<USceneComponent>`): The top-level scene component that defines this actor's world location, rotation, and scale.
- `PrimaryActorTick` (`FActorTickFunction`): Controls whether Tick() runs every frame (set bCanEverTick = true in the constructor only when needed).
- `Tags` (`TArray<FName>`): Simple actor-level tags for quick checks like ActorHasTag(TEXT("Enemy")).
- `bReplicates` (`uint8`): When true, the server replicates this actor to connected clients in multiplayer games.

## Key Lifecycle Events

- `BeginPlay()`: Runs once when play starts or right after the actor is spawned. Put runtime setup, delegate bindings, and timers here.
- `Tick(float DeltaSeconds)`: Runs every frame if PrimaryActorTick.bCanEverTick is true. Disable ticking on static props to save CPU.
- `EndPlay(const EEndPlayReason::Type Reason)`: Runs when the actor is destroyed, unloaded, or the level ends. Clear handles or external listeners here.

## Core Functions

### GetActorLocation / SetActorLocation

```cpp
bool SetActorLocation(const FVector& NewLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Reads or moves the actor's RootComponent to a world-space position (in centimeters), optionally sweeping to stop at blocking collisions.

- `NewLocation`: Target world-space position in centimeters.
- `bSweep`: When true, stops at the first blocking collider instead of passing through walls.
- `OutSweepHitResult`: Optional FHitResult filled with hit details when bSweep is blocked.
- `Teleport`: Pass ETeleportType::TeleportPhysics to avoid physics velocity spikes.

**Blueprint node:** Get Actor Location / Set Actor Location

**Gotcha:** If RootComponent is null, SetActorLocation returns false and does nothing.

```cpp
FHitResult Hit;
const FVector DashTarget = GetActorLocation() + GetActorForwardVector() * 400.f;
if (!SetActorLocation(DashTarget, /*bSweep=*/true, &Hit))
{
    UE_LOG(LogTemp, Log, TEXT("Dash blocked by %s"), *GetNameSafe(Hit.GetActor()));
}
```

### AddActorWorldOffset / AddActorLocalOffset

```cpp
void AddActorWorldOffset(FVector DeltaLocation, bool bSweep = false, FHitResult* OutSweepHitResult = nullptr, ETeleportType Teleport = ETeleportType::None)
```

Moves the actor incrementally relative to world axes (WorldOffset) or its own facing direction (LocalOffset).

- `DeltaLocation`: Offset vector to add (usually scaled by DeltaSeconds in Tick).
- `bSweep`: Enable collision sweep along the movement delta.
- `OutSweepHitResult`: Optional hit result if blocked.

**Blueprint node:** Add Actor World Offset / Add Actor Local Offset

```cpp
void APickupActor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    const float BobDelta = FMath::Sin(GetWorld()->GetTimeSeconds() * 3.f) * 20.f * DeltaSeconds;
    AddActorWorldOffset(FVector(0.f, 0.f, BobDelta));
}
```

### FindComponentByClass<T>

```cpp
template<class T> T* FindComponentByClass() const
```

Searches the actor's components and returns the first one matching type T (or nullptr if none exists).

- `T`: Component class to look for, such as UStaticMeshComponent or UHealthComponent.

**Blueprint node:** Get Component by Class

**Gotcha:** Always null-check the returned pointer, and avoid calling this inside Tick — cache it in BeginPlay instead.

```cpp
if (UHealthComponent* Health = HitActor->FindComponentByClass<UHealthComponent>())
{
    Health->ApplyDamage(25.f);
}
```

### AttachToComponent

```cpp
bool AttachToComponent(USceneComponent* Parent, const FAttachmentTransformRules& AttachmentRules, FName SocketName = NAME_None)
```

Attaches this actor's root component to another component (or a named skeletal mesh socket) so it moves with the parent.

- `Parent`: Target USceneComponent (e.g. a character's USkeletalMeshComponent).
- `AttachmentRules`: Usually FAttachmentTransformRules::SnapToTargetNotIncludingScale for weapons/items.
- `SocketName`: Optional socket or bone name on the parent mesh.

**Blueprint node:** Attach Actor To Component

```cpp
WeaponActor->AttachToComponent(
    Character->GetMesh(),
    FAttachmentTransformRules::SnapToTargetNotIncludingScale,
    TEXT("hand_r_weapon")
);
```

### Destroy / SetLifeSpan

```cpp
bool Destroy(bool bNetForce = false, bool bShouldModifyLevel = false)
```

Removes the actor from the world immediately (Destroy) or schedules automatic destruction after a number of seconds (SetLifeSpan).

- `bNetForce`: Force destruction even if normally blocked on non-authority clients (rarely needed).
- `InLifespan`: For SetLifeSpan(float): seconds until automatic Destroy() (0 cancels the timer).

**Blueprint node:** Destroy Actor / Set Life Span

**Gotcha:** In multiplayer, call Destroy() on the server (HasAuthority()) so destruction replicates cleanly to all clients.

```cpp
void AShellCasing::BeginPlay()
{
    Super::BeginPlay();
    SetLifeSpan(5.0f); // Calls Destroy() automatically after 5 seconds
}
```

### HasAuthority

```cpp
bool HasAuthority() const
```

Returns true on the server (or in single-player) and false on remote clients. Use this to guard authoritative gameplay changes.

**Blueprint node:** Switch Has Authority

```cpp
void ACoinPickup::OnOverlap(AActor* OtherActor)
{
    if (!HasAuthority()) return;
    AwardCoins(OtherActor, 10);
    Destroy();
}
```
