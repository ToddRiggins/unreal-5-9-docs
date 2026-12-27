# UTickableWorldSubsystem — Unreal Engine 5.9 Class Reference

> Auto-instantiated per-world manager with a built-in Tick(float DeltaTime) — replaces singleton manager Actors cleanly.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/WorldSubsystem.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTickableWorldSubsystem/

## Overview

UTickableWorldSubsystem gives you a world-scoped C++ manager that Unreal automatically creates when a level loads, ticks every frame, and destroys when the level unloads — with zero level placement required. Perfect for weather controllers, projectile/bullet pools, spatial hash grids, or wave spawners.

**When to use:** Subclass UTickableWorldSubsystem whenever you need a per-level manager that ticks every frame without placing a hidden "Manager Actor" in every map.

## Key Lifecycle Events

- `Initialize(FSubsystemCollectionBase&)`: Runs once when the world is created.
- `Tick(float DeltaTime)`: Runs every frame while the world is active.
- `Deinitialize()`: Cleans up state when the world tears down.

## Core Functions

### Tick

```cpp
virtual void Tick(float DeltaTime) override
```

Per-frame update callback executed automatically by the owning UWorld.

- `DeltaTime`: Elapsed frame time in seconds.

**Blueprint node:** C++ only

**Gotcha:** Override GetStatId() (returning RETURN_QUICK_DECLARE_CYCLE_STAT(...)) — it is pure virtual on FTickableGameObject and required to compile!

```cpp
UCLASS()
class UTimeOfDaySubsystem : public UTickableWorldSubsystem
{
    GENERATED_BODY()
public:
    virtual void Tick(float DeltaTime) override
    {
        Super::Tick(DeltaTime);
        NormalizedTime = FMath::Fmod(NormalizedTime + DeltaTime / DayLengthSeconds, 1.f);
    }
    virtual TStatId GetStatId() const override
    {
        RETURN_QUICK_DECLARE_CYCLE_STAT(UTimeOfDaySubsystem, STATGROUP_Tickables);
    }
    float NormalizedTime = 0.25f;
    float DayLengthSeconds = 600.f;
};
```

### ShouldCreateSubsystem

```cpp
virtual bool ShouldCreateSubsystem(UObject* Outer) const override
```

Controls which worlds instantiate this subsystem (e.g. skip Editor preview worlds or dedicated clients).

- `Outer`: The candidate UWorld* being initialized.

**Blueprint node:** C++ only

**Gotcha:** Override DoesSupportWorldType(EWorldType::Type) to restrict a gameplay subsystem to Game and PIE worlds so it does not tick inside Static Mesh preview viewports.

```cpp
bool UTimeOfDaySubsystem::DoesSupportWorldType(const EWorldType::Type WorldType) const
{
    return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
}
```

### IsTickable

```cpp
virtual bool IsTickable() const override
```

Returns false to pause ticking when the subsystem has no active work (saving CPU every frame).

**Blueprint node:** C++ only

**Gotcha:** Return !IsTemplate() && ActiveBullets.Num() > 0 to completely skip Tick() overhead when idle.

```cpp
bool UBulletManagerSubsystem::IsTickable() const
{
    return !IsTemplate() && ActiveBullets.Num() > 0;
}
```
