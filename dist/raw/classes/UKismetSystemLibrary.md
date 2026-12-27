# UKismetSystemLibrary — Unreal Engine 5.9 Class Reference

> System utilities for debug drawing, sphere/box overlap queries, PrintString, console commands, and quitting the game.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/KismetSystemLibrary.h"`
- **Category:** Utility Libraries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UKismetSystemLibrary/

## Overview

UKismetSystemLibrary provides the classic Blueprint system nodes in C++: debug shapes (DrawDebugSphere, DrawDebugLine), quick overlap queries (SphereOverlapActors), PrintString, ExecuteConsoleCommand, and QuitGame.

**When to use:** Use UKismetSystemLibrary for fast debug visualization, SphereOverlapActors area queries, executing console commands from settings menus, and clean game exit.

## Core Functions

### SphereOverlapActors

```cpp
static bool SphereOverlapActors(const UObject* WorldContextObject, const FVector SpherePos, float SphereRadius, const TArray<TEnumAsByte<EObjectTypeQuery>>& ObjectTypes, UClass* ActorClassFilter, const TArray<AActor*>& ActorsToIgnore, TArray<AActor*>& OutActors)
```

Instantly finds all actors inside a 3D sphere without needing a permanent USphereComponent — perfect for AoE spells, shockwaves, and nearby-loot checks.

- `SpherePos, SphereRadius`: Center and radius in cm.
- `ObjectTypes`: Object channels to query (e.g. UEngineTypes::ConvertToObjectType(ECC_Pawn)).
- `ActorClassFilter`: Optional Actor subclass filter.
- `OutActors`: Output array of overlapping actors.

**Blueprint node:** Sphere Overlap Actors

```cpp
TArray<TEnumAsByte<EObjectTypeQuery>> Types = { UEngineTypes::ConvertToObjectType(ECC_Pawn) };
TArray<AActor*> Ignored = { this };
TArray<AActor*> HitEnemies;
if (UKismetSystemLibrary::SphereOverlapActors(this, GetActorLocation(), 500.f, Types, AEnemyCharacter::StaticClass(), Ignored, HitEnemies))
{
    for (AActor* Enemy : HitEnemies) ApplyStun(Enemy, 2.0f);
}
```

### DrawDebugSphere / DrawDebugLine

```cpp
static void DrawDebugSphere(const UObject* WorldContextObject, const FVector Center, float Radius = 100.f, int32 Segments = 12, FLinearColor LineColor = FLinearColor::White, float Duration = 0.f, float Thickness = 0.f)
```

Draws temporary wireframe spheres, boxes, arrows, or lines in the viewport to visualize AI radii, traces, and hitboxes (stripped from Shipping builds).

- `Center, Radius`: Position and radius of the debug sphere.
- `LineColor`: Wireframe color (e.g. FLinearColor::Green).
- `Duration`: Seconds to stay visible (0 = one frame).

**Blueprint node:** Draw Debug Sphere / Draw Debug Line

```cpp
UKismetSystemLibrary::DrawDebugSphere(this, ExplosionCenter, 450.f, 16, FLinearColor::Red, 2.0f, 2.0f);
```

### ExecuteConsoleCommand

```cpp
static void ExecuteConsoleCommand(const UObject* WorldContextObject, const FString& Command, APlayerController* SpecificPlayer = nullptr)
```

Runs any Unreal console command or CVar from code (such as toggling stat fps or applying graphics presets).

- `Command`: Console command string, e.g. TEXT("stat fps") or TEXT("sg.ShadowQuality 2").

**Blueprint node:** Execute Console Command

```cpp
UKismetSystemLibrary::ExecuteConsoleCommand(this, TEXT("stat fps"), GetOwningPlayer());
```

### QuitGame

```cpp
static void QuitGame(const UObject* WorldContextObject, APlayerController* SpecificPlayer, TEnumAsByte<EQuitPreference::Type> QuitPreference, bool bIgnorePlatformRestrictions)
```

Cleanly exits the game (or stops Play-In-Editor when testing in Unreal Editor).

- `QuitPreference`: EQuitPreference::Quit (exit) or Background (mobile).

**Blueprint node:** Quit Game

```cpp
UKismetSystemLibrary::QuitGame(this, GetOwningPlayer(), EQuitPreference::Quit, false);
```
