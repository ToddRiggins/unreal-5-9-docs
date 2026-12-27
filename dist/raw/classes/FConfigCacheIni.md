# FConfigCacheIni — Unreal Engine 5.9 Class Reference

> Engine configuration manager (GConfig) for reading and writing DefaultGame.ini, GameUserSettings.ini, and custom .ini hierarchies.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/ConfigCacheIni.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FConfigCacheIni/

## Overview

FConfigCacheIni is the backing class behind Unreal's global GConfig pointer. It merges layered .ini files (Base -> Default -> Platform -> Saved/User) and lets you read or persist key-value settings across Engine, Game, Input, and custom configuration files.

**When to use:** Use GConfig (FConfigCacheIni) to read project .ini settings or persist lightweight key-value configuration outside of UCLASS(Config=...) properties.

## Core Functions

### GetString

```cpp
bool GetString(const TCHAR* Section, const TCHAR* Key, FString& Value, const FString& Filename)
```

Reads a string value from a section and key inside a loaded .ini hierarchy (such as GGameIni or GEngineIni).

- `Section`: INI section header without brackets (e.g., /Script/MyGame.MySettings).
- `Key`: Key name inside the section.
- `Value`: Output FString populated if found.
- `Filename`: Target ini constant like GGameIni, GEngineIni, or GGameUserSettingsIni.

**Blueprint node:** N/A (C++ Core config)

**Gotcha:** Always verify GConfig != nullptr during very early startup, and pass the global GGameIni / GEngineIni constants rather than raw filenames.

```cpp
FString ApiBaseUrl = TEXT("https://fallback.example.com");
if (GConfig)
{
    GConfig->GetString(TEXT("/Script/MyGame.BackendSettings"), TEXT("ApiBaseUrl"), ApiBaseUrl, GGameIni);
}
```

### SetString

```cpp
void SetString(const TCHAR* Section, const TCHAR* Key, const TCHAR* Value, const FString& Filename)
```

Writes or updates a string value in the in-memory config cache for the specified .ini file.

- `Section`: INI section name.
- `Key`: Key name.
- `Value`: New string value.
- `Filename`: Target ini file (typically GGameUserSettingsIni for runtime user prefs).

**Blueprint node:** N/A (C++ Core config)

**Gotcha:** SetString only updates memory—you MUST call GConfig->Flush(false, Filename) to write changes to disk!

```cpp
if (GConfig)
{
    GConfig->SetString(TEXT("MyGame.Preferences"), TEXT("LastServerRegion"), TEXT("us-central"), GGameUserSettingsIni);
    GConfig->Flush(false, GGameUserSettingsIni);
}
```

### GetInt

```cpp
bool GetInt(const TCHAR* Section, const TCHAR* Key, int32& Value, const FString& Filename)
```

Reads an integer setting from the specified .ini section and key.

- `Section`: INI section name.
- `Key`: Key name.
- `Value`: Output int32 value if present.
- `Filename`: Target ini file constant.

**Blueprint node:** N/A (C++ Core config)

**Gotcha:** Initialize Value with your fallback default before calling GetInt so missing keys keep a safe value.

```cpp
int32 MaxRagdolls = 12;
if (GConfig)
{
    GConfig->GetInt(TEXT("MyGame.Performance"), TEXT("MaxActiveRagdolls"), MaxRagdolls, GGameIni);
}
```

### Flush

```cpp
void Flush(bool bRemoveFromCache, const FString& Filename = TEXT(""))
```

Writes pending in-memory .ini edits to disk, optionally evicting the file from the cache.

- `bRemoveFromCache`: Pass false to keep the file cached after saving.
- `Filename`: Specific ini file to flush, or empty string to flush all dirty files.

**Blueprint node:** N/A (C++ Core config)

**Gotcha:** Pass the specific Filename (like GGameUserSettingsIni) rather than flushing every ini file unnecessarily.

```cpp
GConfig->Flush(false, GGameUserSettingsIni);
```
