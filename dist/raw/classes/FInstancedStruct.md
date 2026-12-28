# FInstancedStruct — Unreal Engine 5.9 Class Reference

> Holds one struct value of any USTRUCT type chosen at runtime, like an instanced UObject property but for structs.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "StructUtils/InstancedStruct.h"`
- **Category:** C++ Async, Threading & Asset Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInstancedStruct/

## Overview

FInstancedStruct stores a struct type (UScriptStruct) plus a copy of that struct's data. It lets a single property or array hold different struct types, for example different event payloads, ability parameters, or StateTree data. In UE 5.5 the StructUtils plugin types moved into the CoreUObject module, so in UE 5.9 FInstancedStruct lives in CoreUObject and you include "StructUtils/InstancedStruct.h" without adding a StructUtils module to Build.cs. It is Blueprint-visible (BlueprintType) and supports serialization and replication.

**When to use:** Use FInstancedStruct when you need polymorphic data without UObject allocation: gameplay event payloads, data-driven configuration rows, or custom StateTree/Mass data.

## Key Properties

- `ScriptStruct` (`TObjectPtr<const UScriptStruct>`): The type of struct currently stored.
- `StructMemory` (`uint8*`): Memory holding the stored struct value.

## Core Functions

### InitializeAs

```cpp
template<typename T, typename... TArgs> T& InitializeAs(TArgs&&... InArgs)
```

Sets the stored type to T and constructs it with the given arguments.

- `InArgs (TArgs&&...)`: Arguments forwarded to T's constructor.

**Blueprint node:** C++ only (Blueprint: Make Instanced Struct)

**Gotcha:** T must be a USTRUCT.

```cpp
#include "StructUtils/InstancedStruct.h"

USTRUCT(BlueprintType)
struct FDamagePayload
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float Amount = 0.f;
};

FInstancedStruct Payload;
Payload.InitializeAs<FDamagePayload>();
Payload.GetMutable<FDamagePayload>().Amount = 25.f;
```

### GetPtr

```cpp
template<typename T> const T* GetPtr() const
```

Returns a pointer to the stored struct if it is of type T (or derived), otherwise nullptr.

**Blueprint node:** C++ only (Blueprint: Get Instanced Struct Value)

**Gotcha:** Always check for nullptr before dereferencing.

```cpp
if (const FDamagePayload* Damage = Payload.GetPtr<FDamagePayload>())
{
    ApplyDamage(Damage->Amount);
}
```

### GetScriptStruct

```cpp
const UScriptStruct* GetScriptStruct() const
```

Returns the type of the stored struct, or nullptr if empty.

**Blueprint node:** C++ only

**Gotcha:** Compare against T::StaticStruct() to branch on payload type.

```cpp
if (Payload.GetScriptStruct() == FDamagePayload::StaticStruct())
{
    HandleDamage(Payload.Get<FDamagePayload>());
}
```

### Make

```cpp
template<typename T> static FInstancedStruct Make(const T& Struct)
```

Creates a new FInstancedStruct containing a copy of the given struct.

- `Struct (const T&)`: Struct value to copy in.

**Blueprint node:** Make Instanced Struct

**Gotcha:** Make copies the value; later changes to the original are not reflected.

```cpp
FDamagePayload Hit;
Hit.Amount = 10.f;
FInstancedStruct Payload = FInstancedStruct::Make(Hit);
```
