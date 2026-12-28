# FSceneViewExtensionBase — Unreal Engine 5.9 Class Reference

> Base class for view extensions: hooks that run during rendering of each view, used for custom post-processing, stereo rendering, and per-view overrides.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "SceneViewExtension.h"`
- **Category:** Rendering, RDG & Custom Shaders
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FSceneViewExtensionBase/

## Overview

A scene view extension lets plugin or game code take part in rendering without modifying the renderer. You subclass FSceneViewExtensionBase and override hooks such as SetupViewFamily, BeginRenderViewFamily, and SubscribeToPostProcessingPass. Register it with FSceneViewExtensions::NewExtension so the renderer calls it for each view family. XR plugins use view extensions for stereo rendering.

**When to use:** Use a view extension to add custom render passes, change view settings, or inject post-process work from a plugin. For simple full-screen effects on gameplay cameras, a post-process material is easier.

## Key Properties

- `IsActiveThisFrameFunctions` (`TArray<FSceneViewExtensionIsActiveFunctor>`): Functors that decide whether the extension is active this frame.

## Core Functions

### IsActiveThisFrame

```cpp
virtual bool IsActiveThisFrame(const FSceneViewExtensionContext& Context) const
```

Returns whether the extension should run for this frame and context.

- `Context (const FSceneViewExtensionContext&)`: World and viewport context.

**Blueprint node:** C++ only

**Gotcha:** Override it to disable the extension in editor viewports or for specific worlds.

```cpp
#include "SceneViewExtension.h"

bool FMyViewExtension::IsActiveThisFrame(const FSceneViewExtensionContext& Context) const
{
    return Context.GetWorld() && Context.GetWorld()->IsGameWorld();
}
```

### FSceneViewExtensions::NewExtension

```cpp
template<typename ExtensionType, typename... TArgs> static TSharedRef<ExtensionType> FSceneViewExtensions::NewExtension(TArgs&&... Args)
```

Creates and registers a view extension.

- `Args`: Arguments forwarded to the extension constructor.

**Blueprint node:** C++ only

**Gotcha:** Keep the returned shared pointer alive in your subsystem or module; the renderer holds only a weak reference.

```cpp
void UMyRenderSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    ViewExtension = FSceneViewExtensions::NewExtension<FMyViewExtension>(GetWorld());
}
```

### Constructor

```cpp
FSceneViewExtensionBase(const FAutoRegister& AutoRegister)
```

Constructs the extension. Always create it through FSceneViewExtensions::NewExtension.

- `AutoRegister (const FAutoRegister&)`: Token that proves the extension is registered correctly.

**Blueprint node:** C++ only

**Gotcha:** Do not construct view extensions directly; the auto-register token is only available to NewExtension.

```cpp
class FMyViewExtension : public FSceneViewExtensionBase
{
public:
    FMyViewExtension(const FAutoRegister& AutoRegister, UWorld* InWorld)
        : FSceneViewExtensionBase(AutoRegister), World(InWorld) {}

private:
    UWorld* World = nullptr;
};
```
