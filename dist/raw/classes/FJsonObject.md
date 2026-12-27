# FJsonObject — Unreal Engine 5.9 Class Reference

> In-memory JSON key-value document node for reading, building, and serializing dynamic JSON payloads in C++.

- **Module:** `Json` (`PublicDependencyModuleNames.Add("Json");`)
- **Include:** `#include "Dom/JsonObject.h"`
- **Category:** HTTP, JSON, WebSockets & File I/O
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FJsonObject/

## Overview

FJsonObject represents a JSON object ({ ... }) in Unreal's Json DOM module. Paired with FJsonSerializer and TJsonReaderFactory / TJsonWriterFactory, it lets you safely inspect dynamic REST payloads, read modding/config files, and build outbound JSON bodies without rigid compile-time structs.

**When to use:** Use FJsonObject when parsing arbitrary or nested JSON APIs; use FJsonObjectConverter when mapping JSON directly into reflected USTRUCTs.

## Key Properties

- `Values` (`TMap<FString, TSharedPtr<FJsonValue>>`): Map of field names to typed JSON values (string, number, bool, array, or nested object).

## Core Functions

### TryGetStringField

```cpp
bool TryGetStringField(FStringView FieldName, FString& OutString) const
```

Safely reads a string field if it exists and is convertible to string, returning false without asserting if missing.

- `FieldName`: JSON property key to look up.
- `OutString`: Receives the parsed string value when true is returned.

**Blueprint node:** N/A (C++ Json module)

**Gotcha:** Prefer TryGet*Field over Get*Field on untrusted network JSON—GetStringField logs warnings/errors when a key is missing.

```cpp
TSharedPtr<FJsonObject> Root;
TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(JsonString);
if (FJsonSerializer::Deserialize(Reader, Root) && Root.IsValid())
{
    FString PlayerName;
    int32 Rank = 0;
    Root->TryGetStringField(TEXT("name"), PlayerName);
    Root->TryGetNumberField(TEXT("rank"), Rank);
}
```

### SetStringField

```cpp
void SetStringField(FString&& FieldName, FString&& StringValue)
```

Assigns or overwrites a string property on the JSON object.

- `FieldName`: JSON key name.
- `StringValue`: String value to store.

**Blueprint node:** N/A (C++ Json module)

**Gotcha:** Pair with SetNumberField, SetBoolField, and SetArrayField to construct outbound payloads before calling FJsonSerializer::Serialize.

```cpp
TSharedRef<FJsonObject> Payload = MakeShared<FJsonObject>();
Payload->SetStringField(TEXT("event"), TEXT("boss_defeated"));
Payload->SetNumberField(TEXT("durationSec"), 142.5);
FString OutJson;
TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&OutJson);
FJsonSerializer::Serialize(Payload, Writer);
```

### TryGetArrayField

```cpp
bool TryGetArrayField(FStringView FieldName, const TArray<TSharedPtr<FJsonValue>>*& OutArray) const
```

Retrieves a pointer to a JSON array field so you can iterate over nested items or objects.

- `FieldName`: JSON array property name.
- `OutArray`: Pointer set to the underlying array of FJsonValue pointers.

**Blueprint node:** N/A (C++ Json module)

**Gotcha:** Always check both the return value and that each element's AsObject() is valid before reading nested properties.

```cpp
const TArray<TSharedPtr<FJsonValue>>* Items = nullptr;
if (Root->TryGetArrayField(TEXT("items"), Items))
{
    for (const TSharedPtr<FJsonValue>& Val : *Items)
    {
        if (const TSharedPtr<FJsonObject>* ItemObj = nullptr; Val->TryGetObject(ItemObj))
        {
            FString Id;
            (*ItemObj)->TryGetStringField(TEXT("id"), Id);
        }
    }
}
```

### HasTypedField

```cpp
template<EJson JsonType> bool HasTypedField(FStringView FieldName) const
```

Checks whether a field exists AND matches a specific JSON value type (String, Number, Boolean, Array, Object).

- `FieldName`: JSON property key to check.

**Blueprint node:** N/A (C++ Json module)

**Gotcha:** Useful when an API can return either null or an object for an optional section.

```cpp
if (Root->HasTypedField<EJson::Object>(TEXT("profile")))
{
    TSharedPtr<FJsonObject> Profile = Root->GetObjectField(TEXT("profile"));
}
```
