# UEngineSubsystem — Unreal Engine 5.9 Class Reference

> Process-wide singleton subsystem managed by GEngine that lives for the entire lifetime of the engine (both Editor and packaged game).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Subsystems/EngineSubsystem.h"`
- **Category:** Gameplay, Movement, Subsystems & World Actors
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEngineSubsystem/

## Overview

UEngineSubsystem is created once when GEngine initializes and persists across every world, PIE session, and map change until process shutdown. It replaces error-prone static C++ singletons with a garbage-collected, Blueprint-accessible service managed cleanly by the engine.

**When to use:** Subclass UEngineSubsystem for engine-wide services shared across Editor and Runtime (hardware device bridges, telemetry pipelines, custom audio/shader registries); use UGameInstanceSubsystem if it should reset per PIE session.

## Key Lifecycle Events

- `Initialize()`: Called once during engine startup.
- `Deinitialize()`: Called once during engine shutdown.

## Core Functions

### GetEngineSubsystem

```cpp
template<typename TSubsystemClass> TSubsystemClass* UEngine::GetEngineSubsystem() const
```

Accesses your UEngineSubsystem singleton cleanly through GEngine->GetEngineSubsystem<T>().

**Blueprint node:** Get Engine Subsystem (auto-generated node)

**Gotcha:** In the Editor, UEngineSubsystem stays alive between PIE runs! Do NOT store PIE UWorld or AActor pointers inside a UEngineSubsystem without clearing them on world teardown.

```cpp
if (GEngine)
{
    if (UMyTelemetryEngineSubsystem* Telemetry = GEngine->GetEngineSubsystem<UMyTelemetryEngineSubsystem>())
    {
        Telemetry->RecordEvent(TEXT("LevelLoaded"));
    }
}
```

### Initialize

```cpp
virtual void Initialize(FSubsystemCollectionBase& Collection)
```

Runs once when GEngine starts up—ideal for initializing SDKs, caches, or global console commands.

- `Collection`: Engine subsystem collection.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Remember Initialize() also runs in the Unreal Editor and commandlets—check IsRunningCommandlet() if your service should only run interactively.

```cpp
void UMyDeviceEngineSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    if (!IsRunningCommandlet())
    {
        ConnectHardwareBridge();
    }
}
```

### Deinitialize

```cpp
virtual void Deinitialize()
```

Runs once during engine shutdown to cleanly release threads, sockets, or native SDK handles.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Always join worker threads or close native handles in Deinitialize() to prevent shutdown hangs.

```cpp
void UMyDeviceEngineSubsystem::Deinitialize()
{
    DisconnectHardwareBridge();
    Super::Deinitialize();
}
```

### ShouldCreateSubsystem

```cpp
virtual bool ShouldCreateSubsystem(UObject* Outer) const
```

Controls whether the engine should instantiate this subsystem at startup.

- `Outer`: The UEngine instance.

**Blueprint node:** N/A (C++ override)

**Gotcha:** Return false on dedicated servers (IsRunningDedicatedServer()) for client-only hardware/UI engine subsystems.

```cpp
bool UMyHapticsEngineSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    return !IsRunningDedicatedServer() && Super::ShouldCreateSubsystem(Outer);
}
```
