---
title: "Advanced Blueprint Patterns"
description: "Blueprint architecture that scales: components, interfaces, event dispatchers, soft references, data assets, replication, profiling, and debugging."
section: blueprints
order: 3
level: Advanced
tags: [blueprints, architecture, replication, optimization, debugging]
updated: "2027-01-02"
official:
  - title: "Interfaces in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9"
  - title: "Event Dispatchers and Delegates Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine?application_version=5.9"
  - title: "Coding in Unreal Engine: Blueprint vs. C++"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/coding-in-unreal-engine-blueprint-vs-cplusplus?application_version=5.9"
  - title: "Using the Invalidation Box for UMG in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-the-invalidation-box-for-umg-in-unreal-engine?application_version=5.9"
---

Advanced Blueprint work is mostly architecture: keeping actors small, decoupling systems with interfaces and events, loading content on demand, and not running logic every frame. This page covers patterns that keep Blueprint projects maintainable and fast, plus the replication, profiling, and debugging basics needed beyond the prototype stage.

## Component-based composition

Instead of one large "player" or "enemy" Blueprint, put reusable behavior into **Actor Components** and add them to any actor that needs them. Health, inventory, prompts, and hit reactions are natural components.

- **Blueprint:** create a Blueprint Class with parent **Actor Component** (`BPC_Health`), give it variables and dispatchers, then add it via **Components → Add**.
- **C++:** subclass `UActorComponent` (no transform) or `USceneComponent` (has a transform); create with `CreateDefaultSubobject` or `NewObject` + `RegisterComponent`.

| Approach | Use when | Watch out for |
| --- | --- | --- |
| **Actor inheritance** | Variants share almost all behavior (e.g., `BP_Door` from `BP_Interactable`). | Deep hierarchies become rigid and hard to test. |
| **Components** | Behavior is reusable across unrelated actors. | Components need an explicit owner and careful initialization order. |
| **Interfaces** | Many unrelated types must respond to one call. | No shared state; only function contracts. |
| **Event Dispatchers** | One owner notifies many listeners. | Bindings must be removed when listeners die. |

Components also simplify replication and testing: each owns its replicated state and exposes its own dispatcher.

## Interfaces for decoupling

An interface lets a trace hit, trigger volume, or AI call `Interact`, `TakeDamage`, or `Collect` without knowing whether the target is a door, chest, NPC, or destructible. The caller depends on the contract, not the class.

### The C++ way

```cpp
// Interactable.h
#pragma once
#include "CoreMinimal.h"
#include "UObject/Interface.h"
#include "Interactable.generated.h"

UINTERFACE(MinimalAPI, Blueprintable)
class UInteractable : public UInterface
{
    GENERATED_BODY()
};

class IInteractable
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, BlueprintNativeEvent, Category = "Interaction")
    void Interact(AActor* Instigator);
};

// DoorActor.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Interactable.h"
#include "DoorActor.generated.h"

UCLASS()
class MYGAME_API ADoorActor : public AActor, public IInteractable
{
    GENERATED_BODY()
public:
    virtual void Interact_Implementation(AActor* Instigator) override;
};

// DoorActor.cpp
void ADoorActor::Interact_Implementation(AActor* Instigator)
{
    // Toggle or open the door here.
}

// Caller: works for C++ and Blueprint implementers.
if (AActor* HitActor = Hit.GetActor())
{
    if (HitActor->Implements<UInteractable>())
    {
        IInteractable::Execute_Interact(HitActor, this);
    }
}
```

Two C++ rules matter with Blueprints. Mark the interface `UINTERFACE(MinimalAPI, Blueprintable)` so Blueprint classes can implement it. And because Blueprint classes implementing a C++ interface do not contain the C++ interface subobject, `Cast<IInteractable>` fails for them — always use the generated `Execute_` wrapper (and `Implements<UInteractable>()` for checks). See [Interfaces in Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9).

### The Blueprint way

1. Create a **Blueprint Interface** asset named `BPI_Interactable` and add a function `Interact` with an `Instigator` input of type **Actor**. Interface assets cannot hold variables, components, or graphs.
2. Open the implementing Blueprint (for example `BP_Door`), go to **Class Settings → Interfaces → Add**, and choose `BPI_Interactable`.
3. Under **My Blueprint → Interfaces**, implement `Interact` and add the door logic to the resulting event.
4. In the caller (for example the character's trace), take the hit actor and call **Does Implement Interface** with interface `BPI_Interactable`. If true, call the `Interact` interface message on the hit actor with `Instigator` set to `Self`.

```blueprint
{
  "id": "interface-call",
  "graph": "Event Graph",
  "gapX": 60,
  "rowGap": 96,
  "title": "Interface message call: Try Interact checks Does Implement Interface for BPI_Interactable before sending the Interact message; BP_Door implements Event Interact",
  "caption": "Calling through an interface: the caller tests Does Implement Interface, then sends the Interact message (envelope icon) to whatever actor it holds — no cast to BP_Door. The door, chest, or lever each implement Event Interact their own way.",
  "nodes": [
    {"id":"fn","type":"entry","title":"Try Interact","col":0,"row":0,"outputs":["exec","actor:Target Actor"]},
    {"id":"does","type":"pure","title":"Does Implement Interface","subtitle":"Target is Kismet System Library","col":1,"row":0,"dy":70,"inputs":["object:Test Object","class:Interface=BPI_Interactable"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"ta","type":"variable","title":"Target Actor","col":2,"row":0,"dy":16,"outputs":["actor"]},
    {"id":"self","type":"variable","title":"Self","col":2,"row":0,"outputs":["object"]},
    {"id":"msg","type":"message","title":"Interact","subtitle":"Target is BPI Interactable","col":3,"row":0,"inputs":["exec","object:Target","actor:Instigator"],"outputs":["exec"]},
    {"id":"ei","type":"event","title":"Event Interact","col":0,"row":1,"outputs":["exec","actor:Instigator"]},
    {"id":"toggle","type":"function","title":"Toggle Door","subtitle":"Target is BP Door","col":1,"row":1,"inputs":["exec","object:Target=self"],"outputs":["exec"]}
  ],
  "links": [
    "fn -> br",
    "fn.targetactor -> does.testobject",
    "does.returnvalue -> br.condition",
    "br.true -> msg",
    "ta.out -> msg.target",
    "self.out -> msg.instigator",
    "ei -> toggle"
  ],
  "comments": [
    {"title":"Caller · any Blueprint (no cast needed)","nodes":["fn","does","br","ta","self","msg"],"color":"#3d86c6"},
    {"title":"Implementer · BP_Door (Class Settings › Interfaces › BPI_Interactable)","nodes":["ei","toggle"],"color":"#d14b4b"}
  ]
}
```

## Event Dispatchers for UI and gameplay events

Event Dispatchers decouple the sender from receivers:

- A **health component** broadcasts `OnHealthChanged(NewHealth)`; the HUD, damage vignette, and audio component bind independently.
- An **interactable** broadcasts `OnInteracted(Instigator)`; lights, sounds, quest trackers, and doors listen without the interactable knowing they exist.

In Blueprint, add the dispatcher and its parameters, call **Call** where state changes, and use **Bind Event** in listeners (`Event Construct` for widgets, `BeginPlay` for actors). In C++, declare a dynamic multicast delegate with `DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam`, expose it with `UPROPERTY(BlueprintAssignable)`, and broadcast with `Broadcast(...)`; C++ listeners use `AddDynamic` / `RemoveDynamic`.

```blueprint
{
  "id": "component-dispatcher",
  "graph": "Event Graph",
  "gapX": 60,
  "rowGap": 96,
  "rowGaps": [
    96,
    40,
    40
  ],
  "title": "BPC_Health component subtracts damage and calls On Health Changed; the owning character binds Update Damage Vignette at BeginPlay and unbinds at End Play",
  "caption": "A dispatcher on an Actor Component: BPC_Health updates its own state and calls On Health Changed; any listener binds at BeginPlay (or Event Construct for widgets) and unbinds in End Play, so the component never needs to know who is listening.",
  "nodes": [
    {"id":"fn","type":"entry","title":"Apply Damage","col":0,"row":0,"outputs":["exec","float:Amount"]},
    {"id":"h","type":"variable","title":"Health","col":0,"row":0,"outputs":["float"]},
    {"id":"sub","type":"math","title":"−","col":1,"row":0,"dy":70,"inputs":["float","float"],"outputs":["float"]},
    {"id":"seth","type":"set","col":2,"row":0,"inputs":["exec","float:Health"],"outputs":["exec","float"]},
    {"id":"call","type":"function","title":"Call On Health Changed","icon":"envelope","col":3,"row":0,"inputs":["exec","object:Target=self","float:New Health"],"outputs":["exec"]},
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":1,"outputs":["exec"]},
    {"id":"comp","type":"variable","title":"BPC_Health","col":0,"row":1,"outputs":["object"]},
    {"id":"bind","type":"function","title":"Bind Event to On Health Changed","subtitle":"Target is BPC Health","col":1,"row":1,"inputs":["exec","object:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"handler","type":"event","title":"Update Damage Vignette","subtitle":"Custom Event","col":0,"row":2,"outputs":["delegate","exec","float:New Health"]},
    {"id":"snd","type":"function","title":"Play Sound 2D","subtitle":"Target is Gameplay Statics","col":1,"row":2,"inputs":["exec","object:Sound=SFX_Hurt","float:Volume Multiplier=1.0"],"outputs":["exec"]},
    {"id":"ep","type":"event","title":"Event End Play","col":0,"row":3,"outputs":["exec","enum:End Play Reason"]},
    {"id":"comp2","type":"variable","title":"BPC_Health","col":0,"row":3,"outputs":["object"]},
    {"id":"unbind","type":"function","title":"Unbind All Events from On Health Changed","subtitle":"Target is BPC Health","col":1,"row":3,"inputs":["exec","object:Target"],"outputs":["exec"]}
  ],
  "links": [
    "fn -> seth",
    "h.out -> sub.in",
    "fn.amount -> sub.in2",
    "sub.out -> seth.health",
    "seth -> call",
    "seth.out -> call.newhealth",
    "bp -> bind",
    "comp.out -> bind.target",
    "handler.out -> bind.event",
    "handler.then -> snd",
    "ep -> unbind",
    "comp2.out -> unbind.target"
  ],
  "comments": [
    {"title":"Owner · BPC_Health (Actor Component) › Apply Damage","nodes":["fn","h","sub","seth","call"],"color":"#3d86c6"},
    {"title":"Listener · owning character › Event Graph","nodes":["bp","comp","bind","handler","snd","ep","comp2","unbind"],"color":"#8b5cf6"}
  ]
}
```

Make dispatchers describe **what happened** (`OnHealthChanged`), not what the listener should do (`UpdateHealthBar`); never rely on listener order; and unbind in `EndPlay` or widget `Destruct`.

## Soft references and async loading

A hard reference (a direct object pointer pin or `UPROPERTY()` pointer) pulls the referenced asset into memory when the Blueprint loads; hundreds of unique icons, meshes, and sounds can load just because a Blueprint mentions them.

A **soft reference** stores an asset path instead: **Soft Object Reference** (`TSoftObjectPtr<T>`) or **Soft Class Reference** (`TSoftClassPtr<T>`) in Blueprint, or `TSoftObjectPtr<UTexture2D>` in C++. Assets load only when requested.

- **Blueprint:** set the variable type to `Soft Object Reference` (or `Soft Class Reference`), pick the asset in Details, and resolve it when needed. **Async Load Asset** loads without blocking; blocking load helpers belong in loading screens. The Asset Manager can group and preload bundles.
- **C++:** load through `FStreamableManager`, keep the returned handle alive while the load is in flight, and use a callback when the asset resolves.

```blueprint
{
  "id": "async-load",
  "graph": "Event Graph",
  "gapX": 60,
  "title": "Event Construct passes a soft object reference to Async Load Asset; on Completed the loaded object is cast to Texture2D and applied with Set Brush from Texture",
  "caption": "Async Load Asset (latent, clock icon): the soft reference (pale-cyan pin) holds only a path, the top exec pin continues immediately, and Completed fires once the texture is in memory; the result is cast to Texture2D and pushed into an Image widget.",
  "nodes": [
    {"id":"ec","type":"event","title":"Event Construct","col":0,"outputs":["exec"]},
    {"id":"soft","type":"variable","title":"Item Icon (Soft)","col":0,"outputs":["softobject"]},
    {"id":"load","type":"function","title":"Async Load Asset","subtitle":"Target is Kismet System Library","latent":true,"col":1,"inputs":["exec","softobject:Asset"],"outputs":["exec","exec:Completed","object:Object"]},
    {"id":"cast","type":"cast","title":"Cast To Texture2D","col":2,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As Texture 2D"]},
    {"id":"img","type":"variable","title":"Icon Image","col":2,"dy":18,"outputs":["object"]},
    {"id":"brush","type":"function","title":"Set Brush from Texture","subtitle":"Target is Image","col":3,"inputs":["exec","object:Target","object:Texture","bool:Match Size=false"],"outputs":["exec"]}
  ],
  "links": [
    "ec -> load",
    "soft.out -> load.asset",
    "load.completed -> cast",
    "load.object -> cast.object",
    "cast.then -> brush",
    "cast.astexture2d -> brush.texture",
    "img.out -> brush.target"
  ]
}
```

```cpp
// ItemActor.h (excerpt)
UPROPERTY(EditAnywhere, Category = "Visual")
TSoftObjectPtr<UTexture2D> Icon;

// ItemActor.cpp
#include "Engine/AssetManager.h"
#include "Engine/StreamableManager.h"

void AItemActor::BeginPlay()
{
    Super::BeginPlay();

    if (!Icon.IsNull())
    {
        UAssetManager::GetStreamableManager().RequestAsyncLoad(
            Icon.ToSoftObjectPath(),
            FStreamableDelegate::CreateUObject(this, &AItemActor::OnIconLoaded));
    }
}

void AItemActor::OnIconLoaded()
{
    if (UTexture2D* LoadedIcon = Icon.Get())
    {
        // Use LoadedIcon; keep the streamable handle if you need to cancel or release it early.
    }
}
```

:::note Soft references are still references
The asset path is saved in the Blueprint; if the target asset is moved or renamed, update references (or use redirectors) just as you would for a hard reference. Soft references only change *when* the asset loads, not whether it is tracked.
:::

## DataAssets, DataTables, and Gameplay Tags

**DataAssets** hold designer-authored configuration as assets. Subclass `UPrimaryDataAsset` (or `UDataAsset`) for items, abilities, enemy archetypes, or weapon stats.

```cpp
// ItemData.h
#pragma once
#include "CoreMinimal.h"
#include "Engine/DataAsset.h"
#include "ItemData.generated.h"

class UTexture2D;

UCLASS(BlueprintType)
class MYGAME_API UItemData : public UPrimaryDataAsset
{
    GENERATED_BODY()
public:
    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Item")
    FText DisplayName;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Item")
    TSoftObjectPtr<UTexture2D> Icon;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Item")
    int32 MaxStack = 1;
};
```

**DataTables** are row-based tables (CSV/JSON import or edited in the editor) for large flat lookups such as loot tables. Define a `USTRUCT` inheriting [`FTableRowBase`](../../../api/classes/FTableRowBase/index.html), mark it `BlueprintType`, then create a Data Table asset with that row struct. C++ lookup uses `FindRow<FItemRow>(RowName, TEXT("ItemLookup"))`; Blueprint has **Get Data Table Row**.

**Gameplay Tags** (`GameplayTags` module; `Project Settings → Gameplay Tags`) provide hierarchical identifiers such as `State.Door.Open` or `Damage.Fire`. Use an `FGameplayTag` or `FGameplayTagContainer` in Blueprint, or `UPROPERTY(EditAnywhere) FGameplayTag RequiredTag;` in C++. Tags are stable, designer-editable, and safer than comparing strings; they pair well with DataTable rows, ability filters, and save data.

## Replication basics

Multiplayer logic is server-authoritative. The server owns the truth; clients ask the server to act, and the server replicates state and results back. See [Multiplayer & Networking](doc:gameplay/networking) for the full framework.

| Concept | Blueprint | C++ |
| --- | --- | --- |
| **Authority check** | `Switch Has Authority` (Authority / Remote pins), or check `Has Authority`. | `HasAuthority()`, `GetLocalRole() == ROLE_Authority`. |
| **Actor replicates** | Class Defaults → Replication → **Replicates** on, plus **Replicate Movement** if needed. | `bReplicates = true;` in the constructor, or `SetReplicates(true)`. |
| **Replicated variable** | Variable Details → **Replication** = `Replicated` or `RepNotify`. | `UPROPERTY(ReplicatedUsing=OnRep_Health) float Health;` plus `GetLifetimeReplicatedProps` with `DOREPLIFETIME`. |
| **Client reaction** | `RepNotify` generates `OnRep_<VariableName>`; implement it to update visuals/UI on clients. | `UFUNCTION() void OnRep_Health();`, declared with `ReplicatedUsing=OnRep_Health`. |
| **Server RPC** | Custom Event → Details → **Replicates** = `Run on Server`. | `UFUNCTION(Server, Reliable) void ServerDoThing();` implemented as `ServerDoThing_Implementation`. |
| **Multicast** | Custom Event → **Replicates** = `Multicast`. | `UFUNCTION(NetMulticast, Unreliable) void MulticastPlayEffect();`. |
| **Owning client RPC** | Custom Event → **Replicates** = `Run on Owning Client`. | `UFUNCTION(Client, Reliable) void ClientShowPrompt();`. |

```blueprint
{
  "id": "replication",
  "graph": "Event Graph",
  "gapX": 60,
  "rowGap": 96,
  "title": "Replication flow: the owning client calls a Run on Server event, the server toggles a RepNotify variable behind Switch Has Authority, and OnRep_bIsOpen plays or reverses the door timeline on every machine",
  "caption": "Server-authoritative replication: input on the owning client calls Server Interact (Run on Server, Reliable); the server-side door flips the RepNotify variable Is Open behind Switch Has Authority (SET w/ Notify); OnRep_bIsOpen then runs on the server and every client to play the visuals.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Interact","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed"]},
    {"id":"callsrv","type":"function","title":"Server Interact","col":1,"row":0,"inputs":["exec"],"outputs":["exec"]},
    {"id":"srv","type":"event","title":"Server Interact","subtitle":"Replicated To Server (if owning client)","col":2,"row":0,"outputs":["exec"]},
    {"id":"door","type":"variable","title":"Target Door","col":2,"row":0,"outputs":["object"]},
    {"id":"toggle","type":"function","title":"Toggle Door","subtitle":"Target is BP Door","col":3,"row":0,"inputs":["exec","object:Target"],"outputs":["exec"]},
    {"id":"fn","type":"entry","title":"Toggle Door","col":0,"row":1,"outputs":["exec"]},
    {"id":"swa","type":"flow","title":"Switch Has Authority","col":1,"row":1,"inputs":["exec"],"outputs":["exec:Authority","exec:Remote"]},
    {"id":"open","type":"variable","title":"Is Open","col":1,"row":1,"outputs":["bool"]},
    {"id":"not","type":"math","title":"NOT","col":2,"row":1,"dy":50,"inputs":["bool"],"outputs":["bool"]},
    {"id":"set","type":"set","title":"SET w/ Notify","col":3,"row":1,"inputs":["exec","bool:Is Open"],"outputs":["exec","bool"]},
    {"id":"onrep","type":"entry","title":"OnRep_bIsOpen","col":0,"row":2,"outputs":["exec"]},
    {"id":"open2","type":"variable","title":"Is Open","col":0,"row":2,"outputs":["bool"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":2,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"tl","type":"variable","title":"DoorTimeline","col":2,"row":2,"dy":0,"outputs":["object"]},
    {"id":"play","type":"function","title":"Play","subtitle":"Target is Timeline Component","col":3,"row":2,"inputs":["exec","object:Target"],"outputs":["exec"]},
    {"id":"rev","type":"function","title":"Reverse","subtitle":"Target is Timeline Component","col":3,"row":2,"inputs":["exec","object:Target"],"outputs":["exec"]}
  ],
  "links": [
    "ia.started -> callsrv",
    "srv -> toggle",
    "door.out -> toggle.target",
    "fn -> swa",
    "swa.authority -> set",
    "open.out -> not.in",
    "not.out -> set.isopen",
    "onrep -> br",
    "open2.out -> br.condition",
    "br.true -> play",
    "br.false -> rev",
    "tl.out -> play.target",
    "tl.out -> rev.target"
  ],
  "comments": [
    {"title":"BP_FirstPersonCharacter · owning client asks, server acts","nodes":["ia","callsrv","srv","door","toggle"],"color":"#3d86c6"},
    {"title":"BP_Door › Toggle Door · only the server changes replicated state","nodes":["fn","swa","open","not","set"],"color":"#d19a2a"},
    {"title":"BP_Door › OnRep_bIsOpen · runs on server and clients","nodes":["onrep","open2","br","tl","play","rev"],"color":"#3fa35f"}
  ]
}
```

Guidelines:

- Put gameplay-changing logic behind authority (`Switch Has Authority → Authority`); client versions are presentation only.
- Use **Reliable** RPCs for state transitions that must not be lost; **Unreliable** for cosmetics and frequent updates.
- A **Multicast** called on the server runs on the server and all clients; calling it from a non-authority client has no effect.
- In C++, add `#include "Net/UnrealNetwork.h"` and override `GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const`.
- Test with **Play As Client** and multiple players, or a dedicated server.

## Optimization checklist

1. **Kill Tick.** Set **Start with Tick Enabled** to false in Class Defaults (or `PrimaryActorTick.bCanEverTick = false;`) and wake the actor with events, timers, or timelines only when needed.
2. **Be event-driven.** Prefer overlap, input, dispatchers, and timers over polling every frame. A looping timer at 0.1–0.5 s is far cheaper than a Tick doing the same check.
3. **Cache casts and lookups.** Cast once in BeginPlay and store the typed reference in a variable; use interfaces rather than repeated class casts; cache component references.
4. **Keep pure chains small.** A long pure expression used in several places is recomputed in each place.
5. **Watch UMG bindings.** Property bindings are polled when the widget updates. For frequently changing panels, use **event-driven Updates**, **ViewModels**, or wrap static subtrees in an **Invalidation Box** so they are not re-painted every frame. See [UMG ViewModel & In-World Widgets](doc:audio-ui/viewmodel-commonui).
6. **Profile before optimizing.** During PIE use `stat unit` (frame, Game, Draw), `stat game` (game-thread breakdown), `stat slate` (UI) and `stat fps`. For deeper traces, capture with **Unreal Insights** and inspect Game Thread time and Blueprint-heavy callbacks; see [Profiling with Unreal Insights](doc:build/profiling-insights).
7. **Split large graphs.** Replace giant Event Graphs with named functions and comments (<kbd>C</kbd>); small graphs compile faster, read better, and are easier to profile and reuse.

## Debugging and testing

- **Breakpoints:** select a node and press <kbd>F9</kbd>; start PIE and execution pauses when the node runs. Step and continue from the debug toolbar; <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F9</kbd> clears all breakpoints.
- **Watch values:** right-click a variable or pin and choose the watch option (or **View in Blueprint Debugger**) to track it in the **Blueprint Debugger** tab while paused.
- **Logs:** `Print String` works briefly; `UE_LOG(LogTemp, Verbose, TEXT("Health: %f"), Health);` and the **Output Log** are better for multiplayer or timing-sensitive issues.
- **Test failure paths:** cast failures, null references, re-triggering during animation, and destroying actors while timers or bindings are pending. See [Automation & Testing](doc:build/automation-testing).

## Checklist and next steps

- Small actors composed from components; interfaces at system boundaries; dispatchers for notifications.
- Soft references for large, optional, or late-loaded content; `TSoftObjectPtr` + async load.
- Server-authoritative replication with `RepNotify` and authority checks.
- Zero unnecessary Tick; cast and lookup caching; UMG invalidation; measured with `stat` and Unreal Insights.

To move proven Blueprint logic into a C++ parent class, follow [Migrating Logic from Blueprint to C++](doc:cpp/reflection-and-macros#migrating-logic-from-blueprint-to-c).

Continue with [Hands-On: A Reusable Interaction System](doc:blueprints/hands-on-interaction) to apply interfaces, dispatchers, and timelines, or read [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) for the native equivalents.
