# UEditorSubsystem — Unreal Engine 5.9 Class Reference

> Base class for custom editor-lifetime singletons that initialize automatically when the Unreal Editor boots and are Blueprint/Python accessible.

- **Module:** `EditorSubsystem` (`PublicDependencyModuleNames.Add("EditorSubsystem");`)
- **Include:** `#include "EditorSubsystem.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorSubsystem/

## Overview

UEditorSubsystem gives tool programmers a clean, managed singleton that lives for the entire Unreal Editor session. Any C++ subclass is automatically instantiated on editor startup, exposed to Editor Utility Widgets and Python, and torn down cleanly on shutdown—no manual module globals required.

**When to use:** Subclass UEditorSubsystem whenever you build project-specific editor tools, level-design helpers, asset pipelines, or custom validation dashboards.

## Key Lifecycle Events

- `Initialize(FSubsystemCollectionBase&)`: Runs once when the Unreal Editor starts; register delegates or initialize tool state here.
- `Deinitialize()`: Runs when the Unreal Editor closes; unbind editor delegates cleanly here.

## Core Functions

### Initialize

```cpp
virtual void Initialize(FSubsystemCollectionBase& Collection) override
```

Called automatically when the Editor boots so your subsystem can bind delegates and declare subsystem dependencies.

- `Collection`: Subsystem collection used to call InitializeDependency<OtherSub>() if needed.

**Blueprint node:** C++ only

**Gotcha:** Call Collection.InitializeDependency<UEditorAssetSubsystem>() if your Initialize() relies on another editor subsystem already being ready.

```cpp
void UMyPipelineSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    PostSaveHandle = UPackage::PackageSavedWithContextEvent.AddUObject(this, &UMyPipelineSubsystem::OnPackageSaved);
}
```

### Deinitialize

```cpp
virtual void Deinitialize() override
```

Called automatically before the Editor shuts down so you can unbind delegates and release handles.

**Blueprint node:** C++ only

**Gotcha:** Always remove every delegate handle added in Initialize() to avoid crashes during editor exit or hot reload.

```cpp
void UMyPipelineSubsystem::Deinitialize()
{
    UPackage::PackageSavedWithContextEvent.Remove(PostSaveHandle);
    Super::Deinitialize();
}
```

### ShouldCreateSubsystem

```cpp
virtual bool ShouldCreateSubsystem(UObject* Outer) const override
```

Controls whether this editor subsystem should be instantiated (for example, skipping commandlets).

- `Outer`: Owning UEditorEngine instance.

**Blueprint node:** C++ only

**Gotcha:** Return !IsRunningCommandlet() if your subsystem registers interactive Slate UI that should not run during headless cooker builds.

```cpp
bool UMyToolbarSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    return !IsRunningCommandlet() && Super::ShouldCreateSubsystem(Outer);
}
```

### GEditor->GetEditorSubsystem<T>() (usage)

```cpp
template <typename TSubsystemClass> TSubsystemClass* UEditorEngine::GetEditorSubsystem()
```

Retrieves the live singleton instance of your custom UEditorSubsystem from anywhere in editor code.

**Blueprint node:** Get Editor Subsystem

**Gotcha:** Always verify GEditor != nullptr before calling GetEditorSubsystem() in code that might run during early engine startup.

```cpp
if (GEditor)
{
    if (UMyPipelineSubsystem* Pipe = GEditor->GetEditorSubsystem<UMyPipelineSubsystem>())
    {
        Pipe->RunAssetAudit();
    }
}
```
