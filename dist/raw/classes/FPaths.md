# FPaths — Unreal Engine 5.9 Class Reference

> Cross-platform path builder and directory resolver for Project, Saved, Content, Config, and Plugin folders.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/Paths.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FPaths/

## Overview

FPaths provides static methods for resolving Unreal's standard directories (ProjectDir, ProjectContentDir, ProjectSavedDir, ProjectConfigDir) and safely joining, normalizing, and inspecting file paths across Windows, Linux, macOS, and consoles—eliminating hardcoded slashes and drive letters.

**When to use:** Use FPaths whenever constructing file paths for FFileHelper, config files, screenshots, logs, or editor utilities.

## Core Functions

### ProjectSavedDir

```cpp
static FString ProjectSavedDir()
```

Returns the writable Saved/ directory for logs, screenshots, user configs, and local caches.

**Blueprint node:** Project Saved Dir (UBlueprintPathsLibrary)

**Gotcha:** Always write runtime user data under ProjectSavedDir() (or ProjectUserDir()), never inside ProjectContentDir() which is read-only in packaged builds.

```cpp
const FString SavePath = FPaths::Combine(FPaths::ProjectSavedDir(), TEXT("Replays"), TEXT("LastMatch.json"));
```

### Combine

```cpp
template<typename... PathTypes> static FString Combine(PathTypes&&... InPaths)
```

Joins any number of path segments with normalized forward slashes, preventing duplicate or missing separators.

- `InPaths`: Two or more path segments (FString or TCHAR*).

**Blueprint node:** Combine (UBlueprintPathsLibrary)

**Gotcha:** Prefer FPaths::Combine(...) or the / operator on FString over manual string concatenation with \.

```cpp
const FString FullPath = FPaths::Combine(FPaths::ProjectContentDir(), TEXT("Data"), TEXT("Items.csv"));
```

### FileExists

```cpp
static bool FileExists(const FString& InPath)
```

Returns true if a file exists at the specified path on disk or in mounted pak files.

- `InPath`: File path to test.

**Blueprint node:** File Exists (UBlueprintPathsLibrary)

**Gotcha:** Avoid calling FileExists in tight per-frame loops; disk stat calls can hitch frame pacing.

```cpp
const FString OverridePath = FPaths::Combine(FPaths::ProjectSavedDir(), TEXT("Config/Override.json"));
if (FPaths::FileExists(OverridePath))
{
    LoadOverrideFile(OverridePath);
}
```

### ConvertRelativePathToFull

```cpp
static FString ConvertRelativePathToFull(const FString& InPath)
```

Expands a relative Unreal path (like ../../../MyGame/Saved/...) into a clean absolute filesystem path.

- `InPath`: Relative or partially normalized path.

**Blueprint node:** Convert Relative Path to Full

**Gotcha:** Essential when passing Unreal file paths to external OS processes, Python scripts, or third-party C++ libraries.

```cpp
const FString AbsSaved = FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir());
UE_LOG(LogTemp, Log, TEXT("Saved folder: %s"), *AbsSaved);
```
