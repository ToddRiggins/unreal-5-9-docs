# UGameplayStatics — Unreal Engine 5.9 Class Reference

> Unreal's Swiss-army-knife static helper library for sounds, damage, level loading, actors, save games, and time dilation.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/GameplayStatics.h"`
- **Category:** Utility Libraries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayStatics/

## Overview

UGameplayStatics is a collection of static functions usable from both Blueprints and C++. Whenever you think "how do I quickly play a sound at a location, load another map, apply radial explosion damage, find all actors of a class, or slow down time?", the answer is almost always in UGameplayStatics.

**When to use:** Call UGameplayStatics static helpers from anywhere you have a WorldContextObject (usually "this" inside an Actor or Component). Avoid calling GetAllActorsOfClass inside Tick — cache the result or use a Subsystem registry instead.

## Core Functions

### PlaySoundAtLocation / PlaySound2D

```cpp
static void PlaySoundAtLocation(const UObject* WorldContextObject, USoundBase* Sound, FVector Location, float VolumeMultiplier = 1.f, float PitchMultiplier = 1.f, float StartTime = 0.f, USoundAttenuation* AttenuationSettings = nullptr, USoundConcurrency* ConcurrencySettings = nullptr)
```

Plays a one-shot 3D spatialized sound (PlaySoundAtLocation) or non-spatial UI/music sound (PlaySound2D).

- `WorldContextObject`: Usually this.
- `Sound`: USoundWave, USoundCue, or UMetaSoundSource asset.
- `Location`: World-space position where the sound originates.

**Blueprint node:** Play Sound at Location / Play Sound 2D

```cpp
const float Pitch = FMath::FRandRange(0.92f, 1.08f);
UGameplayStatics::PlaySoundAtLocation(this, ImpactSound, Hit.ImpactPoint, 1.0f, Pitch);
```

### ApplyRadialDamage / ApplyDamage

```cpp
static bool ApplyRadialDamage(const UObject* WorldContextObject, float BaseDamage, const FVector& Origin, float DamageRadius, TSubclassOf<UDamageType> DamageTypeClass, const TArray<AActor*>& IgnoreActors, AActor* DamageCauser = nullptr, AController* InstigatedByController = nullptr, bool bDoFullDamage = false, ECollisionChannel DamagePreventionChannel = ECC_Visibility)
```

Deals area-of-effect explosion damage to all actors inside DamageRadius (checking line-of-sight against DamagePreventionChannel).

- `BaseDamage`: Damage amount at the center of the blast.
- `Origin`: Explosion center in world space.
- `DamageRadius`: Blast radius in centimeters.
- `IgnoreActors`: Actors immune to this explosion (e.g. the grenade itself).

**Blueprint node:** Apply Radial Damage / Apply Damage

```cpp
TArray<AActor*> Ignored = { this };
UGameplayStatics::ApplyRadialDamage(
    this, 120.f, GetActorLocation(), 450.f, nullptr, Ignored, this, GetInstigatorController(), false
);
```

### OpenLevel

```cpp
static void OpenLevel(const UObject* WorldContextObject, FName LevelName, bool bAbsolute = true, FString Options = FString())
```

Unloads the current level and travels to a new map (great for main menus and single-player transitions).

- `LevelName`: Map asset name (e.g. TEXT("L_Dungeon01")).
- `Options`: Optional URL query string like TEXT("?Difficulty=Hard").

**Blueprint node:** Open Level (by Name)

**Gotcha:** In multiplayer listen/dedicated servers, use UWorld::ServerTravel() instead of OpenLevel() so connected clients travel with the server.

```cpp
UGameplayStatics::OpenLevel(this, TEXT("L_Level02"));
```

### GetAllActorsOfClass

```cpp
static void GetAllActorsOfClass(const UObject* WorldContextObject, TSubclassOf<AActor> ActorClass, TArray<AActor*>& OutActors)
```

Finds every live Actor of ActorClass (or its subclasses) currently in the world.

- `ActorClass`: Class to search for (e.g. AEnemySpawner::StaticClass()).
- `OutActors`: Output array filled with matching actors.

**Blueprint node:** Get All Actors Of Class

**Gotcha:** Iterates the world actor list — fine in BeginPlay or on button clicks, never inside Tick.

```cpp
TArray<AActor*> Spawners;
UGameplayStatics::GetAllActorsOfClass(this, AEnemySpawner::StaticClass(), Spawners);
for (AActor* A : Spawners)
{
    Cast<AEnemySpawner>(A)->SpawnWave(CurrentWave);
}
```

### GetPlayerCharacter / GetPlayerController

```cpp
static ACharacter* GetPlayerCharacter(const UObject* WorldContextObject, int32 PlayerIndex)
```

Quickly fetches the local player's Character or PlayerController by index (0 for Player 1).

- `PlayerIndex`: 0 for the primary local player.

**Blueprint node:** Get Player Character / Get Player Controller

```cpp
if (ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0))
{
    AimAtLocation(Player->GetActorLocation());
}
```

### SetGlobalTimeDilation

```cpp
static void SetGlobalTimeDilation(const UObject* WorldContextObject, float TimeDilation)
```

Scales world simulation speed (e.g. 0.2f for dramatic slow-motion kill cams, 1.0f for normal speed).

- `TimeDilation`: Speed multiplier (clamped by WorldSettings Min/MaxGlobalTimeDilation).

**Blueprint node:** Set Global Time Dilation

```cpp
UGameplayStatics::SetGlobalTimeDilation(this, 0.25f);
```
