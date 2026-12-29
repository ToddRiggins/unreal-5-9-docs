---
title: "Hands-On: A Reusable Interaction System"
description: "Build a reusable interaction system in Blueprint with BPI_Interactable, a base BP_Interactable actor, a Timeline-driven BP_Door, and an interaction trace."
section: blueprints
order: 5
level: Intermediate
badge: "Hands-on"
tags: [blueprints, interfaces, interaction, timeline, hands-on]
updated: "2026-12-28"
official:
  - title: "Interfaces in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/interfaces-in-unreal-engine?application_version=5.9"
  - title: "Event Dispatchers and Delegates Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/event-dispatchers-and-delegates-quick-start-guide-in-unreal-engine?application_version=5.9"
  - title: "Enhanced Input in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine?application_version=5.9"
---

Interaction systems age badly when every interactable is a special case. This build avoids that with a **Blueprint Interface** (`BPI_Interactable`) that any actor can implement, a reusable base actor (`BP_Interactable`) that owns the shared collision, prompt gate, and dispatcher, and a `BP_Door` child that only adds door behavior. A camera trace on the character sends the interaction command, so no cast to `BP_Door` is ever needed. The C++ equivalent is shown at the end.

| Asset | Type | Role |
| --- | --- | --- |
| `BPI_Interactable` | Blueprint Interface | Declares `Interact(Instigator: Actor)`; no variables, components, or graphs. |
| `BP_Interactable` | Blueprint Class (Actor) | Implements `BPI_Interactable`; has a trace box, prompt gate, and `OnInteracted` dispatcher. |
| `BP_Door` | Child of `BP_Interactable` | Overrides `Activate` with a Timeline that swings the door mesh. |
| `BP_DoorIndicator` (optional) | Actor Blueprint | Point light that listens to `OnInteracted` and changes color. |

## 1. Create the BPI_Interactable interface

:::steps
1. In the Content Browser, click **+ Add → Blueprints → Blueprint Interface**. Name it `BPI_Interactable` and open it.
2. In **My Blueprint**, click **+ Add → Function** and name it `Interact`.
3. Select `Interact` and add an input parameter named `Instigator` of type **Actor**. Leave the return value empty.
4. Compile and save. The interface now guarantees that every implementer exposes a callable `Interact` taking one Actor.
:::

## 2. Build the BP_Interactable base actor

Create a Blueprint Class with parent **Actor** named `BP_Interactable`. This actor holds everything every interactable shares.

:::steps
1. Add a **Box Collision** component named `InteractionBox` as the root, with a Box Extent covering the object.
2. In Details → **Collision → Collision Preset**, choose **Custom**: set **Object Type** to `WorldDynamic`, every response except **Visibility** to **Ignore**, and **Visibility** to **Block**. Traces hit the box; the player walks through it.
3. Add a **Static Mesh** component named `BaseMesh` under the root if the base object should be visible (collision off).
4. Add a variable `bCanInteract` (Boolean, default **true**) and enable its **eye** icon.
5. Add an Event Dispatcher named `OnInteracted` in **My Blueprint** with one input: `Instigator` (Actor).
6. Create a function `Activate` with an input `Instigator` (Actor), empty for now. Child Blueprints will override it.
7. In **Class Settings → Interfaces**, add `BPI_Interactable`; under **My Blueprint → Interfaces**, implement `Interact`. In the Event Graph: `Interact (Instigator) → Branch (bCanInteract)`; on **True**, call `OnInteracted` and then `Activate`, passing `Instigator` to both.
8. Compile and save `BP_Interactable`.
:::

The base actor enforces the gate, fires the dispatcher, and calls an overridable function; `BP_Door` only implements `Activate`.

```blueprint
{
  "id": "base-interact",
  "graph": "Event Graph",
  "gapX": 60,
  "title": "BP_Interactable Event Interact branches on Can Interact, then calls the On Interacted dispatcher and the overridable Activate function with the Instigator",
  "caption": "BP_Interactable's Event Graph: Event Interact (from BPI_Interactable) is gated by Can Interact; on True it calls the On Interacted dispatcher and then the overridable Activate function, passing Instigator to both through a reroute node.",
  "nodes": [
    {"id":"ei","type":"event","title":"Event Interact","col":0,"row":0,"outputs":["exec","actor:Instigator"]},
    {"id":"can","type":"variable","title":"Can Interact","col":0,"row":1,"outputs":["bool"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"rr","type":"reroute","col":1,"row":1,"dy":64,"align":"center"},
    {"id":"call","type":"function","title":"Call On Interacted","icon":"envelope","col":2,"row":0,"inputs":["exec","object:Target=self","actor:Instigator"],"outputs":["exec"]},
    {"id":"act","type":"function","title":"Activate","subtitle":"Target is BP Interactable","col":3,"row":1,"inputs":["exec","object:Target=self","actor:Instigator"],"outputs":["exec"]}
  ],
  "links": [
    "ei -> br",
    "can.out -> br.condition",
    "br.true -> call",
    "call -> act",
    "ei.instigator -> rr",
    "rr -> call.instigator",
    "rr -> act.instigator"
  ]
}
```

## 3. Create BP_Door as a child Blueprint

Right-click `BP_Interactable` in the Content Browser and choose **Create Child Blueprint Class**; name it `BP_Door`.

:::steps
1. Add a **Scene Component** named `DoorHinge` at the hinge edge of the doorway (the edge the door swings around).
2. Add **Static Mesh** components `DoorFrame` and `DoorMesh` (frame and slab, or basic shapes from Engine/Starter Content). Attach `DoorMesh` under `DoorHinge`, offset so its edge sits on the hinge; attach `DoorFrame` to the root.
3. Size `InteractionBox` to cover the doorway. Let the meshes block the player physically; leave **Visibility** blocking on `InteractionBox` for the trace.
4. Add a **Timeline** component named `DoorTimeline`. In the Timeline editor add a **Float Track** `DoorAlpha` with keys `(0.0 s, 0.0)` and `(1.0 s, 1.0)`, length `1.0` second, then close the editor.
5. Add a private Boolean variable `bIsOpen` (default **false**, eye icon off).
6. Under **My Blueprint → Functions → Override**, choose `Activate`. Because it has no return value, it appears as **Event Activate** in the Event Graph. Branch on `bIsOpen`:
   - **False** (open the door): set `bIsOpen` true and `bCanInteract` false, then drag in `DoorTimeline` and call **Play from Start** (Target is Timeline Component).
   - **True** (close the door): set `bIsOpen` false and `bCanInteract` false, then call **Reverse** on `DoorTimeline`.
7. From `DoorTimeline` **Update**, connect `Lerp (Rotator)` A = `(0, 0, 0)`, B = Yaw `90` (the rotator pin reads `X 0.0  Y 0.0  Z 90.0`; Z is Yaw), Alpha = `DoorAlpha`, into **Set Relative Rotation** targeting `DoorHinge`. On **Finished**, set `bCanInteract` back to true.
8. Compile and save `BP_Door`.
:::

```blueprint
{
  "id": "door-activate",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 82,
  "title": "BP_Door's Event Activate override branches on Is Open: True closes the door and calls Reverse on DoorTimeline; False opens it and calls Play from Start; both lock Can Interact",
  "caption": "BP_Door › Event Activate: overriding the parent's Activate function (it has no outputs) places it as an event in the Event Graph. Branch on Is Open. True closes the door (Is Open = false) and calls Reverse on the DoorTimeline component; False opens it (Is Open = true) and calls Play from Start. Both paths lock Can Interact until the timeline finishes.",
  "nodes": [
    {"id":"fn","type":"event","title":"Event Activate","col":0,"row":0,"outputs":["exec","actor:Instigator"]},
    {"id":"open","type":"variable","title":"Is Open","col":0,"row":0,"outputs":["bool"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"s1","type":"set","col":2,"row":0,"inputs":["exec","bool:Is Open=false"],"outputs":["exec","bool"]},
    {"id":"s2","type":"set","col":3,"row":0,"inputs":["exec","bool:Can Interact=false"],"outputs":["exec","bool"]},
    {"id":"tl","type":"variable","title":"DoorTimeline","col":3,"row":0,"dy":10,"outputs":["object"]},
    {"id":"rev","type":"function","title":"Reverse","subtitle":"Target is Timeline Component","col":4,"row":0,"inputs":["exec","object:Target"],"outputs":["exec"]},
    {"id":"s3","type":"set","col":2,"row":1,"inputs":["exec","bool:Is Open=true"],"outputs":["exec","bool"]},
    {"id":"s4","type":"set","col":3,"row":1,"inputs":["exec","bool:Can Interact=false"],"outputs":["exec","bool"]},
    {"id":"tl2","type":"variable","title":"DoorTimeline","col":3,"row":1,"dy":10,"outputs":["object"]},
    {"id":"play","type":"function","title":"Play from Start","subtitle":"Target is Timeline Component","col":4,"row":1,"inputs":["exec","object:Target"],"outputs":["exec"]}
  ],
  "links": [
    "fn -> br",
    "open.out -> br.condition",
    "br.true -> s1",
    "s1 -> s2",
    "s2 -> rev",
    "tl.out -> rev.target",
    "br.false -> s3",
    "s3 -> s4",
    "s4 -> play",
    "tl2.out -> play.target"
  ],
  "comments": [
    {"title":"True · close the door","nodes":["s1","s2","tl","rev"],"color":"#d19a2a"},
    {"title":"False · open the door","nodes":["s3","s4","tl2","play"],"color":"#3fa35f"}
  ]
}
```

```blueprint
{
  "id": "door-timeline",
  "graph": "Event Graph",
  "gapX": 60,
  "title": "DoorTimeline Update drives Set Relative Rotation on DoorHinge with Lerp (Rotator) from 0 to 90 degrees yaw using Door Alpha; Finished sets Can Interact back to true",
  "caption": "BP_Door's Event Graph: the DoorTimeline node's Update pin fires every frame while it plays, Lerp (Rotator) blends from (0, 0, 0) to Yaw 90 (shown as Z) by the Door Alpha track, and Set Relative Rotation turns DoorHinge. Finished re-opens the Can Interact gate.",
  "nodes": [
    {"id":"tl","type":"timeline","title":"DoorTimeline","col":0,"inputs":["exec:Play","exec:Play from Start","exec:Stop","exec:Reverse","exec:Reverse from End","exec:Set New Time","float:New Time=0.0"],"outputs":["exec:Update","exec:Finished","enum:Direction","float:Door Alpha"]},
    {"id":"hinge","type":"variable","title":"DoorHinge","col":1,"dy":60,"outputs":["object"]},
    {"id":"lerp","type":"pure","title":"Lerp (Rotator)","col":1,"inputs":["rotator:A=X 0.0 Y 0.0 Z 0.0","rotator:B=X 0.0 Y 0.0 Z 90.0","float:Alpha","bool:Shortest Path=true"],"outputs":["rotator:Return Value"]},
    {"id":"set","type":"set","col":1,"dy":4,"inputs":["exec","bool:Can Interact=true"],"outputs":["exec","bool"]},
    {"id":"srr","type":"function","title":"Set Relative Rotation","subtitle":"Target is Scene Component","col":2,"inputs":["exec","object:Target","rotator:New Rotation","bool:Sweep=false","bool:Teleport=false"],"outputs":["exec","struct:Sweep Hit Result"]}
  ],
  "links": [
    "tl.update -> srr",
    "tl.dooralpha -> lerp.alpha",
    "lerp.returnvalue -> srr.newrotation",
    "hinge.out -> srr.target",
    "tl.finished -> set"
  ]
}
```

`bCanInteract` is the gate: while the timeline moves, the base actor rejects `Interact` calls, so spamming the use key cannot flip the door mid-swing.

:::tip Hinge pivot
If the door rotates around its center instead of its edge, the pivot of `DoorMesh` is centered. Offset `DoorMesh` under `DoorHinge` so the mesh's edge aligns with the hinge component's location, and rotate the hinge, not the mesh.
:::

## 4. Add the interaction trace to the character

The input side uses Enhanced Input: create an **Input Action** named `IA_Interact` (Value Type: **Digital (bool)**), add it to your mapping context (for the First Person template, `IMC_Default`) on the **E** key, and add that context at BeginPlay if the template does not already.

![Adding the input mapping context in BeginPlay with Cast To PlayerController and Add Mapping Context](media/enhanced-input/07.png "The mapping-context setup in BeginPlay: Cast To PlayerController → Get Enhanced Input Local Player Subsystem → Add Mapping Context.")

:::steps
1. In `BP_FirstPersonCharacter`'s Event Graph, add an **EnhancedInputAction IA_Interact** event and wire its **Started** pin to the logic below.
2. From **Get Controller**, call **Get Player View Point** for `Location` and `Rotation`. Compute **End** = `Location` + `Rotation`'s forward vector × `300` (interaction range in cm).
3. Add **Line Trace By Channel**: **Start** = `Location`, **End** = computed point, **Channel** = `Visibility`, **Ignore Self** = true. Set **Draw Debug Type** to `For One Frame` while testing.
4. Drag from **Break Hit Result → Hit Actor** and call **Does Implement Interface** with `BPI_Interactable`.
5. Branch on the result. On **True**, drag from `Hit Actor`, search for the `Interact` interface function, and choose the `Interact` message from `BPI_Interactable` (not a cast). Wire `Instigator` to `Self`.
6. Compile and save the character.
:::

```blueprint
{
  "id": "trace",
  "graph": "Event Graph",
  "gapX": 38,
  "rowGap": 36,
  "title": "IA_Interact Started runs Line Trace By Channel from the player view point to 300 cm along the view rotation's forward vector",
  "caption": "BP_FirstPersonCharacter, part 1: on IA_Interact Started, Get Player View Point supplies the camera location and rotation; End = Location + Get Forward Vector × 300. Line Trace By Channel traces Visibility from Start to End, ignoring self, with debug drawing for one frame.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Interact","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed","bool:Action Value","float:Elapsed Seconds","float:Triggered Seconds","object:Input Action"]},
    {"id":"gc","type":"pure","title":"Get Controller","subtitle":"Target is Pawn","col":0,"row":1,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"vp","type":"pure","title":"Get Player View Point","subtitle":"Target is Controller","col":1,"row":1,"inputs":["object:Target"],"outputs":["vector:Out Location","rotator:Out Rotation"]},
    {"id":"fv","type":"pure","title":"Get Forward Vector","col":2,"row":1,"dy":84,"inputs":["rotator:In Rot"],"outputs":["vector:Return Value"]},
    {"id":"mul","type":"math","title":"×","col":3,"row":1,"dy":84,"inputs":["vector","float=300.0"],"outputs":["vector"]},
    {"id":"add","type":"math","title":"+","col":4,"row":1,"inputs":["vector","vector"],"outputs":["vector"]},
    {"id":"lt","type":"function","title":"Line Trace By Channel","subtitle":"Target is Kismet System Library","col":5,"row":0,"dy":30,"inputs":["exec","vector:Start","vector:End","enum:Trace Channel=Visibility","bool:Trace Complex=false","object[]:Actors to Ignore","enum:Draw Debug Type=For One Frame","bool:Ignore Self=true"],"outputs":["exec","struct:Out Hit","bool:Return Value"]}
  ],
  "links": [
    "ia.started -> lt",
    "gc.returnvalue -> vp.target",
    "vp.outrotation -> fv.inrot",
    "fv.returnvalue -> mul.in",
    "mul.out -> add.in2",
    "vp.outlocation -> add.in",
    "vp.outlocation -> lt.start",
    "add.out -> lt.end"
  ]
}
```

```blueprint
{
  "id": "trace-hit",
  "graph": "Event Graph",
  "gapX": 44,
  "rowGap": 30,
  "title": "Line Trace result: Break Hit Result's Hit Actor is checked with Does Implement Interface; on True the Interact message is sent to the hit actor with Self as Instigator",
  "caption": "BP_FirstPersonCharacter, part 2: Break Hit Result exposes Hit Actor; Does Implement Interface guards the call so walls and props are skipped; on True the Interact message from BPI_Interactable goes to the hit actor with Instigator = Self — no cast to BP_Door.",
  "nodes": [
    {"id":"lt","type":"function","title":"Line Trace By Channel","subtitle":"Target is Kismet System Library","col":0,"row":0,"inputs":["exec"],"outputs":["exec","struct:Out Hit","bool:Return Value"]},
    {"id":"brk","type":"pure","title":"Break Hit Result","col":1,"row":1,"inputs":["struct:Hit"],"outputs":["bool:Blocking Hit","vector:Location","vector:Impact Point","actor:Hit Actor","object:Hit Component"]},
    {"id":"does","type":"pure","title":"Does Implement Interface","subtitle":"Target is Kismet System Library","col":2,"row":1,"inputs":["object:Test Object","class:Interface=BPI_Interactable"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":3,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"self","type":"variable","title":"Self","col":3,"row":1,"outputs":["object"]},
    {"id":"rr","type":"reroute","col":3,"row":1,"dy":62,"align":"center"},
    {"id":"msg","type":"message","title":"Interact","subtitle":"Target is BPI Interactable","col":4,"row":0,"inputs":["exec","object:Target","actor:Instigator"],"outputs":["exec"]}
  ],
  "links": [
    "lt -> br",
    "lt.outhit -> brk.hit",
    "brk.hitactor -> does.testobject",
    "brk.hitactor -> rr",
    "rr -> msg.target",
    "does.returnvalue -> br.condition",
    "br.true -> msg",
    "self.out -> msg.instigator"
  ]
}
```

The message call needs only the interface contract; a door, chest, or lever each runs its own implementation. Guarding with **Does Implement Interface** avoids sending messages to walls and props.

## 5. Notify other actors with OnInteracted

The optional `BP_DoorIndicator` shows why the dispatcher exists. Create an Actor Blueprint with a **Point Light** component:

:::steps
1. Add a `Target Door` variable of type **BP_Door** (Object Reference) and enable its **eye** icon so you can pick a door in the level.
2. In **Event Begin Play**, check **Is Valid** on `Target Door`, then use **Bind Event to OnInteracted** on it.
3. Wire the red event pin to a custom event `HandleInteracted(Instigator: Actor)` that calls **Set Light Color** (for example, to green) and/or **Play Sound at Location**.
4. Compile and save. Place the indicator next to a `BP_Door` and set `Target Door` in Details. Optionally call **Unbind All Events** in `EndPlay`.
:::

## 6. Test the system

Place a `BP_Door` in the level, stand within 300 cm facing it, and press **E**. The door swings open over one second and the indicator reacts; a second press during the swing is ignored, and pressing **E** after it finishes closes the door. If nothing opens, turn on debug draw and confirm the trace hits `InteractionBox` (**Visibility** response) and that `BP_Door` still lists `BPI_Interactable` under **Class Settings → Interfaces**.

## The same system in C++ and Blueprint

### The C++ way

**`Interactable.h`**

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
```

**`InteractableDoor.h`**

```cpp
// InteractableDoor.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Components/TimelineComponent.h"
#include "Interactable.h"
#include "InteractableDoor.generated.h"

class UBoxComponent;
class UStaticMeshComponent;
class UCurveFloat;

UCLASS()
class MYGAME_API AInteractableDoor : public AActor, public IInteractable
{
    GENERATED_BODY()
public:
    AInteractableDoor();

    virtual void Interact_Implementation(AActor* Instigator) override;

protected:
    virtual void BeginPlay() override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Door")
    TObjectPtr<UBoxComponent> InteractionBox;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Door")
    TObjectPtr<UStaticMeshComponent> DoorMesh;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Door")
    TObjectPtr<UTimelineComponent> DoorTimeline;

    UPROPERTY(EditAnywhere, Category = "Door")
    TObjectPtr<UCurveFloat> DoorCurve;

    bool bIsOpen = false;
    FOnTimelineFloat DoorProgressDelegate;

    UFUNCTION()
    void HandleDoorProgress(float Alpha);
};
```

**`InteractableDoor.cpp`**

```cpp
// InteractableDoor.cpp
#include "InteractableDoor.h"
#include "Components/BoxComponent.h"
#include "Components/StaticMeshComponent.h"

AInteractableDoor::AInteractableDoor()
{
    PrimaryActorTick.bCanEverTick = false;

    InteractionBox = CreateDefaultSubobject<UBoxComponent>(TEXT("InteractionBox"));
    SetRootComponent(InteractionBox);

    DoorMesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("DoorMesh"));
    DoorMesh->SetupAttachment(InteractionBox);

    DoorTimeline = CreateDefaultSubobject<UTimelineComponent>(TEXT("DoorTimeline"));
}

void AInteractableDoor::BeginPlay()
{
    Super::BeginPlay();

    if (DoorCurve)
    {
        DoorProgressDelegate.BindUFunction(this, FName("HandleDoorProgress"));
        DoorTimeline->AddInterpFloat(DoorCurve, DoorProgressDelegate);
        DoorTimeline->SetTimelineLength(1.f);
    }
}

void AInteractableDoor::Interact_Implementation(AActor* Instigator)
{
    bIsOpen = !bIsOpen;
    if (bIsOpen)
    {
        DoorTimeline->PlayFromStart();
    }
    else
    {
        DoorTimeline->Reverse();
    }
}

void AInteractableDoor::HandleDoorProgress(float Alpha)
{
    const FRotator Target(0.f, 90.f, 0.f);
    DoorMesh->SetRelativeRotation(FMath::Lerp(FRotator::ZeroRotator, Target, Alpha));
}
```

```cpp
// Character trace calling the interface from C++ (works for Blueprint implementers too).
FHitResult Hit;
const FVector Start = ViewLocation;
const FVector End = Start + ViewRotation.Vector() * 300.f;
FCollisionQueryParams Params(SCENE_QUERY_STAT(InteractTrace), false, this);

if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))
{
    if (AActor* HitActor = Hit.GetActor(); HitActor && HitActor->Implements<UInteractable>())
    {
        IInteractable::Execute_Interact(HitActor, this);
    }
}
```
For C++, create a `UCurveFloat` asset with keys (0, 0) and (1, 1) and assign it to `DoorCurve`. `BindUFunction` requires `HandleDoorProgress` to be marked `UFUNCTION()`. `Execute_Interact` is mandatory for Blueprint-implemented interfaces because `Cast<IInteractable>` returns null for Blueprint classes.

### The Blueprint way

Steps 1–4 are the Blueprint equivalent: `BPI_Interactable` declares `Interact(Instigator: Actor)`; `BP_Interactable` implements it, checks `bCanInteract`, calls `OnInteracted`, then the overridable `Activate`; `BP_Door` overrides `Activate` with `DoorTimeline`; and the character's trace checks **Does Implement Interface** before sending `Interact`.

## Pitfalls and checklist

- **Trace never hits:** `InteractionBox` is not set to block **Visibility**, is too small, or the trace range is wrong. Draw the trace while testing.
- **Interact does nothing:** the actor does not implement `BPI_Interactable`, `bCanInteract` is false, or `Activate` was not overridden.
- **Door spins through the frame:** rotate `DoorHinge` at the edge with the mesh offset, not a centered cube around its own pivot.
- **Rapid presses flip mid-animation:** keep the `bCanInteract` gate and restore it on **Finished**.
- **Dispatcher listeners on dead actors:** unbind in `EndPlay`/`Destruct` and validate `Target Door` before binding.

Next, read [Advanced Blueprint Patterns](doc:blueprints/advanced-patterns) for soft references, replication, and profiling, [Enhanced Input in 5.9](doc:gameplay/enhanced-input) for input actions and mapping contexts, and [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces) for the native interface and delegate patterns.
