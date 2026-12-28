# FPlatformMisc — Unreal Engine 5.9 Class Reference

> Platform alias for miscellaneous OS functions such as CPU info, core counts, and requesting application exit.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "HAL/PlatformMisc.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FPlatformMisc/

## Overview

FPlatformMisc is a typedef that resolves to the current platform implementation, such as FWindowsPlatformMisc, which derives from FGenericPlatformMisc. Code calls FPlatformMisc::RequestExit, FPlatformMisc::GetCPUBrand, and FPlatformMisc::NumberOfCores. Include HAL/PlatformMisc.h. Epic's UE 5.9 API documents the generic base as FGenericPlatformMisc.

**When to use:** Use FPlatformMisc for OS-level queries and process control. Use FPaths and IPlatformFile for paths and file IO.

## Core Functions

### RequestExit

```cpp
static void RequestExit(bool Force, const TCHAR* CallSite)
```

Requests that the application exit.

- `Force (bool)`: If true, forces exit.
- `CallSite (const TCHAR*)`: Label recorded for the exit request.

**Blueprint node:** C++ only

**Gotcha:** A non-forced request lets the engine shut down cleanly.

```cpp
#include "HAL/PlatformMisc.h"

FPlatformMisc::RequestExit(false, TEXT("User requested exit"));
```

### GetCPUBrand

```cpp
static FString GetCPUBrand()
```

Returns the CPU brand string.

**Blueprint node:** C++ only

**Gotcha:** The string format depends on the platform.

```cpp
UE_LOG(LogTemp, Log, TEXT("CPU: %s"), *FPlatformMisc::GetCPUBrand());
```

### NumberOfCores

```cpp
static int32 NumberOfCores()
```

Returns the number of hardware CPU cores.

**Blueprint node:** C++ only

**Gotcha:** This is the hardware core count, not necessarily the worker thread count.

```cpp
const int32 Cores = FPlatformMisc::NumberOfCores();
```
