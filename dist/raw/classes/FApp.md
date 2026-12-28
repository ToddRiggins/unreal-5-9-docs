# FApp — Unreal Engine 5.9 Class Reference

> Static helpers for application state: project name, rendering availability, and frame timing.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/App.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FApp/

## Overview

FApp exposes process-wide application information. It reports the project name, build information, and frame timing, and it knows whether the application can render. It is useful for tools and runtime checks that should not depend on a UWorld.

**When to use:** Use FApp for application-level queries such as the project name or whether the process can render. Use gameplay libraries for world queries.

## Core Functions

### GetProjectName

```cpp
static const TCHAR* GetProjectName()
```

Returns the project name.

**Blueprint node:** C++ only

**Gotcha:** This is the project name, not necessarily the executable file name.

```cpp
#include "Misc/App.h"

const TCHAR* ProjectName = FApp::GetProjectName();
```

### CanEverRender

```cpp
static bool CanEverRender()
```

Returns whether this application can render.

**Blueprint node:** C++ only

**Gotcha:** Dedicated servers and commandlets often cannot render.

```cpp
if (!FApp::CanEverRender())
{
    return;
}
```

### GetDeltaTime

```cpp
static double GetDeltaTime()
```

Returns the delta time of the current frame.

**Blueprint node:** C++ only

**Gotcha:** This is application frame time, not necessarily dilated gameplay time.

```cpp
const double Delta = FApp::GetDeltaTime();
```
