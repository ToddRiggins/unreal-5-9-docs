# UWorldSubsystem — Unreal Engine 5.9 Class Reference

> Auto-instantiated per-World manager singleton (no placing manager actors in levels!) whose lifetime matches the current UWorld.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/WorldSubsystem.h"`
- **Category:** Systems, Rendering & Net
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWorldSubsystem/

## Overview

UWorldSubsystem eliminates the old anti-pattern of dropping invisible "Manager" Actors into every level. Unreal automatically creates one instance of your UWorldSubsystem subclass for every UWorld and destroys it when the level unloads. If you also need per-frame Tick(), inherit from UTickableWorldSubsystem.

**When to use:** Use UWorldSubsystem for level-scoped managers: projectile/VFX object pools, combat director/encounter trackers, spatial grids, weather controllers, or enemy registries. Use UGameInstanceSubsystem if the manager must survive level transitions.

## Key Lifecycle Events

- `ShouldCreateSubsystem(UObject* Outer)`: Return false on world types where this manager should not exist (e.g. Editor Preview worlds or dedicated servers).
- `Initialize(FSubsystemCollectionBase& Collection) / Deinitialize()`: Runs when the World is created and torn down.
- `OnWorldBeginPlay(UWorld& InWorld)`: Runs right when actors BeginPlay in the world.

## Core Functions

### GetSubsystem<T> (on UWorld)

```cpp
template <typename TSubsystemClass> TSubsystemClass* GetSubsystem() const
```

Retrieves your UWorldSubsystem instance from any Actor or Component via GetWorld()->GetSubsystem<UMyWorldSubsystem>().

**Blueprint node:** Get World Subsystem (auto-generated node per subclass)

**Gotcha:** Always guard GetWorld() != nullptr (and check the returned subsystem pointer if ShouldCreateSubsystem can return false).

```cpp
void AEnemyCharacter::BeginPlay()
{
    Super::BeginPlay();
    if (UCombatDirectorSubsystem* Director = GetWorld()->GetSubsystem<UCombatDirectorSubsystem>())
    {
        Director->RegisterEnemy(this);
    }
}
```

### ShouldCreateSubsystem

```cpp
virtual bool ShouldCreateSubsystem(UObject* Outer) const override
```

Filters which UWorlds instantiate your subsystem (for example, skipping Editor preview worlds or client-only worlds).

- `Outer`: The UWorld* being created.

**Blueprint node:** C++ Override

**Gotcha:** Always check Super::ShouldCreateSubsystem(Outer) first so Blueprint/subclass overrides are respected.

```cpp
bool UCombatDirectorSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    if (!Super::ShouldCreateSubsystem(Outer)) return false;
    const UWorld* World = Cast<UWorld>(Outer);
    return World && World->IsGameWorld();
}
```

### Initialize / Deinitialize

```cpp
virtual void Initialize(FSubsystemCollectionBase& Collection) override
```

Sets up internal arrays, pools, or dependencies (use Collection.InitializeDependency<UOtherSubsystem>() if ordering matters) and cleans up in Deinitialize().

- `Collection`: Subsystem collection for declaring initialization dependencies.

**Blueprint node:** C++ Override

**Gotcha:** Clear any raw pointers or delegates in Deinitialize() so nothing leaks across PIE sessions.

```cpp
void UProjectilePoolSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    InactivePool.Reserve(64);
}
void UProjectilePoolSubsystem::Deinitialize()
{
    InactivePool.Empty();
    Super::Deinitialize();
}
```

### OnWorldBeginPlay

```cpp
virtual void OnWorldBeginPlay(UWorld& InWorld) override
```

Runs once the level's GameMode and placed Actors begin play — safer than Initialize() for querying level Actors or starting timers.

- `InWorld`: Reference to the active UWorld.

**Blueprint node:** C++ Override

**Gotcha:** Initialize() runs very early (before Actors BeginPlay); wait for OnWorldBeginPlay() if you need to scan level actors or start world timers.

```cpp
void UCombatDirectorSubsystem::OnWorldBeginPlay(UWorld& InWorld)
{
    Super::OnWorldBeginPlay(InWorld);
    InWorld.GetTimerManager().SetTimer(WaveTimer, this, &UCombatDirectorSubsystem::EvaluateWaves, 2.0f, true);
}
```
