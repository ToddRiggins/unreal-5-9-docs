---
title: "Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT"
description: "Learn how Unreal Header Tool turns UCLASS, UPROPERTY, UFUNCTION, USTRUCT, and UENUM declarations into editor, Blueprint, replication, and runtime reflection features."
section: cpp
order: 2
level: Intermediate
tags: [cpp, reflection, uht, uproperty, ufunction]
updated: "2026-12-28"
official:
  - title: "Programming with C++ in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine?application_version=5.9"
  - title: "Interfaces in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9"
---

Plain C++ classes are invisible to Unreal Engine: the editor cannot show their properties, the garbage collector cannot see the objects they reference, Blueprint cannot call their methods, and the network layer cannot replicate their fields. Unreal's reflection system bridges that gap. Macros such as `UCLASS`, `UPROPERTY`, and `UFUNCTION` feed Unreal Header Tool (UHT), which generates registration and glue code before the C++ compiler runs.

UHT parses reflected headers, validates specifiers, and writes a `.generated.h` and `.gen.cpp` for each header. That generated code implements `StaticClass()`, property metadata, serialization, GC references, Blueprint-callable thunks, RPC plumbing, and `FObjectInitializer` constructors. If UHT rejects a header, compilation stops before your own C++ errors are reported.

## How UHT processes a header

```cpp
#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "HealthComponent.generated.h"   // always last

UCLASS(BlueprintType, meta = (BlueprintSpawnableComponent))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    // Reflected members...
};
```

- The generated header is named after the **header file**, not the class, and must be the final `#include`.
- `GENERATED_BODY()` sits first in the class body and expands to generated constructors, `StaticClass()`, and type traits. It does not add `public:`, so add access labels yourself.
- `GENERATED_UCLASS_BODY()` is the legacy form: it generates a `public:` section and a constructor taking `const FObjectInitializer&`. Do not mix it with `GENERATED_BODY()`; new 5.9 code uses `GENERATED_BODY()` with an explicit constructor.
- `MYGAME_API` is the module export macro (`<MODULENAME>_API`, uppercased). Classes called from other modules need it or `MinimalAPI`; classes used only inside their module do not strictly need it.

Generated files live under `Intermediate/Build/...`, not beside your source. Do not edit, include directly, or commit them.

## UCLASS specifiers

| Specifier | Effect |
|---|---|
| `BlueprintType` | Allows the class as a variable type in Blueprints |
| `Blueprintable` | Allows Blueprints to derive from the class |
| `Abstract` | Base class that cannot be placed or spawned directly; Blueprint children are allowed |
| `MinimalAPI` | Exports only type information, not all functions. Other modules can cast to it and call inline functions; non-inline calls need an exported API |
| `meta=(BlueprintSpawnableComponent)` | Makes a `UActorComponent` subclass appear in the Add Component menu |
| `meta=(DisplayName="...")` | Overrides the name shown in the editor and Blueprint menus |

`Abstract, Blueprintable` fits a base class; `meta` is read by the editor and code generation rather than changing the binary.

## UPROPERTY specifiers

| Specifier | Meaning |
|---|---|
| `EditAnywhere` | Editable on class defaults and placed instances |
| `EditDefaultsOnly` / `EditInstanceOnly` | Editable only on defaults or only on instances |
| `VisibleAnywhere` | Read-only in the Details panel |
| `BlueprintReadWrite` / `BlueprintReadOnly` | Creates Blueprint Get/Set nodes, or only a Get node |
| `Category = "Health"` | Groups the property in Details and Blueprint menus |
| `Replicated` / `ReplicatedUsing = OnRep_Foo` | Replicates from server to clients; `ReplicatedUsing` also calls the named RepNotify `UFUNCTION` |
| `Transient` | Skipped when saving or serializing; for caches and runtime state |
| `SaveGame` | Marks the property for archives serializing with `ArIsSaveGame`. `USaveGame` objects saved through `UGameplayStatics` serialize their reflected non-transient fields even without it |
| `meta=(ClampMin="0.0", ClampMax="100.0")` | Constrains numeric input in the Details panel; `UIMin`/`UIMax` only change the slider range |
| `meta=(AllowPrivateAccess="true")` | Allows `BlueprintReadWrite`/`BlueprintReadOnly` on a `private` member |

Two rules prevent most mistakes: reflected `UObject` pointers must be wrapped in `UPROPERTY()` and should use `TObjectPtr<T>`; and `BlueprintReadWrite`/`BlueprintReadOnly` on a private member needs `meta=(AllowPrivateAccess="true")`. Protected members work without it.

## UFUNCTION specifiers

| Specifier | Effect |
|---|---|
| `BlueprintCallable` | Adds an exec node in Blueprint |
| `BlueprintPure` | Adds a pure node with no exec pins and no side effects; implies `BlueprintCallable` and must not be combined with it |
| `BlueprintNativeEvent` | Overridable event with a C++ default in `FunctionName_Implementation`; Blueprint subclasses may override it |
| `BlueprintImplementableEvent` | Event implemented only in Blueprint; C++ may call it but must not define it. Return type must be `void` |
| `Server`, `Client`, `NetMulticast` | Marks a Remote Procedure Call; requires a replicated actor (`bReplicates = true`) and correct ownership |
| `Reliable` / `Unreliable` | Delivery guarantee for an RPC; only valid with `Server`, `Client`, or `NetMulticast` |
| `Category = "Combat"` | Groups the function in Blueprint menus |
| `meta=(DisplayName="...")` | Changes the Blueprint node name |

For `BlueprintNativeEvent`, declare the `UFUNCTION` and implement the `_Implementation` suffix:

```cpp
UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Health")
void OnHealthDepleted();
virtual void OnHealthDepleted_Implementation();

void UHealthComponent::OnHealthDepleted_Implementation()
{
    UE_LOG(LogTemp, Log, TEXT("Health depleted"));
}
```

Call `OnHealthDepleted()` from C++; UHT generates the thunk that runs a Blueprint override when present. `BlueprintImplementableEvent` is declared the same way without `_Implementation`; defining it in C++ is a compile or link error.

```blueprint
{
  "id": "exposure",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 84,
  "title": "How UHealthComponent's reflected members appear in Blueprint: BlueprintCallable Apply Heal as a blue exec node, BlueprintPure Get Health Percent as a green node without exec pins, BlueprintNativeEvent On Health Depleted as an overridable event with a Parent call, and BlueprintReadWrite Health and Max Health as Get and Set nodes",
  "caption": "Top (an Actor that owns the component): BlueprintCallable Apply Heal becomes a blue exec node, and BlueprintPure Get Health Percent becomes a green node with no exec pins. Bottom (a Blueprint child of Health Component): the BlueprintNativeEvent On Health Depleted is overridden as an event, and Parent: On Health Depleted runs the C++ _Implementation. BlueprintReadWrite Health and Max Health give Get and SET nodes. A BlueprintImplementableEvent looks the same as an event node, but it has no C++ body for a Parent call to run.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"hc","type":"variable","title":"Health Component","col":0,"row":0,"dy":70,"outputs":["object"]},
    {"id":"heal","type":"function","title":"Apply Heal","subtitle":"Target is Health Component","col":1,"row":0,"inputs":["exec","object:Target","float:Amount=25.0"],"outputs":["exec"]},
    {"id":"pct","type":"pure","title":"Get Health Percent","subtitle":"Target is Health Component","col":1,"row":0,"dy":40,"inputs":["object:Target"],"outputs":["float:Return Value"]},
    {"id":"conv","type":"math","title":"To String","col":2,"row":0,"dy":80,"inputs":["float"],"outputs":["string"]},
    {"id":"ps","type":"function","title":"Print String","subtitle":"Target is Kismet System Library","col":3,"row":0,"inputs":["exec","string:In String"],"outputs":["exec"]},
    {"id":"ev","type":"event","title":"Event On Health Depleted","subtitle":"BlueprintNativeEvent override","col":0,"row":1,"outputs":["exec"]},
    {"id":"par","type":"function","title":"Parent: On Health Depleted","col":1,"row":1,"inputs":["exec"],"outputs":["exec"]},
    {"id":"mh","type":"variable","title":"Max Health","col":1,"row":1,"dy":30,"outputs":["float"]},
    {"id":"set","type":"set","col":2,"row":1,"inputs":["exec","float:Health"],"outputs":["exec","float"]}
  ],
  "links": ["bp -> heal","hc.out -> heal.target","hc.out -> pct.target","heal -> ps","pct.returnvalue -> conv.in","conv.out -> ps.instring","ev -> par","par -> set","mh.out -> set.health"],
  "comments": [
    {"title":"BlueprintCallable · BlueprintPure","nodes":["bp","hc","heal","pct","conv","ps"],"color":"#3d86c6"},
    {"title":"BlueprintNativeEvent · BlueprintReadWrite","nodes":["ev","par","mh","set"],"color":"#d19a2a"}
  ]
}
```

:::warning Renaming reflected members
Blueprint assets and serialized data reference properties and functions by name. Renaming a reflected member without a Core Redirect breaks existing Blueprint children and saved assets.
:::

## A complete reflected component

```cpp
// HealthComponent.h
#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "HealthComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnHealthChanged, float, NewHealth);

UCLASS(BlueprintType, Blueprintable, meta = (BlueprintSpawnableComponent, DisplayName = "Health Component"))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UHealthComponent();

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Health", ReplicatedUsing = OnRep_Health,
        meta = (ClampMin = "0.0", ClampMax = "100.0"))
    float Health = 100.0f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Health", meta = (ClampMin = "0.0"))
    float MaxHealth = 100.0f;

    UPROPERTY(BlueprintAssignable, Category = "Health")
    FOnHealthChanged OnHealthChanged;

    UFUNCTION(BlueprintCallable, Category = "Health")
    void ApplyHeal(float Amount);

    UFUNCTION(BlueprintPure, Category = "Health")
    float GetHealthPercent() const;

    virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
    UFUNCTION()
    void OnRep_Health();
};
```

```cpp
// HealthComponent.cpp
#include "HealthComponent.h"
#include "Net/UnrealNetwork.h"

UHealthComponent::UHealthComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
    SetIsReplicatedByDefault(true);
}

void UHealthComponent::ApplyHeal(float Amount)
{
    Health = FMath::Clamp(Health + Amount, 0.0f, MaxHealth);
    OnHealthChanged.Broadcast(Health);
}

float UHealthComponent::GetHealthPercent() const
{
    return MaxHealth > 0.0f ? Health / MaxHealth : 0.0f;
}

void UHealthComponent::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    DOREPLIFETIME(UHealthComponent, Health);
}

void UHealthComponent::OnRep_Health()
{
    OnHealthChanged.Broadcast(Health);
}
```

The RepNotify function must be a `UFUNCTION` and normally takes no parameters; `"Net/UnrealNetwork.h"` provides `DOREPLIFETIME`.

### Using the component in C++

After rebuilding, construct the component in an actor with `CreateDefaultSubobject<UHealthComponent>(TEXT("Health"))`, call `ApplyHeal` directly, and bind listeners to `OnHealthChanged` with `AddDynamic`. `OnHealthChanged` is also a dynamic multicast delegate usable as an event property.

### In the editor

Select an actor that owns the component or open its Blueprint. **Health** appears under the Health category in Details; **Health** is clamped 0–100 and **Max Health** stays at or above 0. The component appears in **Add Component** as **Health Component**, and **On Health Changed** is listed under Events.

### Using the component in Blueprint

`ApplyHeal` is an exec node, `GetHealthPercent` is a pure node, and **On Health Changed** is an assignable event dispatcher. Blueprint children can read or write both properties.

## USTRUCT, UENUM, and UINTERFACE

```cpp
class UTexture2D;

USTRUCT(BlueprintType)
struct MYGAME_API FItemStack
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Item")
    FName ItemId = NAME_None;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Item", meta = (ClampMin = "0"))
    int32 Count = 1;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Item")
    TObjectPtr<UTexture2D> Icon;
};

UENUM(BlueprintType)
enum class EWeaponState : uint8
{
    Idle       UMETA(DisplayName = "Idle"),
    Firing     UMETA(DisplayName = "Firing"),
    Reloading  UMETA(DisplayName = "Reloading"),
    Hidden     UMETA(Hidden)
};
```

`USTRUCT` values can appear in `UPROPERTY` declarations, Blueprint pins, and replication; their `TObjectPtr` fields are tracked by GC. `UENUM(BlueprintType)` enums **must** use `uint8` as the underlying type and should be `enum class`; `UMETA` sets display names, tooltips, and visibility.

An interface uses `UINTERFACE` on an empty `U`-prefixed class and declares functions on an `I`-prefixed class. Interfaces cannot contain `UPROPERTY` members. The full `BlueprintNativeEvent` and `Execute_` pattern is on [Delegates, Interfaces & Subsystems](doc/cpp/delegates-interfaces).

## Reflection at runtime

Every `UObject` carries a `UClass` that describes its properties, functions, and Class Default Object (CDO).

```cpp
void AMySpawner::InspectClass()
{
    UClass* Class = AProjectile::StaticClass();
    AProjectile* CDO = Class->GetDefaultObject<AProjectile>();
    UE_LOG(LogTemp, Log, TEXT("Default speed: %.0f"), CDO->InitialSpeed);

    if (AActor* Target = FindTarget(); Target && Target->IsA<APawn>())
    {
        APawn* Pawn = Cast<APawn>(Target);
        // Use Pawn...
    }

    TSubclassOf<AProjectile> ClassToSpawn = AProjectile::StaticClass();
    GetWorld()->SpawnActor<AProjectile>(ClassToSpawn, GetActorTransform());
}
```

| API | Use |
|---|---|
| `T::StaticClass()` / `Obj->GetClass()` | Class for a type or a live instance |
| `IsA<T>()` / `Cast<T>()` / `CastChecked<T>()` | Runtime type checks and checked casts |
| `TSubclassOf<T>` | Stores a `UClass*` constrained to `T`; ideal for `UPROPERTY(EditAnywhere)` class pickers |
| `UClass::GetDefaultObject<T>()` | Returns the CDO holding class default values |
| `Obj->FindFunction(FName)` | Looks up a reflected function by name, returning `nullptr` if absent; prefer direct calls or delegates |
| `NewObject<T>(Outer)` | Creates a `UObject` at runtime with an outer |

`Cast<T>()` follows reflected inheritance. `Cast<IInterface>` only works for C++ interface implementations; Blueprint-only implementers return null, so use `Execute_` wrappers for those.

## Migrating Logic from Blueprint to C++

As a prototype grows, some Blueprint logic becomes easier to maintain, faster, or safer in C++. Migration does not mean rewriting the whole asset: the usual result is a C++ parent class that holds the core logic, with the original Blueprint kept as its child for meshes, effects, sounds, and designer-tuned defaults.

### When to migrate

- **Hot per-frame logic:** large loops or heavy math running on **Event Tick** or called many times per frame.
- **Large data work:** sorting, filtering, or searching big arrays, or complex algorithms that are hard to read as graphs.
- **Complex replication:** multiplayer rules, RPCs, and replicated state that need precise ordering and authority checks.
- **Merge-conflict pain:** several people editing the same binary Blueprint, which cannot be text-merged, or logic that needs code review and search.
- **Reuse from C++:** systems that other C++ code must call directly.

Leave event-driven glue, UI, asset references, and tuning in Blueprint.

### Step-by-step migration

:::steps
1. **Create a C++ parent class matching the Blueprint's current parent.** If the Blueprint derives from `Actor`, create a C++ class derived from `AActor`; match `ACharacter`, `APawn`, `UActorComponent`, and so on. Use **Tools → New C++ Class** in the editor.
2. **Port the variables and functions to C++.** Declare each migrated variable as a `UPROPERTY` (for example `UPROPERTY(EditAnywhere, BlueprintReadWrite)` for values designers tune) and each function as a `UFUNCTION` (`BlueprintCallable` for functions Blueprints call). Keep visual and audio reactions in Blueprint by declaring `UFUNCTION(BlueprintImplementableEvent)` hooks that C++ calls at the right moment.
3. **Compile the C++ class** (build from your IDE, or use Live Coding for supported changes) so the new class appears in the editor.
4. **Reparent the existing Blueprint.** Open it, click **Class Settings**, and under **Class Options** set **Parent Class** to the new C++ class. Compile the Blueprint. **Name-collision tip:** a Blueprint variable or function with the same name as a C++ member cannot coexist cleanly and may shadow or conflict with it. Rename or delete the old Blueprint copies before reparenting, or right after if the compiler reports a conflict, so the child uses the C++ members.
5. **Delete the migrated Blueprint nodes** and rewire the remaining graph to the inherited C++ functions and variables. Keep the child Blueprint's meshes, VFX, sounds, and designer-tuned defaults, implement the `BlueprintImplementableEvent` hooks for effects, then verify behavior in PIE.
:::

### Example: a pickup counter

Before migration, `BP_PickupCounter` (parent `Actor`) keeps a `PickupCount` variable and, on overlap, adds one and plays a sound. After migration, the counting logic lives in C++ and the sound stays in the child Blueprint.

#### The C++ way

**`PickupCounterBase.h`**

```cpp
// PickupCounterBase.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "PickupCounterBase.generated.h"

UCLASS()
class APickupCounterBase : public AActor
{
    GENERATED_BODY()

public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Pickup")
    int32 PickupCount = 0;

    UFUNCTION(BlueprintCallable, Category = "Pickup")
    void AddPickup(int32 Amount = 1);

    // Implemented in the child Blueprint: play the sound, spawn the effect.
    UFUNCTION(BlueprintImplementableEvent, Category = "Pickup")
    void OnPickupAdded(int32 NewCount);
};
```

**`PickupCounterBase.cpp`**

```cpp
// PickupCounterBase.cpp
#include "PickupCounterBase.h"

void APickupCounterBase::AddPickup(int32 Amount)
{
    PickupCount += Amount;
    OnPickupAdded(PickupCount);
}
```

#### The Blueprint way

After reparenting `BP_PickupCounter` to `PickupCounterBase`:

1. The overlap event calls **Add Pickup** (the inherited `BlueprintCallable` function) instead of the old Blueprint math nodes.
2. **Event On Pickup Added** (the `BlueprintImplementableEvent`) plays the pickup sound and spawns the effect, using the `New Count` value if needed.
3. `Pickup Count` appears as an inherited variable, so Class Defaults and placed instances can still tune its starting value.

If the old Blueprint `PickupCount` variable still exists, delete it so it does not collide with the inherited C++ property. Keeping the same names is fine once the Blueprint copies are gone, and it means existing references to those names keep working.

For interfaces shared between C++ and Blueprints, see [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) and [Hands-On: A Reusable Interaction System](doc:blueprints/hands-on-interaction). For the reflection macros used above, see [UFUNCTION specifiers](#ufunction-specifiers) and [UPROPERTY specifiers](#uproperty-specifiers).

## Debugging UHT errors

UHT runs before the C++ compiler. Fix UHT errors first; compiler errors often disappear with them.

| Message | Cause | Fix |
|---|---|---|
| `Cannot open include file: 'MyClass.generated.h'` | Header not processed, wrong filename, or stale build | Match header and include names; rebuild with the editor closed |
| `'MyClass.generated.h' must be the last include` | Another include follows it | Move it to the end of the include block |
| `Unrecognized type 'UMyType'` | Reflected member uses a type UHT cannot resolve | Include or forward-declare it before the generated include |
| `Expected GENERATED_BODY` | Macro omitted or misspelled | Add `GENERATED_BODY()` first in the class body |
| `BlueprintReadWrite should not be used on private members` | Private `UPROPERTY` exposed to Blueprint | Move it to `protected`/`public` or add `meta=(AllowPrivateAccess="true")` |
| `Specifier ... is not allowed` | Wrong specifier for the macro, or `BlueprintPure` combined with `BlueprintCallable` | Use the specifier set that belongs to the macro |
| `UENUM must be uint8` | Blueprint enum has another underlying type | Declare `enum class EMyEnum : uint8` |

## Pitfalls to remember

- Reflected pointers without `UPROPERTY()` are invisible to GC. Use `TObjectPtr<T>` inside `UPROPERTY()`.
- `EditAnywhere` does not imply Blueprint access; `BlueprintReadWrite` does not imply Details visibility. Combine what you need.
- Do not put side effects in `BlueprintPure` functions; Blueprint may evaluate pure nodes more than once.
- `BlueprintImplementableEvent` has no C++ implementation; `BlueprintNativeEvent` needs a C++ `_Implementation`.
- RPCs need a replicated actor and correct ownership; a `Server` RPC on an unowned actor is dropped.

Continue to [Using C++ and Blueprints Together](doc:cpp/cpp-and-blueprints-together), [How C++ & Blueprints Compile Into a Build](doc:build/how-cpp-and-blueprints-compile), [UObject, AActor, Components & Lifecycle](doc/cpp/architecture-and-lifecycle), and [Delegates, Interfaces & Subsystems](doc/cpp/delegates-interfaces). The [C++ API Guide & API Explorer](doc/reference/api-guide) shows how to look up exact 5.9 signatures and headers.
- [UE 5.9 Specifier Finder](doc:reference/specifier-finder) — interactive search and copyable C++ snippets for 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
- [Unreal C++, UHT & Linker Error Decoder](doc:build/cpp-error-decoder) — interactive lookup for 36 common UHT, `LNK2019`, C++ compile, runtime crash, and UMG errors with copyable fixes.
