# FModuleManager — Unreal Engine 5.9 Class Reference

> Singleton that loads, finds, and unloads Unreal modules.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Modules/ModuleManager.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FModuleManager/

## Overview

FModuleManager tracks modules. Code uses FModuleManager::Get() to load a module, check whether it is loaded, or get its IModuleInterface. IMPLEMENT_MODULE registers a module implementation with this manager. It is the C++ entry point for modular architecture.

**When to use:** Use FModuleManager to load a module dynamically, query module status, or access another module's interface. Static dependencies are usually declared in Build.cs instead.

## Core Functions

### Get

```cpp
static FModuleManager& Get()
```

Returns the module manager singleton.

**Blueprint node:** C++ only

**Gotcha:** The manager exists for the lifetime of the process.

```cpp
#include "Modules/ModuleManager.h"

FModuleManager& Modules = FModuleManager::Get();
```

### LoadModuleChecked

```cpp
IModuleInterface& LoadModuleChecked(const FName InModuleName)
```

Loads a module and returns its interface. Asserts if loading fails.

- `InModuleName (const FName)`: Module name, such as AssetRegistry.

**Blueprint node:** C++ only

**Gotcha:** Use a non-checked load if failure should be handled instead of asserted.

```cpp
IModuleInterface& Loaded = FModuleManager::LoadModuleChecked<IModuleInterface>(TEXT("AssetRegistry"));
```

### IsModuleLoaded

```cpp
bool IsModuleLoaded(const FName InModuleName) const
```

Returns whether a module is currently loaded.

- `InModuleName (const FName)`: Module name.

**Blueprint node:** C++ only

**Gotcha:** A module can exist on disk without being loaded.

```cpp
if (FModuleManager::Get().IsModuleLoaded(TEXT("AssetRegistry")))
{
    // The module is loaded.
}
```
