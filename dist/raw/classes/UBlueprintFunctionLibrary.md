# UBlueprintFunctionLibrary — Unreal Engine 5.9 Class Reference

> Base class for static C++ utility libraries that expose clean, reusable helper functions to every Blueprint graph in your project.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Kismet/BlueprintFunctionLibrary.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintFunctionLibrary/

## Overview

UBlueprintFunctionLibrary is the standard way to bridge C++ utilities into Blueprint without requiring an actor or component instance. Every static UFUNCTION(BlueprintCallable) or UFUNCTION(BlueprintPure) declared on your subclass becomes globally searchable in Blueprints—just like UGameplayStatics or UKismetMathLibrary.

**When to use:** Subclass UBlueprintFunctionLibrary whenever you write stateless gameplay math, formatting, sorting, or subsystem-lookup helpers that designers should call from any Blueprint.

## Key Lifecycle Events

- `Static UFUNCTIONs only`: Blueprint Function Libraries are never instantiated at runtime; all exposed methods are static.

## Core Functions

### BlueprintCallable static helper (pattern)

```cpp
UFUNCTION(BlueprintCallable, Category = "MyGame|Utils", meta = (WorldContext = "WorldContextObject"))
```

Exposes a static C++ function to Blueprints while automatically receiving the calling Blueprint's WorldContextObject.

- `WorldContextObject`: Hidden Blueprint pin automatically wired by Unreal to the calling graph's context.

**Blueprint node:** Appears as a global node in every Blueprint

**Gotcha:** Always resolve the world with GEngine->GetWorldFromContextObject(WorldContextObject, EGetWorldErrorMode::LogAndReturnNull) and null-check it.

```cpp
UCLASS()
class UMyGameBlueprintLibrary : public UBlueprintFunctionLibrary
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category = "MyGame", meta = (WorldContext = "WorldContextObject"))
    static bool IsMatchInProgress(const UObject* WorldContextObject);
};
```

### BlueprintPure helper (pattern)

```cpp
UFUNCTION(BlueprintPure, Category = "MyGame|Math")
```

Exposes a side-effect-free pure node with no execution pins (evaluated on demand when its output is read).

**Blueprint node:** Green pure node with no exec pins

**Gotcha:** Remember Blueprint re-evaluates pure nodes once for EVERY connected input pin—keep BlueprintPure functions fast and side-effect-free.

```cpp
UFUNCTION(BlueprintPure, Category = "MyGame|UI")
static FText FormatMatchClock(float TotalSeconds)
{
    const int32 Sec = FMath::Max(0, FMath::FloorToInt(TotalSeconds));
    return FText::FromString(FString::Printf(TEXT("%02d:%02d"), Sec / 60, Sec % 60));
}
```

### DefaultToSelf metadata (pattern)

```cpp
UFUNCTION(BlueprintCallable, meta = (DefaultToSelf = "TargetActor"))
```

Automatically binds a pointer parameter to Self inside Blueprint graphs so designers do not have to drag a Self node.

- `TargetActor`: Parameter defaulting to the calling Blueprint actor.

**Blueprint node:** Pin defaults to self automatically

**Gotcha:** Always null-check TargetActor in C++ even with DefaultToSelf, because non-actor Blueprints (like Widgets) can still pass null.

```cpp
UFUNCTION(BlueprintCallable, Category = "MyGame|Combat", meta = (DefaultToSelf = "TargetActor"))
static bool HasStatusTag(AActor* TargetActor, FGameplayTag Tag);
```

### ExpandEnumAsExecs metadata (pattern)

```cpp
UFUNCTION(BlueprintCallable, meta = (ExpandEnumAsExecs = "OutBranches"))
```

Turns an output UENUM parameter into multiple named execution output pins (like Success / Failure) directly on the Blueprint node.

- `OutBranches`: Output enum reference expanded into execution pins.

**Blueprint node:** Multi-pin branch node in Blueprint

**Gotcha:** This eliminates repetitive Branch nodes in designer graphs when a C++ lookup can succeed, fail, or be on cooldown.

```cpp
UFUNCTION(BlueprintCallable, Category = "MyGame|Combat", meta = (ExpandEnumAsExecs = "OutResult"))
static void TrySpendMana(AActor* Caster, float Cost, EManaSpendResult& OutResult);
```
