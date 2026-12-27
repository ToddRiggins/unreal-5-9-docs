# FJsonObjectConverter — Unreal Engine 5.9 Class Reference

> Zero-boilerplate reflection bridge that automatically converts any Unreal USTRUCT to and from JSON strings.

- **Module:** `JsonUtilities` (`PublicDependencyModuleNames.Add("JsonUtilities");`)
- **Include:** `#include "JsonObjectConverter.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FJsonObjectConverter/

## Overview

FJsonObjectConverter uses Unreal's UPROPERTY reflection system to serialize and deserialize entire USTRUCT hierarchies (including nested structs, TArrays, TMaps, enums, and FNames) in a single function call—eliminating hundreds of lines of manual FJsonObject boilerplate.

**When to use:** Use FJsonObjectConverter whenever your JSON schema maps cleanly to C++ USTRUCTs (save configs, REST DTOs, dialogue tables, or tool exports).

## Core Functions

### UStructToJsonObjectString

```cpp
template<typename InStructType> static bool UStructToJsonObjectString(const InStructType& InStruct, FString& OutJsonString, int64 CheckFlags = 0, int64 SkipFlags = 0, int32 Indent = 0, const CustomExportCallback* ExportCb = nullptr, bool bPrettyPrint = true)
```

Serializes any reflected USTRUCT directly into a formatted or compact JSON string.

- `InStruct`: The USTRUCT instance to serialize.
- `OutJsonString`: Receives the resulting JSON text.
- `bPrettyPrint`: True for human-readable indentation, false for compact wire JSON.

**Blueprint node:** N/A (C++ JsonUtilities module)

**Gotcha:** Only members marked with UPROPERTY() are serialized; plain C++ struct fields without UPROPERTY() are silently skipped.

```cpp
FPlayerLoadoutDTO Loadout;
Loadout.PrimaryWeapon = TEXT("Rifle_MK2");
Loadout.AmmoCount = 90;

FString JsonOut;
FJsonObjectConverter::UStructToJsonObjectString(Loadout, JsonOut, 0, 0, 0, nullptr, false);
```

### JsonObjectStringToUStruct

```cpp
template<typename OutStructType> static bool JsonObjectStringToUStruct(const FString& JsonString, OutStructType* OutStruct, int64 CheckFlags = 0, int64 SkipFlags = 0, const bool bStrictMode = false, FText* OutFailReason = nullptr)
```

Parses a JSON string directly into a reflected USTRUCT instance.

- `JsonString`: Input JSON text.
- `OutStruct`: Pointer to the destination USTRUCT to populate.
- `bStrictMode`: If true, fails when unknown keys or type mismatches appear.

**Blueprint node:** N/A (C++ JsonUtilities module)

**Gotcha:** Field name matching is case-insensitive (camelCase JSON keys like 'ammoCount' automatically bind to PascalCase 'AmmoCount' UPROPERTYs).

```cpp
FPlayerLoadoutDTO ParsedLoadout;
if (FJsonObjectConverter::JsonObjectStringToUStruct(ResponseJson, &ParsedLoadout))
{
    ApplyLoadout(ParsedLoadout);
}
```

### JsonArrayStringToUStruct

```cpp
template<typename OutStructType> static bool JsonArrayStringToUStruct(const FString& JsonString, TArray<OutStructType>* OutStructArray, int64 CheckFlags = 0, int64 SkipFlags = 0, const bool bStrictMode = false)
```

Parses a top-level JSON array ([ {...}, {...} ]) directly into a TArray of reflected USTRUCTs.

- `JsonString`: JSON text starting with '['.
- `OutStructArray`: Destination TArray populated with parsed structs.

**Blueprint node:** N/A (C++ JsonUtilities module)

**Gotcha:** Top-level JSON arrays fail in JsonObjectStringToUStruct; use JsonArrayStringToUStruct for list endpoints.

```cpp
TArray<FLeaderboardRow> Rows;
if (FJsonObjectConverter::JsonArrayStringToUStruct(LeaderboardJson, &Rows))
{
    UpdateLeaderboardUI(Rows);
}
```

### UStructToJsonObject

```cpp
template<typename InStructType> static TSharedPtr<FJsonObject> UStructToJsonObject(const InStructType& InStruct, int64 CheckFlags = 0, int64 SkipFlags = 0)
```

Converts a USTRUCT into a mutable FJsonObject DOM node so you can inject extra dynamic fields before serializing.

- `InStruct`: Reflected USTRUCT instance to convert.

**Blueprint node:** N/A (C++ JsonUtilities module)

**Gotcha:** Great when an API expects a wrapper envelope around your struct without needing a separate wrapper USTRUCT.

```cpp
if (TSharedPtr<FJsonObject> Obj = FJsonObjectConverter::UStructToJsonObject(Loadout))
{
    Obj->SetStringField(TEXT("clientVersion"), TEXT("1.4.2"));
}
```
