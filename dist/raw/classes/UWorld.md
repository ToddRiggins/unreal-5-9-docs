# UWorld — Unreal Engine 5.9 Class Reference

> The live level container — spawns Actors, runs line traces/sweeps, owns the TimerManager, and tracks world time.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/World.h"`
- **Category:** Framework & World
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWorld/

## Overview

UWorld represents the active playable map (or editor viewport world). Whenever you spawn an Actor, fire a raycast/line trace, schedule a timer, or fetch the GameMode/GameState/TimeSeconds, you go through GetWorld().

**When to use:** Call GetWorld() from any Actor or Component (always null-check it!) to spawn actors, run physics queries, get timers, or query the current match framework.

## Core Functions

### SpawnActor<T>

```cpp
template<class T> T* SpawnActor(UClass* Class, const FVector& Location, const FRotator& Rotation, const FActorSpawnParameters& SpawnParameters = FActorSpawnParameters())
```

Instantiates a new Actor of type T in the live level and runs its BeginPlay.

- `Class`: TSubclassOf<T> (e.g. a Blueprint subclass configured in the editor).
- `Location, Rotation`: Initial world-space position and orientation.
- `SpawnParameters`: Optional Owner, Instigator, and SpawnCollisionHandlingOverride.

**Blueprint node:** Spawn Actor from Class

```cpp
FActorSpawnParameters Params;
Params.Owner = this;
Params.Instigator = GetInstigator();
Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;

ARocket* Rocket = GetWorld()->SpawnActor<ARocket>(RocketClass, MuzzleLoc, MuzzleRot, Params);
```

### LineTraceSingleByChannel

```cpp
bool LineTraceSingleByChannel(FHitResult& OutHit, const FVector& Start, const FVector& End, ECollisionChannel TraceChannel, const FCollisionQueryParams& Params = FCollisionQueryParams::DefaultQueryParam) const
```

Casts an infinitely thin ray from Start to End and returns true if it hits a blocking object on TraceChannel.

- `OutHit`: Filled with impact point, normal, actor, component, and bone name.
- `Start, End`: World-space ray start and end positions.
- `TraceChannel`: Collision channel like ECC_Visibility or ECC_Camera.
- `Params`: Use Params.AddIgnoredActor(this) so you do not hit yourself!

**Blueprint node:** Line Trace By Channel

```cpp
FHitResult Hit;
FCollisionQueryParams Params;
Params.AddIgnoredActor(this);
const FVector Start = Camera->GetComponentLocation();
const FVector End = Start + Camera->GetForwardVector() * 300.f;

if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))
{
    TryInteractWith(Hit.GetActor());
}
```

### SweepSingleByChannel

```cpp
bool SweepSingleByChannel(FHitResult& OutHit, const FVector& Start, const FVector& End, const FQuat& Rot, ECollisionChannel TraceChannel, const FCollisionShape& CollisionShape, const FCollisionQueryParams& Params = FCollisionQueryParams::DefaultQueryParam) const
```

Sweeps a 3D shape (FCollisionShape::MakeSphere, MakeBox, or MakeCapsule) along a path — much more forgiving than a thin line trace for melee swings or interaction cones.

- `CollisionShape`: e.g. FCollisionShape::MakeSphere(35.f).

**Blueprint node:** Sphere Trace By Channel / Box Trace By Channel

```cpp
FHitResult Hit;
FCollisionQueryParams Params;
Params.AddIgnoredActor(this);
const bool bHit = GetWorld()->SweepSingleByChannel(
    Hit, Start, End, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(40.f), Params
);
```

### GetTimerManager

```cpp
FTimerManager& GetTimerManager() const
```

Returns the world's FTimerManager for scheduling delayed or repeating callbacks.

**Blueprint node:** Set Timer by Function Name / Event

```cpp
GetWorld()->GetTimerManager().SetTimer(ReloadTimer, this, &AWeapon::FinishReload, 1.8f, false);
```

### GetTimeSeconds / GetDeltaSeconds

```cpp
double GetTimeSeconds() const
```

Returns elapsed gameplay time in seconds (pauses when the game is paused) or the current frame's delta time.

**Blueprint node:** Get Game Time in Seconds / Get World Delta Seconds

```cpp
const double Now = GetWorld()->GetTimeSeconds();
if (Now - LastFireTime >= 0.25)
{
    LastFireTime = Now;
    FireShot();
}
```
