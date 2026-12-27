---
title: "Side-by-Side Blueprint ↔ C++ Pattern Cookbook"
navTitle: "Blueprint ↔ C++ Cookbook"
description: "Six everyday UE 5.9 gameplay patterns—line traces, timers, delegates, Enhanced Input, Gameplay Tags, and replication—comparing Blueprint graphs beside UE 5.9 C++."
section: gameplay
order: 12
level: Intermediate
tags: [blueprints, cpp, cookbook, line-trace, timers, delegates, enhanced-input, gameplay-tags, networking]
updated: "2026-12-26"
badge: "Interactive"
official:
  - title: "Blueprints Visual Scripting in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine?application_version=5.9"
  - title: "Programming with C++ in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/programming-with-cplusplus-in-unreal-engine?application_version=5.9"
---

Most real Unreal Engine 5.9 projects combine **Blueprints** and **C++** rather than picking only one. Understanding how the exact same gameplay pattern translates between a Blueprint graph and idiomatic UE 5.9 C++ makes it effortless to prototype in Blueprints and promote hot paths or shared base classes to C++ without losing clarity.

Use the view toggle on any recipe below—or the global switcher here—to view **Side-by-Side** (default on wide screens), **Blueprint only**, or **C++ only**.

<div class="cookbook-global-bar" data-cookbook-global>
<span class="cookbook-global-label">All recipes view:</span>
<div class="cookbook-seg" role="group" aria-label="Global cookbook view mode">
<button type="button" class="cookbook-seg-btn active" data-cookbook-set-all="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-set-all="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-set-all="cpp">C++</button>
</div>
</div>

## 1. Single Line Trace by Channel

Casting a ray from the player camera forward to detect an interactable actor or hit surface is one of the most common queries in any 3D game.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 1 · Line Trace by Channel</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 1">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-line-trace",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "Single Line Trace by Channel from camera location forward 500 cm, branching on Return Value and breaking the Hit Result",
  "caption": "Computes End = Location + Forward * 500, runs LineTraceByChannel on Visibility, and branches on the hit boolean.",
  "nodes": [
    {"id":"ev","type":"event","title":"Try Interact","col":0,"row":0,"outputs":["exec"]},
    {"id":"cam","type":"pure","title":"Get Camera Start & End","col":0,"row":1,"outputs":["vector:Start","vector:End"]},
    {"id":"trace","type":"function","title":"Line Trace By Channel","col":1,"row":0,"inputs":["exec","vector:Start","vector:End","enum:Trace Channel=Visibility","bool:Trace Complex=false"],"outputs":["exec","struct:Out Hit","bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"brk","type":"pure","title":"Break Hit Result","col":2,"row":1,"inputs":["struct:Hit"],"outputs":["actor:Hit Actor","vector:Impact Point"]},
    {"id":"log","type":"function","title":"Print String","col":3,"row":0,"inputs":["exec","string:In String"],"outputs":["exec"]}
  ],
  "links": [
    "ev.then -> trace.exec",
    "cam.start -> trace.start",
    "cam.end -> trace.end",
    "trace.then -> br.exec",
    "trace.returnvalue -> br.condition",
    "trace.outhit -> brk.hit",
    "br.true -> log.exec"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// InteractComponent.h
UCLASS(ClassGroup=(Custom), meta=(BlueprintSpawnableComponent))
class MYGAME_API UInteractComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category="Interaction")
    bool TraceInteractable(FHitResult& OutHit, float Distance = 500.f) const;
};

// InteractComponent.cpp
#include "InteractComponent.h"
#include "Engine/World.h"

bool UInteractComponent::TraceInteractable(FHitResult& OutHit, float Distance) const
{
    const AActor* Owner = GetOwner();
    const UWorld* World = GetWorld();
    if (!Owner || !World) return false;

    FVector Start;
    FRotator ViewRot;
    Owner->GetActorEyesViewPoint(Start, ViewRot);
    const FVector End = Start + (ViewRot.Vector() * Distance);

    FCollisionQueryParams Params(SCENE_QUERY_STAT(InteractTrace), false, Owner);
    return World->LineTraceSingleByChannel(OutHit, Start, End, ECC_Visibility, Params);
}
```

</div>
</div>
</div>

:::tip When to use which
Use **Blueprint** for quick one-off interactions or designer-authored triggers. Move traces to **C++** when running every tick (such as AI vision, weapon ballistics, or custom `FCollisionQueryParams` ignore lists) to avoid Blueprint VM overhead.
:::

## 2. Looping & One-Shot Timers

Timers let you schedule delayed or periodic work without polling inside `Tick`. Always clear or guard timer handles cleanly when an Actor ends play.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 2 · Looping & One-Shot Timers</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 2">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-timers",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "Event BeginPlay starts a 1.0 second looping timer bound to RegenStamina and stores the Timer Handle",
  "caption": "Bind a Custom Event directly to Set Timer by Event (safer than string-based Function Name) and store the handle to pause or clear later.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"ev","type":"event","title":"Regen Stamina","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec","delegate:Output Delegate"]},
    {"id":"timer","type":"function","title":"Set Timer by Event","col":1,"row":0,"inputs":["exec","delegate:Event","float:Time=1.0","bool:Looping=true"],"outputs":["exec","struct:Return Value"]},
    {"id":"set","type":"set","title":"SET RegenHandle","col":2,"row":0,"inputs":["exec","struct:RegenHandle"],"outputs":["exec"]},
    {"id":"add","type":"function","title":"Add Stamina","col":1,"row":1,"inputs":["exec","float:Amount=5.0"],"outputs":["exec"]}
  ],
  "links": [
    "bp.then -> timer.exec",
    "ev.outputdelegate -> timer.event",
    "timer.then -> set.exec",
    "timer.returnvalue -> set.regenhandle",
    "ev.then -> add.exec"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// StaminaActor.h
UCLASS()
class MYGAME_API AStaminaActor : public AActor
{
    GENERATED_BODY()
protected:
    virtual void BeginPlay() override;
    virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;

private:
    FTimerHandle RegenTimerHandle;
    void RegenStamina();
};

// StaminaActor.cpp
#include "StaminaActor.h"
#include "TimerManager.h"

void AStaminaActor::BeginPlay()
{
    Super::BeginPlay();
    GetWorldTimerManager().SetTimer(
        RegenTimerHandle, this, &AStaminaActor::RegenStamina,
        1.0f, /*bInLoop=*/ true
    );
}

void AStaminaActor::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    GetWorldTimerManager().ClearTimer(RegenTimerHandle);
    Super::EndPlay(EndPlayReason);
}
```

</div>
</div>
</div>

:::tip When to use which
Both Blueprint **Set Timer by Event** and C++ `FTimerManager::SetTimer` share the same engine timer manager. Prefer **C++** when passing payloads via `FTimerDelegate`, chaining timers with weak pointers, or managing many concurrent timers across AI agents.
:::

## 3. Custom Event Dispatcher / Dynamic Multicast Delegate

Event Dispatchers (in Blueprint) and `DECLARE_DYNAMIC_MULTICAST_DELEGATE` (in C++) let gameplay components broadcast state changes—like health updates—without hard-referencing the HUD or audio manager.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 3 · Dynamic Multicast Delegate / Event Dispatcher</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 3">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-delegate",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "Apply Damage clamps Health and broadcasts the On Health Changed Event Dispatcher with the new health value",
  "caption": "Declaring a BlueprintAssignable delegate in C++ automatically exposes both Call and Bind nodes in Blueprint.",
  "nodes": [
    {"id":"ev","type":"event","title":"Apply Damage","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec","float:Damage"]},
    {"id":"hp","type":"pure","title":"Clamp New Health","col":0,"row":1,"inputs":["float:Damage"],"outputs":["float:New Health"]},
    {"id":"set","type":"set","title":"SET Health","col":1,"row":0,"inputs":["exec","float:Health"],"outputs":["exec","float:Out"]},
    {"id":"call","type":"function","title":"Call On Health Changed","icon":"envelope","col":2,"row":0,"inputs":["exec","float:New Health"],"outputs":["exec"]}
  ],
  "links": [
    "ev.then -> set.exec",
    "ev.damage -> hp.damage",
    "hp.newhealth -> set.health",
    "set.then -> call.exec",
    "set.out -> call.newhealth"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// HealthComponent.h
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnHealthChangedSignature, float, NewHealth);

UCLASS(ClassGroup=(Custom), meta=(BlueprintSpawnableComponent))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UPROPERTY(BlueprintAssignable, Category="Health")
    FOnHealthChangedSignature OnHealthChanged;

    UFUNCTION(BlueprintCallable, Category="Health")
    void ApplyDamage(float Damage);

private:
    float Health = 100.f;
    float MaxHealth = 100.f;
};

// HealthComponent.cpp
void UHealthComponent::ApplyDamage(float Damage)
{
    Health = FMath::Clamp(Health - Damage, 0.f, MaxHealth);
    OnHealthChanged.Broadcast(Health);
}
```

</div>
</div>
</div>

:::tip When to use which
Define the delegate in **C++** with `UPROPERTY(BlueprintAssignable)` whenever both C++ systems and Blueprint HUDs/Audio need to subscribe. Use a **native (non-dynamic) `DECLARE_MULTICAST_DELEGATE`** if only C++ listens, since native delegates skip reflection overhead and support lambdas.
:::

## 4. Enhanced Input Action Binding

Enhanced Input separates raw hardware bindings (Input Mapping Contexts) from gameplay intent (Input Actions). Both Blueprint and C++ listen to the same `UInputAction` assets.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 4 · Enhanced Input Action Binding</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 4">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-enhanced-input",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "EnhancedInputAction IA_Move splits the 2D Axis Value into X and Y and drives Add Movement Input",
  "caption": "Enhanced Input Action nodes expose Triggered, Started, Ongoing, and Completed execution pins directly in Blueprint.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Move","col":0,"row":0,"outputs":["exec:Triggered","struct:Action Value"]},
    {"id":"brk","type":"pure","title":"Break Vector 2D","col":1,"row":1,"inputs":["struct:In Vec"],"outputs":["float:X","float:Y"]},
    {"id":"fwd","type":"pure","title":"Get Actor Forward Vector","col":1,"row":2,"outputs":["vector:Return Value"]},
    {"id":"move","type":"function","title":"Add Movement Input","col":2,"row":0,"inputs":["exec","vector:World Direction","float:Scale Value"],"outputs":["exec"]}
  ],
  "links": [
    "ia.triggered -> move.exec",
    "ia.actionvalue -> brk.invec",
    "fwd.returnvalue -> move.worlddirection",
    "brk.y -> move.scalevalue"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// MyCharacter.h (add "EnhancedInput" to Build.cs PublicDependencyModuleNames)
UPROPERTY(EditDefaultsOnly, Category="Input")
TObjectPtr<UInputAction> MoveAction;

void HandleMove(const FInputActionValue& Value);
virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

// MyCharacter.cpp
#include "EnhancedInputComponent.h"

void AMyCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        if (MoveAction)
        {
            EIC->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AMyCharacter::HandleMove);
        }
    }
}

void AMyCharacter::HandleMove(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    AddMovementInput(GetActorForwardVector(), Axis.Y);
    AddMovementInput(GetActorRightVector(), Axis.X);
}
```

</div>
</div>
</div>

:::tip When to use which
Bind core locomotion, combat, and camera input in **C++** so prediction, movement modes, and GAS ability triggers stay deterministic. Use **Blueprint** Input Action events for UI shortcuts, debug toggles, or level-specific interactions.
:::

## 5. Gameplay Tag Query & Matching

Hierarchical Gameplay Tags (such as `State.Movement.Sprinting` or `Status.Debuff.Stunned`) replace brittle boolean flags and string comparisons across Blueprint, C++, and GAS.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 5 · Gameplay Tag Matching</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 5">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-gameplay-tags",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "Checks whether OwnedTags has Status.Debuff.Stunned before allowing Dash to execute",
  "caption": "Has Tag supports hierarchical parent matching (checking Status.Debuff matches Status.Debuff.Stunned unless Exact Match is checked).",
  "nodes": [
    {"id":"ev","type":"event","title":"Try Dash","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec"]},
    {"id":"tags","type":"pure","title":"Get Owned Tags","col":0,"row":1,"outputs":["struct:Owned Tags"]},
    {"id":"has","type":"pure","title":"Has Tag","col":1,"row":1,"inputs":["struct:Tag Container","struct:Tag=Status.Debuff.Stunned","bool:Exact Match=false"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"dash","type":"function","title":"Execute Dash","col":3,"row":0,"inputs":["exec"],"outputs":["exec"]}
  ],
  "links": [
    "ev.then -> br.exec",
    "tags.ownedtags -> has.tagcontainer",
    "has.returnvalue -> br.condition",
    "br.false -> dash.exec"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// MyGameplayTags.h (add "GameplayTags" to Build.cs)
#include "NativeGameplayTags.h"

namespace MyTags
{
    UE_DECLARE_GAMEPLAY_TAG_EXTERN(Status_Debuff_Stunned);
}

// MyGameplayTags.cpp
namespace MyTags
{
    UE_DEFINE_GAMEPLAY_TAG(Status_Debuff_Stunned, "Status.Debuff.Stunned");
}

// Usage in Character / Component
bool AMyCharacter::CanDash() const
{
    // Matches Status.Debuff.Stunned and any child tag beneath it
    return !OwnedTags.HasTag(MyTags::Status_Debuff_Stunned);
}
```

</div>
</div>
</div>

:::tip When to use which
Declare shared tags with `UE_DEFINE_GAMEPLAY_TAG` in **C++** so they register automatically at startup with zero string typos and still appear in the Blueprint tag picker for designers.
:::

## 6. Replicated Variable (`RepNotify` / `OnRep`) & Server RPC

Multiplayer state in Unreal Engine 5.9 is server-authoritative: clients ask the server to act via a **Server RPC**, the server mutates a **ReplicatedUsing** variable, and clients react inside the **OnRep** callback.

<div class="cookbook-pair" data-cookbook-pair data-view="split">
<div class="cookbook-pair-head">
<span class="cookbook-pair-title">Pattern 6 · RepNotify Variable & Server RPC</span>
<div class="cookbook-seg" role="group" aria-label="Toggle view for Pattern 6">
<button type="button" class="cookbook-seg-btn active" data-cookbook-view="split">Side-by-Side</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="bp">Blueprint</button>
<button type="button" class="cookbook-seg-btn" data-cookbook-view="cpp">C++</button>
</div>
</div>
<div class="cookbook-cols">
<div class="cookbook-col cookbook-bp">
<div class="cookbook-col-label">Blueprint Graph</div>

```blueprint
{
  "id": "cookbook-repnotify",
  "graph": "Event Graph",
  "gapX": 64,
  "rowGap": 46,
  "title": "Client calls Server_ToggleDoor (Run on Server, Reliable), which flips RepNotify boolean bIsOpen; OnRep_bIsOpen updates door visuals",
  "caption": "In Blueprint, setting a RepNotify variable automatically triggers OnRep on both server and clients; in C++, call OnRep manually on the server if needed.",
  "nodes": [
    {"id":"rpc","type":"event","title":"Server_ToggleDoor","subtitle":"Run on Server · Reliable","col":0,"row":0,"outputs":["exec"]},
    {"id":"not","type":"pure","title":"NOT Boolean","col":0,"row":1,"inputs":["bool:bIsOpen"],"outputs":["bool:Out"]},
    {"id":"set","type":"set","title":"SET w/ Notify bIsOpen","col":1,"row":0,"inputs":["exec","bool:bIsOpen"],"outputs":["exec"]},
    {"id":"rep","type":"event","title":"OnRep_bIsOpen","subtitle":"RepNotify Function","col":2,"row":0,"outputs":["exec"]},
    {"id":"vis","type":"function","title":"Update Door Mesh","col":3,"row":0,"inputs":["exec"],"outputs":["exec"]}
  ],
  "links": [
    "rpc.then -> set.exec",
    "not.out -> set.bisopen",
    "rep.then -> vis.exec"
  ]
}
```

</div>
<div class="cookbook-col cookbook-cpp">
<div class="cookbook-col-label">UE 5.9 C++</div>

```cpp
// DoorActor.h
UCLASS()
class MYGAME_API ADoorActor : public AActor
{
    GENERATED_BODY()
public:
    ADoorActor();

    UFUNCTION(Server, Reliable, BlueprintCallable, Category="Door")
    void ServerToggleDoor();

    virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const override;

protected:
    UPROPERTY(ReplicatedUsing=OnRep_IsOpen, BlueprintReadOnly, Category="Door")
    bool bIsOpen = false;

    UFUNCTION()
    void OnRep_IsOpen();
};

// DoorActor.cpp
#include "DoorActor.h"
#include "Net/UnrealNetwork.h"

ADoorActor::ADoorActor() { bReplicates = true; }

void ADoorActor::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    DOREPLIFETIME(ADoorActor, bIsOpen);
}

void ADoorActor::ServerToggleDoor_Implementation()
{
    bIsOpen = !bIsOpen;
    OnRep_IsOpen(); // C++ does not auto-invoke OnRep on the server
}
```

</div>
</div>
</div>

:::important Key Blueprint vs. C++ RepNotify Difference
In **Blueprint**, setting a `RepNotify` variable automatically calls `OnRep_*` on the server as well as every client. In **C++**, `OnRep_*` is **only called automatically on clients** when a replicated value arrives over the network—so on a listen server, call `OnRep_IsOpen()` explicitly right after updating the variable on the server.
:::


## Blueprint vs. C++ Quick Decision Matrix

When deciding where a new feature belongs in a UE 5.9 project, use this rule of thumb:

- **Keep in C++:** Base Actor and Component classes, replication (`GetLifetimeReplicatedProps`), custom Gameplay Abilities and Attribute Sets, heavy per-tick math or trace loops, subsystems (`UGameInstanceSubsystem`, `UWorldSubsystem`), and third-party SDK integrations.
- **Keep in Blueprint:** Concrete child classes that assign meshes, Niagara systems, audio cues, and UI widgets; level-specific scripting; rapid gameplay prototyping; and high-level state wiring via `BlueprintAssignable` delegates and `BlueprintImplementableEvent` hooks.
- **Bridge the two cleanly:** Expose C++ configuration with `UPROPERTY(EditDefaultsOnly, BlueprintReadOnly)` and expose C++ actions with `UFUNCTION(BlueprintCallable)` so designers never need to edit C++ headers to tune feel or swap assets.

## Further Reading

- [Blueprints Overview](doc:blueprints/overview) and [Advanced Blueprint Patterns](doc:blueprints/advanced-patterns)
- [C++ Reflection & Macros](doc:cpp/reflection-and-macros) and [Delegates & Interfaces](doc:cpp/delegates-interfaces)
- [Enhanced Input](doc:gameplay/enhanced-input) and [Networking & Multiplayer](doc:gameplay/networking)
