# IModuleInterface — Unreal Engine 5.9 Class Reference

> Interface every module implements. StartupModule and ShutdownModule run when the module loads and unloads.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Modules/ModuleInterface.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IModuleInterface/

## Overview

IModuleInterface is the base interface for module classes. A module implements StartupModule to register features and ShutdownModule to undo that work. IMPLEMENT_MODULE creates the module object. The interface has a virtual destructor because modules are deleted through this interface.

**When to use:** Implement IModuleInterface in each module's main class. Use FModuleManager to load modules and retrieve this interface.

## Core Functions

### StartupModule

```cpp
virtual void StartupModule()
```

Called when the module is loaded.

**Blueprint node:** C++ only

**Gotcha:** Do not assume optional modules are started unless you loaded them or declared a dependency.

```cpp
#include "Modules/ModuleInterface.h"

class FMyGameModule : public IModuleInterface
{
public:
    virtual void StartupModule() override
    {
        // Register module features here.
    }

    virtual void ShutdownModule() override
    {
        // Unregister them here.
    }
};
```

### ShutdownModule

```cpp
virtual void ShutdownModule()
```

Called before the module is unloaded.

**Blueprint node:** C++ only

**Gotcha:** Remove delegates and registrations, because the module code is about to unload.

```cpp
virtual void ShutdownModule() override
{
    // Remove delegates registered in StartupModule.
}
```

### SupportsDynamicReloading

```cpp
virtual bool SupportsDynamicReloading()
```

Returns whether the module supports dynamic reloading.

**Blueprint node:** C++ only

**Gotcha:** Modules that register global state need careful cleanup if they can be reloaded.

```cpp
virtual bool SupportsDynamicReloading() override
{
    return true;
}
```
