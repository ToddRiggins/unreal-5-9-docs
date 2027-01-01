# C++ API Guide & API Explorer

> How to use the UE 5.9 API Explorer, read Unreal class names and headers, and find the right engine class or module before you write code.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/api-guide/
Section: Reference
Updated: 2027-01-01

Unreal’s C++ API is large because the engine ships with decades of systems, plugins, and platform code. The **API Explorer** on this site makes that surface navigable: it indexes **64,355 classes, structs, enums, and interfaces** parsed directly from the Unreal Engine 5.9 headers installed on this machine.

Open the [API Explorer](../../../api/) or press **Ctrl+K** and switch to the **API** filter in the search palette.

## What the API Explorer indexes

| Field | Source |
| --- | --- |
| **Symbol name** | Class, struct, enum, or interface declaration in a `.h` file |
| **Kind** | `AActor` class, `UObject` class, other class, struct, enum, or interface |
| **Area** | Runtime, Editor, Developer, or Plugins |
| **Module** | Module folder such as `Engine`, `UMG`, `EnhancedInput`, `GameplayAbilities`, `Niagara` |
| **Group / path** | Subfolder and group used to construct the official Epic API URL |
| **Header path** | Where the symbol is declared in the local engine tree (shown in the detail drawer) |

For deep, practical C++ usage, browse the [Class & Module Reference](../../../api/classes/) — **492 handcrafted class pages across 71 UE 5.9 modules** with `#include` headers, `Build.cs` module dependencies, key properties, method signatures, and copy-ready C++ snippets. The API Explorer also includes **27 curated class tours** (`AActor`, `UGameplayStatics`, `UEnhancedInputComponent`, `UAbilitySystemComponent`, `UUserWidget`, and more) and a **Has Class Reference** filter to jump straight to documented classes.

:::note What the index does not contain
The index covers type names, not every member function, property, or Blueprint node. For complete per-member signatures, inheritance diagrams, and deprecation notes, follow the **Official API reference** link in the symbol drawer. The index also does not enumerate the Python API or every Blueprint-exposed node.
:::

## Reading Unreal class names

Unreal uses a one-letter prefix convention that tells you what kind of type you are looking at:

| Prefix | Meaning | Examples |
| --- | --- | --- |
| **U** | `UObject`-derived class | `UObject`, `UActorComponent`, `UGameplayStatics`, `UUserWidget`, `UEnhancedInputComponent` |
| **A** | `AActor`-derived class (can be placed/spawned in a world) | `AActor`, `APawn`, `ACharacter`, `APlayerController`, `AGameModeBase`, `AGameStateBase` |
| **F** | Plain C++ struct or class (not a UObject; usually value types) | `FVector`, `FRotator`, `FTransform`, `FHitResult`, `FString`, `FName` |
| **E** | Enum | `ECollisionChannel`, `EMovementMode`, `ESlateVisibility` |
| **I** | Interface | `IAbilitySystemInterface`, `IInteractable` (your own) |
| **T** | Template container or helper | `TArray`, `TMap`, `TSet`, `TSubclassOf`, `TObjectPtr`, `TWeakObjectPtr` |

You will also see macro families such as `UE_LOG`, `TEXT()`, `GENERATED_BODY()`, `DECLARE_DYNAMIC_MULTICAST_DELEGATE_*`, and reflection specifiers like `UPROPERTY(EditAnywhere, BlueprintReadWrite)`.

## How the official API URL is structured

Epic’s C++ API reference uses a predictable path for engine modules. For a class in a Runtime module:

```text
https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/<Module>/<Subfolder?>/<ClassName>
```

Examples:

| Class | Official URL |
| --- | --- |
| `AActor` | `.../API/Runtime/Engine/GameFramework/AActor` |
| `UGameplayStatics` | `.../API/Runtime/Engine/Kismet/UGameplayStatics` |
| `UUserWidget` | `.../API/Runtime/UMG/Blueprint/UUserWidget` |
| `UEnhancedInputComponent` | `.../API/Plugins/EnhancedInput/UEnhancedInputComponent` |

Plugin modules follow `API/Plugins/<Module>/<Class>`. The API Explorer drawer builds these links for you and also shows the local header path so you can open the declaration directly in your IDE.

## The classes you will meet first

| Class | Lives in | What it is | Guide |
| --- | --- | --- | --- |
| `UObject` | CoreUObject | Base of the reflection and GC system | [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) |
| `AActor` | Engine | Placeable/spawnable world object with lifecycle and components | [Actors, Levels & the Outliner](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/editor/actors-levels-outliner/), [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) |
| `UActorComponent` | Engine | Reusable behavior attached to an actor | [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) |
| `USceneComponent` | Engine | Component with transform and attachment hierarchy | [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) |
| `APawn` / `ACharacter` | Engine | Possessable actor / character with capsule and movement | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) |
| `APlayerController` | Engine | Human player controller: input, camera, HUD | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) |
| `AGameModeBase` / `AGameStateBase` | Engine | Server rules / replicated match state | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) |
| `APlayerState` | Engine | Per-player replicated stats that survive respawns | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) |
| `UGameInstance` | Engine | Process-lifetime singleton across level transitions | [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) |
| `UWorld` | Engine | Runtime world containing actors, timers, traces, and physics | [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) |
| `UGameplayStatics` | Engine | Static Blueprint function library: spawn, save, travel, sound, queries | [C++ Cookbook](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cookbook/) |
| `UUserWidget` | UMG | Base class for Widget Blueprints and UMG C++ widgets | [UMG, Slate & Common UI](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/) |
| `UEnhancedInputComponent` | EnhancedInput | Input component for Enhanced Input bindings | [Enhanced Input](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) |
| `UAbilitySystemComponent` | GameplayAbilities | GAS hub: abilities, attributes, effects, tags | [Gameplay Ability System](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/) |
| `USaveGame` | Engine | Base class for slot-serialized save data | [Saving & Loading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/save-load/) |
| `UAnimInstance` | Engine | Runtime animation instance used by Animation Blueprints | [Animation Blueprints](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/animation-blueprints/) |
| `UNiagaraComponent` | Niagara | Scene component that plays a Niagara System | [Niagara Visual Effects](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/niagara/) |
| `UStaticMeshComponent` | Engine | Renders a Static Mesh with materials and collision | [Materials & Substrate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/) |

## How to find the right class or function

1. **Start with the concept, not the class name.** Decide whether you need an actor in the world (`A…`), a behavior attached to an actor (`UActorComponent`), a static utility helper (`UBlueprintFunctionLibrary`), or long-lived state (`UGameInstanceSubsystem` / `UWorldSubsystem`).
2. **Search the API Explorer by partial name.** Type `GameplayStatics` or `SaveGame`; filter by **Runtime → Engine** if plugin symbols add noise.
3. **Check the module and header.** If the class lives in a plugin module (for example `EnhancedInput` or `GameplayAbilities`), add that module to your `Build.cs` dependencies.
4. **Open the official reference** from the symbol drawer for member signatures, inheritance, and deprecation notes.
5. **Verify in the header.** In a source install or with Engine Source installed, the declaration in `Engine/Source/...` or `Engine/Plugins/...` is the final word for the installed version.
6. **Check Blueprint exposure.** A C++ function is callable from Blueprints only if it is marked `UFUNCTION(BlueprintCallable)` / `BlueprintPure`, or called through a `UBlueprintFunctionLibrary`. If you can only find a C++ method and need it in Blueprint, wrap it in your own `BlueprintCallable` function.

## Essential header include patterns

```cpp
// YourActor.h — minimal include set (IWYU-friendly)
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "YourActor.generated.h" // MUST be the last include

UCLASS()
class MYGAME_API AYourActor : public AActor
{
    GENERATED_BODY()
public:
    AYourActor();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Components")
    TObjectPtr<USceneComponent> Root;
};
```

```cpp
// YourActor.cpp
#include "YourActor.h"
#include "Components/SceneComponent.h"
#include "Engine/World.h"
#include "Kismet/GameplayStatics.h"
```

Include what you use: list the headers whose types you directly reference in the `.cpp`, and keep the `.h` lean with forward declarations where possible. See [Build Rules, Modules & Debugging](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/build-debugging/) for `Build.cs` and IWYU details.

## Reading specifiers and signatures quickly

| Pattern | Meaning |
| --- | --- |
| `static ENGINE_API UGameplayStatics* ...` or `static ... UGameplayStatics::Method(...)` | Static helper; call as `UGameplayStatics::Method(WorldContext, ...)`. Many need a world context object so they know which world to act on |
| `virtual void BeginPlay() override;` | Override an engine lifecycle hook; always call `Super::BeginPlay();` unless the base implementation must be skipped deliberately |
| `UFUNCTION(BlueprintCallable, Category="X")` | Exposed as an executable Blueprint node with an execution pin |
| `UFUNCTION(BlueprintPure, Category="X")` | Exposed as a pure getter-style node; no execution pin |
| `UPROPERTY(EditAnywhere, BlueprintReadWrite)` | Editable on instances and readable/writable from Blueprints |
| `UPROPERTY(VisibleAnywhere, BlueprintReadOnly)` | Read-only in editor/Blueprint but visible; typical for components or runtime state |
| `TObjectPtr<T>` | GC-aware pointer for UObject properties |
| `TSubclassOf<T>` | Type-safe `UClass*` reference used for configurable class properties |
| `TArray<T>`, `TMap<K,V>`, `TSet<T>` | Unreal container types with serialization and Blueprint support |
| `FString` / `FName` / `FText` | Mutable string / interned identifier / localizable display text |
| `FMath::...` | Math helpers; `FVector`, `FRotator`, `FTransform`, `FQuat` for transforms |

## API Explorer tips

- **Exact match first:** searching `AActor` puts `AActor` at the top; searching `Actor` lists hundreds of related symbols.
- **Filter by area:** switch **Area → Runtime** to hide editor and plugin symbols when you want core engine types.
- **Curated only:** tick **Curated only** to browse the 27 classes with written summaries and key-member notes.
- **Quick jump chips:** click a class chip above the table to filter and open its detail drawer immediately.
- **Deep links:** the drawer updates the URL hash (`#class=AActor`), so you can link teammates directly to a symbol; use **Copy include path** to copy the header include.
- **Plugins:** a plugin class only exists in your build if the plugin is enabled and the module is in your `Build.cs`.

## Next steps

- [Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) — make your own classes visible to the editor, Blueprints, GC, and networking.
- [Architecture & Lifecycle](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/architecture-and-lifecycle/) — understand how the core classes relate.
- [C++ Cookbook](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cookbook/) — apply the API in complete recipes.
- [Sources, Methodology & Coverage Gaps](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/sources-and-gaps/) — how the index was generated and its limits.
