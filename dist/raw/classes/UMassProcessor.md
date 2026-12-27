# UMassProcessor — Unreal Engine 5.9 Class Reference

> The "System" in Unreal Mass ECS — runs high-speed, data-oriented loops over every entity matching a specific set of Fragments and Tags.

- **Module:** `MassEntity` (`PublicDependencyModuleNames.Add("MassEntity");`)
- **Include:** `#include "MassProcessor.h"`
- **Category:** Mass Entity & Large-Scale Systems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMassProcessor/

## Overview

Subclass UMassProcessor to write custom Mass simulation logic (steering, health regen, projectile motion, LOD switching). In ConfigureQueries() you declare which Fragments you Read or ReadWrite, and in Execute() you iterate over contiguous TArrayView slices of fragment memory for maximum CPU cache efficiency. Add "MassEntity" to Build.cs.

**When to use:** Write a UMassProcessor whenever you want per-tick (or signal-driven) C++ logic to run across thousands of Mass entities cleanly and in parallel.

## Key Properties

- `ProcessingPhase` (`EMassProcessingPhase`): Tick phase in which this processor runs (PrePhysics, StartPhysics, DuringPhysics, EndPhysics, FrameEnd).
- `ExecutionFlags` (`uint8`): Bitmask controlling where it runs (Server, Client, Standalone, Editor).
- `bAutoRegisterWithProcessingPhases` (`bool`): When true, Mass automatically registers this processor into the world simulation loop.

## Key Lifecycle Events

- `ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)`: Declares Fragment and Tag requirements on your FMassEntityQuery members.
- `Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)`: Runs your chunk loop over all matching Mass entities.

## Core Functions

### ConfigureQueries

```cpp
virtual void ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)
```

Declares which Fragments and Tags your processor reads or modifies so Mass can schedule it safely in parallel without data races.

- `EntityManager`: The world entity manager used to register queries.

**Blueprint node:** C++ Mass Processor Override

**Gotcha:** Always call EntityQuery.RegisterWithProcessor(*this) in your constructor or ConfigureQueries() — otherwise Execute() will iterate over zero chunks!

```cpp
void UMySwarmMoveProcessor::ConfigureQueries(const TSharedRef<FMassEntityManager>& EntityManager)
{
    EntityQuery.AddRequirement<FTransformFragment>(EMassFragmentAccess::ReadWrite);
    EntityQuery.AddRequirement<FMassVelocityFragment>(EMassFragmentAccess::ReadOnly);
}
```

### Execute

```cpp
virtual void Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)
```

Iterates over matching entity chunks using EntityQuery.ForEachEntityChunk() and updates fragment arrays in tight, cache-friendly loops.

- `EntityManager`: Active FMassEntityManager.
- `Context`: Provides DeltaTimeSeconds, chunk views, and Context.Defer() for structural changes.

**Blueprint node:** C++ Mass Processor Override

**Gotcha:** Use Context.GetMutableFragmentView<T>() for ReadWrite fragments and Context.GetFragmentView<T>() for ReadOnly fragments.

```cpp
void UMySwarmMoveProcessor::Execute(FMassEntityManager& EntityManager, FMassExecutionContext& Context)
{
    EntityQuery.ForEachEntityChunk(Context, [](FMassExecutionContext& Ctx)
    {
        const float Dt = Ctx.GetDeltaTimeSeconds();
        auto Transforms = Ctx.GetMutableFragmentView<FTransformFragment>();
        auto Velocities = Ctx.GetFragmentView<FMassVelocityFragment>();
        for (int32 i = 0; i < Ctx.GetNumEntities(); ++i)
        {
            Transforms[i].GetMutableTransform().AddToTranslation(Velocities[i].Value * Dt);
        }
    });
}
```

### GetProcessingPhase

```cpp
EMassProcessingPhase GetProcessingPhase() const
```

Returns the simulation tick phase in which this processor executes.

**Blueprint node:** C++ Mass API

**Gotcha:** Set ProcessingPhase and ExecutionOrder.ExecuteInGroup inside your processor constructor.

```cpp
UMySwarmMoveProcessor::UMySwarmMoveProcessor() : EntityQuery(*this)
{
    ExecutionFlags = static_cast<int32>(EProcessorExecutionFlags::AllNetModes);
    ProcessingPhase = EMassProcessingPhase::PrePhysics;
}
```

### ShouldAutoAddToGlobalList

```cpp
bool ShouldAutoAddToGlobalList() const
```

Returns whether this processor automatically registers itself with the global Mass simulation pipeline.

**Blueprint node:** C++ Mass API

**Gotcha:** Set bAutoRegisterWithProcessingPhases = false for signal-only or manually triggered processors so they do not tick every frame.

```cpp
bAutoRegisterWithProcessingPhases = false;
```
