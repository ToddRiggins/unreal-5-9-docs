# IPlatformFile — Unreal Engine 5.9 Class Reference

> Low-level file system interface for checking, deleting, and creating files and directories.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "GenericPlatform/GenericPlatformFile.h"`
- **Category:** Editor Tooling, Modules & Platform I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/IPlatformFile/

## Overview

IPlatformFile is the abstract file API used by the engine. It can test whether files exist, create directory trees, delete files, and open file handles. The instance from FPlatformFileManager may be a wrapper, so behavior can include pak files.

**When to use:** Use IPlatformFile for directory operations or file handles. Use FFileHelper when you just need to read or write a whole file.

## Core Functions

### FileExists

```cpp
bool FileExists(const TCHAR* Filename)
```

Returns whether a file exists.

- `Filename (const TCHAR*)`: File path to test.

**Blueprint node:** C++ only

**Gotcha:** Use DirectoryExists for directories.

```cpp
#include "GenericPlatform/GenericPlatformFile.h"
#include "HAL/PlatformFileManager.h"

IPlatformFile& Files = FPlatformFileManager::Get().GetPlatformFile();
if (Files.FileExists(*SavePath))
{
    // The file exists.
}
```

### CreateDirectoryTree

```cpp
virtual bool CreateDirectoryTree(const TCHAR* Directory)
```

Creates a directory and any missing parent directories.

- `Directory (const TCHAR*)`: Directory path to create.

**Blueprint node:** C++ only

**Gotcha:** Returns false if the directory could not be created.

```cpp
Files.CreateDirectoryTree(*DirectoryPath);
```

### DeleteFile

```cpp
bool DeleteFile(const TCHAR* Filename)
```

Deletes a file.

- `Filename (const TCHAR*)`: File to delete.

**Blueprint node:** C++ only

**Gotcha:** The file is deleted directly.

```cpp
Files.DeleteFile(*TempPath);
```
