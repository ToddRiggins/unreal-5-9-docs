# FFileHelper — Unreal Engine 5.9 Class Reference

> High-level static helper for reading and writing text files, line arrays, and raw binary byte buffers in one call.

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/FileHelper.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FFileHelper/

## Overview

FFileHelper wraps Unreal's cross-platform IFileManager and IPlatformFile into simple one-line static functions for loading or saving strings, line lists, and byte arrays. It automatically handles UTF-8 / UTF-16 BOM detection and atomic temp-file writes when configured.

**When to use:** Use FFileHelper for reading/writing JSON files, CSV exports, mod scripts, debug dumps, or small binary caches; use USaveGame for standard player save slots.

## Core Functions

### LoadFileToString

```cpp
static bool LoadFileToString(FString& Result, const TCHAR* Filename, EHashOptions VerifyFlags = EHashOptions::None, uint32 ReadFlags = 0)
```

Reads an entire text file from disk into an FString with automatic encoding detection.

- `Result`: Output FString receiving the file contents.
- `Filename`: Absolute or project-relative file path (combine with FPaths).

**Blueprint node:** N/A (C++ Core helper)

**Gotcha:** In packaged builds, files inside Content/ are usually packed into .pak files—keep loose user-editable files under FPaths::ProjectSavedDir().

```cpp
const FString Path = FPaths::ProjectSavedDir() / TEXT("Config/CustomSettings.json");
FString FileText;
if (FFileHelper::LoadFileToString(FileText, *Path))
{
    UE_LOG(LogTemp, Log, TEXT("Loaded %d chars from %s"), FileText.Len(), *Path);
}
```

### SaveStringToFile

```cpp
static bool SaveStringToFile(FStringView String, const TCHAR* Filename, EEncodingOptions EncodingOptions = EEncodingOptions::AutoDetect, IFileManager* FileManager = &IFileManager::Get(), uint32 WriteFlags = 0)
```

Writes an FString to disk, automatically creating missing parent directories.

- `String`: Text content to write.
- `Filename`: Destination file path.
- `EncodingOptions`: Pass EEncodingOptions::ForceUTF8WithoutBOM for clean JSON/web interoperability.

**Blueprint node:** N/A (C++ Core helper)

**Gotcha:** Default AutoDetect writes UTF-16 if the string contains any non-ASCII character! Pass ForceUTF8WithoutBOM when writing JSON or CSV files.

```cpp
const FString Path = FPaths::ProjectSavedDir() / TEXT("Exports/MatchSummary.json");
FFileHelper::SaveStringToFile(
    JsonString,
    *Path,
    FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
```

### LoadFileToArray

```cpp
static bool LoadFileToArray(TArray<uint8>& Result, const TCHAR* Filename, uint32 Flags = 0)
```

Loads a binary file directly into a TArray<uint8> byte buffer.

- `Result`: Output byte array.
- `Filename`: Path to the binary file.

**Blueprint node:** N/A (C++ Core helper)

**Gotcha:** Avoid loading multi-hundred-megabyte files on the game thread—dispatch large binary reads onto an async task.

```cpp
TArray<uint8> RawBytes;
if (FFileHelper::LoadFileToArray(RawBytes, *FilePath))
{
    UE_LOG(LogTemp, Log, TEXT("Read %d bytes"), RawBytes.Num());
}
```

### SaveArrayToFile

```cpp
static bool SaveArrayToFile(TArrayView<const uint8> Array, const TCHAR* Filename, IFileManager* FileManager = &IFileManager::Get(), uint32 WriteFlags = 0)
```

Writes a raw byte buffer to disk cleanly across Windows, macOS, Linux, and consoles.

- `Array`: Byte view or TArray<uint8> to save.
- `Filename`: Destination file path.

**Blueprint node:** N/A (C++ Core helper)

**Gotcha:** Check the bool return value—disk-full or read-only directory errors return false rather than throwing exceptions.

```cpp
const FString OutPath = FPaths::ProjectSavedDir() / TEXT("Cache/Chunk_0_0.bin");
if (!FFileHelper::SaveArrayToFile(CompressedBytes, *OutPath))
{
    UE_LOG(LogTemp, Error, TEXT("Failed writing %s"), *OutPath);
}
```
