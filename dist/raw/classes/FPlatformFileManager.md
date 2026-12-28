# FPlatformFileManager — Unreal Engine 5.9 Class Reference

> Singleton that owns the chain of IPlatformFile layers, including the physical file system and wrappers such as pak files.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "HAL/PlatformFileManager.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FPlatformFileManager/

## Overview

FPlatformFileManager provides the current topmost IPlatformFile and the physical platform file. File wrappers can be inserted so reads go through pak files or other layers before reaching disk. Simple file IO often uses FFileHelper, which goes through this stack.

**When to use:** Use FPlatformFileManager when you need the low-level file interface or want to insert a file wrapper. Use FFileHelper to load or save a whole file.

## Core Functions

### Get

```cpp
static FPlatformFileManager& Get()
```

Returns the platform file manager singleton.

**Blueprint node:** C++ only

**Gotcha:** Available after core initialization.

```cpp
#include "HAL/PlatformFileManager.h"

FPlatformFileManager& FileManager = FPlatformFileManager::Get();
```

### GetPlatformFile

```cpp
IPlatformFile& GetPlatformFile()
```

Returns the topmost platform file, which may wrap the physical file system.

**Blueprint node:** C++ only

**Gotcha:** Use GetPlatformPhysical to bypass wrappers and use the physical disk layer.

```cpp
IPlatformFile& PlatformFile = FPlatformFileManager::Get().GetPlatformFile();
```

### GetPlatformPhysical

```cpp
IPlatformFile& GetPlatformPhysical()
```

Returns the physical platform file underneath wrappers.

**Blueprint node:** C++ only

**Gotcha:** Physical paths can differ from paths served by pak files.

```cpp
IPlatformFile& Physical = FPlatformFileManager::Get().GetPlatformPhysical();
```
