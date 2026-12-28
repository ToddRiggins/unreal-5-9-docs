# UFunction — Unreal Engine 5.9 Class Reference

> Reflected descriptor for a C++ UFUNCTION or Blueprint function/event, storing parameter metadata and either a native thunk or Blueprint bytecode.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Class.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFunction/

## Overview

UFunction is how Unreal represents callable functions in the reflection system. For C++ UFUNCTIONs, UHT generates a native thunk pointer so the Blueprint VM can unpack parameters and call your compiled C++ code. For Blueprint functions and events, the Blueprint compiler stores executable VM bytecode directly inside the UFunction Script array.

**When to use:** Use UFunction when writing editor tools, reflection-driven systems, dynamic delegate bindings, or debugging how the Blueprint VM invokes native or scripted functions.

## Key Properties

- `FunctionFlags` (`EFunctionFlags`): Flags such as FUNC_BlueprintCallable, FUNC_Native, FUNC_BlueprintEvent, or FUNC_Net.
- `NumParms` (`uint8`): Number of reflected parameters (including return value).

## Core Functions

### HasAnyFunctionFlags

```cpp
bool HasAnyFunctionFlags(EFunctionFlags FlagsToCheck) const
```

Tests whether the function carries any of the specified reflection flags (such as FUNC_Native or FUNC_BlueprintEvent).

- `FlagsToCheck (EFunctionFlags)`: Bitmask of EFunctionFlags to test.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** A BlueprintNativeEvent has both FUNC_Native and FUNC_BlueprintEvent set on the base C++ UFunction.

```cpp
if (UFunction* Fn = MyActor->FindFunction(TEXT("OnDamaged")))
{
    const bool bIsNative = Fn->HasAnyFunctionFlags(FUNC_Native);
    UE_LOG(LogTemp, Log, TEXT("OnDamaged native=%s"), bIsNative ? TEXT("true") : TEXT("false"));
}
```

### GetReturnProperty

```cpp
FProperty* GetReturnProperty() const
```

Returns the reflected FProperty describing the function return value, or nullptr for void functions.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** Out-parameters passed by non-const reference are marked CPF_OutParm rather than CPF_ReturnParm.

```cpp
if (UFunction* Fn = ActorClass->FindFunctionByName(TEXT("GetHealth")))
{
    if (FProperty* RetProp = Fn->GetReturnProperty())
    {
        UE_LOG(LogTemp, Log, TEXT("Returns: %s"), *RetProp->GetCPPType());
    }
}
```

### FindPropertyByName

```cpp
FProperty* FindPropertyByName(FName InName) const
```

Finds a parameter or local variable property inside the function frame by name.

- `InName (FName)`: Parameter name as declared in C++ or Blueprint.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** Parameter names match the C++ declaration or Blueprint pin name and are case-insensitive as FNames.

```cpp
if (UFunction* Fn = ActorClass->FindFunctionByName(TEXT("ApplyDamage")))
{
    const bool bHasAmount = Fn->FindPropertyByName(TEXT("Amount")) != nullptr;
    UE_LOG(LogTemp, Log, TEXT("Has Amount param: %d"), bHasAmount);
}
```

### GetNativeFunc

```cpp
FNativeFuncPtr GetNativeFunc() const
```

Returns the C++ thunk function pointer executed when the Blueprint VM invokes this UFunction.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** For pure Blueprint functions, the native pointer points to UObject::ProcessInternal, which runs the Blueprint VM interpreter.

```cpp
if (UFunction* Fn = Target->FindFunction(TEXT("ComputeScore")))
{
    const bool bHasNativeThunk = Fn->GetNativeFunc() != &UObject::ProcessInternal;
    UE_LOG(LogTemp, Log, TEXT("Uses native C++ thunk: %d"), bHasNativeThunk);
}
```
