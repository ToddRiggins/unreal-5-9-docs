---
title: "UObject, AActor, Components & Lifecycle"
description: "Understand UObject, AActor, components, the Class Default Object, garbage collection reachability, and the exact Actor lifecycle from spawn to destruction."
section: cpp
order: 3
level: Intermediate
tags: [cpp, uobject, aactor, lifecycle, garbage-collection, components]
updated: "2027-01-02"
official:
  - title: "Unreal Engine Actor Lifecycle"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-actor-lifecycle?application_version=5.9"
  - title: "Gameplay Framework in Unreal engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine?application_version=5.9"
  - title: "Programming in the Unreal Engine Architecture"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-in-the-unreal-engine-architecture?application_version=5.9"
---

`UObject` is the root of everything managed by reflection and garbage collection. `AActor` is a `UObject` that can be placed in or spawned into a level and holds a transform. Components are `UObject`s owned by an actor: `UActorComponent` provides reusable logic, while `USceneComponent` adds a transform and attachment hierarchy. `UWorld` owns the level, its actors, and world subsystems.

Most serious C++ bugs in Unreal are lifetime bugs: creating components outside a constructor, binding to an actor after it was destroyed, expecting `EndPlay` to free memory, or holding a `UObject` pointer without `UPROPERTY`. This page maps each phase of an object's life to the function that owns it.

## UObject, AActor, and components

| Type | Base | Transform | Lives in a level | Ticks | Typical use |
|---|---|---|---|---|---|
| `UObject` | — | No | No | No | Services, save data, data assets, subsystems |
| `AActor` | `UObject` | Yes | Yes | Optional (`PrimaryActorTick`) | Anything placed or spawned: pickups, doors, characters |
| `UActorComponent` | `UObject` | No | Via its actor | Optional (`PrimaryComponentTick`) | Reusable behavior: health, inventory, interaction |
| `USceneComponent` | `UActorComponent` | Yes, relative to parent | Via its actor | Optional | Meshes, collision, cameras, lights |
| `UWorld` | `UObject` | N/A | N/A | N/A | The map, its actors, and world subsystems |

An actor does not need to be visible or tick. A component is active only once it is registered with an actor that is in a world. Non-actor `UObject`s have no `GetWorld()`; pass a world context when needed.

## The Class Default Object and the constructor

Every `UCLASS` gets a **Class Default Object (CDO)** created at engine startup. The C++ constructor runs first on the CDO, then on each instance (including Blueprint class defaults and placed actors). Constructor values become class defaults that the Details panel and Blueprint children inherit and override; `Class->GetDefaultObject<T>()` returns that template object.

- **Do:** set default values, create subobjects with `CreateDefaultSubobject`, set `PrimaryActorTick.bCanEverTick`, configure component defaults.
- **Don't:** call `GetWorld()`, spawn actors, query gameplay state, open files, or bind runtime delegates. The CDO has no level, and the constructor runs on more objects than you expect.

Use `OnConstruction(const FTransform&)` for placement/spawn construction logic, including Blueprint construction scripts. Use `BeginPlay()` for gameplay that starts with the level.

## Outer, packages, and world context

`NewObject<UMyObject>(this)` makes `this` the object's **Outer**; `GetOuter()` returns it and `GetOutermost()` walks to the containing package. The outer groups objects for naming and editing, but it is **not** a garbage collection reference: an object created with `NewObject` and referenced by no `UPROPERTY` or root can still be collected.

`GetWorld()` returns the `UWorld` that owns an actor or registered component and is reliable only between spawn/registration and removal. `GetGameInstance()` returns the `UGameInstance`, created once per game process and persistent across level loads; `UWorld` is recreated for each map.

| Context | Lifetime | Get it from |
|---|---|---|
| `UGameInstance` | Whole game process, survives level changes | `GetGameInstance()` |
| `UWorld` | One map/level session, including PIE | `GetWorld()` |
| `ULocalPlayer` | One local player | `GetLocalPlayer()` on a player controller |
| `UEngine` | Engine process | `GEngine` |
| [`ULevel`](../../../api/classes/ULevel/index.html) | One loaded level or sublevel | `Actor->GetLevel()` |
| [`FWorldContext`](../../../api/classes/FWorldContext/index.html) | One world tracked by the engine | `GEngine->GetWorldContextFromWorld(World)` |

Subsystems follow these lifetimes: a `UGameInstanceSubsystem` lives as long as the game instance, a `UWorldSubsystem` as long as its world, a `ULocalPlayerSubsystem` as long as its local player, and a `UEngineSubsystem` for the engine process.

## Garbage collection and reachability

The mark-and-sweep collector starts from roots — engine globals, the game instance, worlds, local players, and `UPROPERTY` chains from them — marks reachable `UObject`s, and destroys the rest. Stack variables and raw-pointer members are invisible to it.

| Pattern | Keeps `UObject` alive? | Use for |
|---|---|---|
| `UPROPERTY() TObjectPtr<T>` | Yes, while the holder is reachable | Member references, components, loaded assets |
| `UPROPERTY() TArray<TObjectPtr<T>>` | Yes | Collections of objects |
| `TWeakObjectPtr<T>` | No | Back-references, caches, "last hit actor" |
| `TStrongObjectPtr<T>` | Yes, outside reflection | Rooting a `UObject` held in plain C++ |
| Raw `T*` (no `UPROPERTY`) | No | Local variables and parameters only |
| `TSharedPtr<T>` / `TUniquePtr<T>` | N/A for `UObject` | Non-`UObject` C++ types |

`IsValid(Obj)` is false for null, pending-kill, and garbage objects, while a raw pointer to a destroyed actor can remain non-null until GC. Prefer `TWeakObjectPtr` and check `IsValid()` before use; `Destroy()` only marks an actor pending kill. Cycles are collectable because GC traces from roots, but use `TWeakObjectPtr` for upward back-references so you do not extend lifetimes accidentally.

## Actor lifecycle, step by step

There are three entry paths. All converge on the same initialization sequence before `BeginPlay`.

### Load from disk

For level loads (`UEngine::LoadMap`) and streaming levels:

1. Actors deserialize from the package; subobjects load with them.
2. `AActor::PostLoad()` runs for version fixups. It is mutually exclusive with `PostActorCreated()`.
3. `UAISystemBase::InitializeActorsForPlay` prepares actors; `ULevel::RouteActorInitialize` handles actors not yet initialized.
4. `AActor::PreInitializeComponents()`.
5. `UActorComponent::InitializeComponent()` on each component.
6. `AActor::PostInitializeComponents()`.
7. `AActor::BeginPlay()` when the level starts.

### Play In Editor

1. Editor actors are duplicated into the play world; `UObject::PostDuplicate()` runs.
2. `InitializeActorsForPlay` and `ULevel::RouteActorInitialize`.
3. `PreInitializeComponents()` → each component's `InitializeComponent()` → `PostInitializeComponents()`.
4. `BeginPlay()` when play starts.

### Spawned at runtime

1. `UWorld::SpawnActor`.
2. `AActor::PostSpawnInitialize`.
3. `AActor::PostActorCreated` (spawned actors only).
4. `AActor::ExecuteConstruction` → `AActor::OnConstruction(const FTransform&)`, where Blueprint construction scripts run.
5. `AActor::PostActorConstruction` → `PreInitializeComponents()` → each component's `InitializeComponent()` → `PostInitializeComponents()`.
6. `UWorld::OnActorSpawned` is broadcast.
7. `AActor::BeginPlay()`.

### Deferred spawn

`SpawnActorDeferred` runs through `PostActorCreated`, pauses so you can configure the actor before construction and `BeginPlay`, and `FinishSpawning` resumes at `ExecuteConstruction`:

```cpp
const FTransform SpawnTM(GetActorLocation() + GetActorForwardVector() * 120.0f);
AProjectile* Projectile = GetWorld()->SpawnActorDeferred<AProjectile>(
    ProjectileClass, SpawnTM, this, GetInstigator(),
    ESpawnActorCollisionHandlingMethod::AlwaysSpawn);

if (Projectile)
{
    Projectile->SetDamage(42.0f); // valid object; BeginPlay has not run yet
    Projectile->FinishSpawning(SpawnTM);
}
```

### End of an actor's life

`AActor::Destroy()` marks the actor pending kill and removes it from the level's actor array. `AActor::EndPlay(const EEndPlayReason::Type EndPlayReason)` runs however the actor leaves play:

| `EEndPlayReason::Type` | Trigger |
|---|---|
| `Destroyed` | Explicit `Destroy()` |
| `EndPlayInEditor` | PIE session ends |
| `LevelTransition` | Map load or seamless travel |
| `RemovedFromWorld` | A streaming level is unloaded |
| `Quit` | Application shutdown |

A lifespan expiring (`SetLifeSpan`) also ends play. `OnDestroyed` is a legacy response to `Destroy`; put cleanup in `EndPlay` so level transitions, streaming, and shutdown are covered.

:::warning EndPlay is not destruction
The official Actor Lifecycle notes that an actor from a streaming sublevel unloaded and reloaded before GC can be "resurrected" as the same actor with non-reinitialized variables. `EndPlay` is your cleanup hook; memory is released later during garbage collection: `UObject::BeginDestroy()`, then `UObject::IsReadyForFinishDestroy()` (returning false defers destruction), then `UObject::FinishDestroy()`. Do not put gameplay cleanup in destructors.
:::

## Components: creation, attachment, and ticking

Create components in the actor's constructor, configure them, and call `SetupAttachment` for children before registration. Assign the root with `RootComponent = ...`. For attachment during gameplay, [`FAttachmentTransformRules`](../../../api/classes/FAttachmentTransformRules/index.html) controls the child's transform, and [`FDetachmentTransformRules`](../../../api/classes/FDetachmentTransformRules/index.html) controls it when the child is separated.

```cpp
AOrbitingPlatform::AOrbitingPlatform()
{
    PrimaryActorTick.bCanEverTick = true;

    Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    RootComponent = Root;

    Mesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Mesh"));
    Mesh->SetupAttachment(Root);

    Trigger = CreateDefaultSubobject<USphereComponent>(TEXT("Trigger"));
    Trigger->SetupAttachment(Mesh);
    Trigger->InitSphereRadius(100.0f);
}

void AOrbitingPlatform::AttachToMovingParent(USceneComponent* NewParent)
{
    // Runtime attachment: use AttachToComponent once components are registered.
    Mesh->AttachToComponent(NewParent, FAttachmentTransformRules::KeepRelativeTransform);
}
```

For a component created at runtime, `NewObject` with the actor as outer, attach it with `SetupAttachment`, then call `RegisterComponent()`.

A custom component ticks through its own tick function:

```cpp
UCLASS(ClassGroup = (Gameplay), meta = (BlueprintSpawnableComponent))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UHealthComponent();
protected:
    virtual void InitializeComponent() override;
    float MaxHealth = 100.0f;
    float CurrentHealth = 100.0f;
};

UHealthComponent::UHealthComponent()
{
    PrimaryComponentTick.bCanEverTick = true;
    PrimaryComponentTick.bStartWithTickEnabled = false; // enable only when needed
    bWantsInitializeComponent = true;                  // required for InitializeComponent
}

void UHealthComponent::InitializeComponent()
{
    Super::InitializeComponent();
    CurrentHealth = MaxHealth;
}
```

- Set `bWantsInitializeComponent = true` if you override `InitializeComponent`; otherwise it is never called.
- `PrimaryComponentTick.bCanEverTick` and `PrimaryActorTick.bCanEverTick` are read when tick functions register, so set them in the constructor.
- Use `SetActorTickEnabled`, `SetActorTickInterval`, `SetComponentTickEnabled`, and `PrimaryActorTick.bTickEvenWhenPaused` at runtime.
- `AddTickPrerequisiteActor` / `AddTickPrerequisiteComponent` enforce tick order when one object must update first.

## Spawning and destroying

Pass [`FActorSpawnParameters`](../../../api/classes/FActorSpawnParameters/index.html) to `UWorld::SpawnActor` to set the new actor's owner, instigator, level, and collision handling.

```cpp
void AOrbSpawner::SpawnOrb()
{
    FActorSpawnParameters Params;
    Params.Owner = this;
    Params.Instigator = GetInstigator();
    Params.SpawnCollisionHandlingOverride =
        ESpawnActorCollisionHandlingMethod::AdjustIfPossibleButAlwaysSpawn;

    const FVector Location = GetActorLocation() + GetActorForwardVector() * 150.0f;
    if (AOrb* Orb = GetWorld()->SpawnActor<AOrb>(OrbClass, Location, GetActorRotation(), Params))
    {
        Orb->SetLifeSpan(10.0f); // automatically ends play after 10 seconds
    }
}
```

`Owner` ties the actor to a logical owner; `Instigator` carries the pawn/controller that caused the spawn. `SpawnCollisionHandlingOverride` decides what happens on overlap with blocking geometry (`AlwaysSpawn` ignores it). Guard the `SpawnActor` result; it returns `nullptr` on failure. Use `SpawnActorDeferred` only when properties must be set before construction and `BeginPlay`, then always call `FinishSpawning`. Keep a `TObjectPtr` or `TWeakObjectPtr` reference to spawned actors depending on whether you want to keep them alive.

## Lifecycle checklist

- Constructor: defaults and `CreateDefaultSubobject` only — no world access.
- `OnConstruction`: placement/spawn construction logic.
- `PreInitializeComponents` / `InitializeComponent`: create runtime state before gameplay starts.
- `PostInitializeComponents`: wiring that needs all components present.
- `BeginPlay`: bind delegates, start timers, cache references.
- `Tick`: only when necessary; enable late and disable early.
- `EndPlay`: clear timers, unbind delegates, release world references.
- `BeginDestroy` / `FinishDestroy`: non-gameplay resource cleanup only.

Continue with [Strings, Containers & Memory](doc/cpp/strings-containers-memory) for ownership details, [Delegates, Interfaces & Subsystems](doc/cpp/delegates-interfaces) for event-driven alternatives to ticking, and [Gameplay Framework](doc/gameplay/framework) for how GameMode, GameState, PlayerController, and Pawn fit into the world.

For larger projects, see [Plugins, Modules & Modular C++ Architecture](doc:cpp/plugins-modules-architecture) and [Garbage Collection, Smart Pointers & Crash Prevention](doc:cpp/garbage-collection-crash-prevention).
