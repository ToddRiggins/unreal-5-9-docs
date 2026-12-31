# Enhanced Input in 5.9

> Build contextual player controls with Input Actions, Mapping Contexts, modifiers, triggers, remapping, C++ SetupPlayerInputComponent bindings, and Blueprint events in UE 5.9.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/
Section: Gameplay Systems
Updated: 2026-12-31

**Enhanced Input** is Unreal Engine's asset-based input system, enabled by default in 5.9 projects. Instead of binding keys directly to functions, you define *what the player can do* as data assets (Input Actions), group them into swappable contexts (Input Mapping Contexts), and layer modifiers and triggers on each key. That is what makes contextual controls, chorded actions, dead zones, and runtime remapping manageable.

## Core assets

| Asset | Role | Created from |
| --- | --- | --- |
| **Input Action** (`UInputAction`) | A single player intent such as `IA_Jump` or `IA_Move`. Declares the value type and optional action-level modifiers/triggers. | Content Browser **Add (+) > Input > Input Action** |
| **Input Mapping Context** (`UInputMappingContext`) | Maps keys/buttons/axes to Input Actions and attaches per-key modifiers and triggers. Added to a local player with a priority. | **Add (+) > Input > Input Mapping Context** |
| **Input Modifier** (`UInputModifier`) | Pre-processes a raw value before triggers evaluate it (negate, swizzle, dead zone, scalar, smoothing). | Inline in a mapping, or a C++/Blueprint subclass |
| **Input Trigger** (`UInputTrigger`) | Decides *whether and when* a modified value activates the Action (down, pressed, released, hold, tap, pulse, chorded). | Inline in a mapping, or a C++/Blueprint subclass |

![Input assets are created from the Content Browser's Input category](media/enhanced-input/00.png "The Content Browser's Input category creates Input Actions, Mapping Contexts, and Player Mappable Input Configs.")

![An Input Action's Value Type and properties](media/enhanced-input/01.png "An Input Action's Details panel: Value Type, Consume Input, Trigger When Paused, Triggers, and Modifiers.")

### Value types and action properties

The **Value Type** chooses what the bound handler receives:

| Value Type | C++ value | Typical use |
| --- | --- | --- |
| `Boolean` (Digital) | `bool` | Jump, fire, interact — on/off actions |
| `Axis1D` | `float` | Trigger pressure, a single throttle axis |
| `Axis2D` | `FVector2D` | Thumbstick / WASD movement, look |
| `Axis3D` | `FVector` | Motion-controller data, 3D gestures |

Useful properties on the Input Action asset (verified in 5.9 headers):

- **Consume Input** (`bConsumeInput`, default `true`): when triggered, stops lower-priority bindings from also seeing the input.
- **Trigger When Paused** (`bTriggerWhenPaused`, default `false`): lets the action fire while the game is paused (menus, map screens).
- **Accumulation Behavior**: how multiple simultaneously held keys mapped to the same action combine (default takes the highest absolute value).
- **Triggers / Modifiers** arrays: action-wide processing applied after per-mapping modifiers.

### Trigger events

Bind to a specific `ETriggerEvent`, not just "the action fired":

| Event | Meaning | Typical triggers |
| --- | --- | --- |
| `Started` | Trigger evaluation began this frame (often the first press). Fires before `Triggered` on the same frame. | Pressed, Down |
| `Ongoing` | Evaluation is in progress but not yet satisfied. | Hold, Pulse |
| `Triggered` | All trigger requirements are satisfied; fires every frame while held unless a one-shot trigger stops it. | Down, Hold, Pulse |
| `Completed` | Evaluation transitioned from `Triggered` back to `None` (for example, releasing a held key). | Released, Hold and Release |
| `Canceled` | Evaluation started but never triggered (for example, released before a Hold threshold). | Hold (released early) |

Use `Started` for one-shot presses and `Triggered` for continuous movement or aiming. For both press and release logic on one key, bind two handlers to `Started` and `Completed`.

## Adding a mapping context and binding actions

A mapping context does nothing until it is added to the local player's **Enhanced Input Local Player Subsystem** (`UEnhancedInputLocalPlayerSubsystem`). Add it when the player pawn is ready, and remove it when that mode ends (exiting a vehicle, closing a menu).

![An Input Mapping Context listing actions, keys, modifiers, and triggers](media/enhanced-input/06.png "An Input Mapping Context in the Details panel: each Input Action expands to keys and per-key triggers and modifiers.")

### The C++ way

Add `"EnhancedInput"` to your module's `Build.cs`:

```csharp
PublicDependencyModuleNames.AddRange(new string[]
{
    "Core", "CoreUObject", "Engine", "InputCore", "EnhancedInput"
});
```

Header — expose the assets as editable properties so designers can assign them:

```cpp
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "MyCharacter.generated.h"

class UInputAction;
class UInputMappingContext;
struct FInputActionValue;

UCLASS()
class MYGAME_API AMyCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AMyCharacter();

protected:
    virtual void BeginPlay() override;
    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

    UPROPERTY(EditAnywhere, Category = "Input")
    TObjectPtr<UInputMappingContext> DefaultMappingContext;

    UPROPERTY(EditAnywhere, Category = "Input")
    TObjectPtr<UInputAction> MoveAction;

    UPROPERTY(EditAnywhere, Category = "Input")
    TObjectPtr<UInputAction> JumpAction;

    void OnMove(const FInputActionValue& Value);
    void OnJumpStarted(const FInputActionValue& Value);
    void OnJumpCompleted(const FInputActionValue& Value);
};
```

Source — add the context and bind handlers:

```cpp
#include "MyCharacter.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "InputActionValue.h"
#include "GameFramework/Controller.h"

void AMyCharacter::BeginPlay()
{
    Super::BeginPlay();

    if (APlayerController* PC = Cast<APlayerController>(Controller))
    {
        if (UEnhancedInputLocalPlayerSubsystem* Subsystem =
                ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
        {
            Subsystem->AddMappingContext(DefaultMappingContext, 0 /*Priority*/);
        }
    }
}

void AMyCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);

    if (UEnhancedInputComponent* Input = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        Input->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AMyCharacter::OnMove);
        Input->BindAction(JumpAction, ETriggerEvent::Started, this, &AMyCharacter::OnJumpStarted);
        Input->BindAction(JumpAction, ETriggerEvent::Completed, this, &AMyCharacter::OnJumpCompleted);
    }
}

void AMyCharacter::OnMove(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    if (Controller)
    {
        const FRotator YawRotation(0.f, Controller->GetControlRotation().Yaw, 0.f);
        const FVector Forward = FRotationMatrix(YawRotation).GetUnitAxis(EAxis::X);
        const FVector Right   = FRotationMatrix(YawRotation).GetUnitAxis(EAxis::Y);
        AddMovementInput(Forward, Axis.Y);
        AddMovementInput(Right, Axis.X);
    }
}
```

`BindAction` accepts handlers with no parameters, `(const FInputActionValue&)`, `(const FInputActionInstance&)`, or a dynamic four-parameter form; use [`FInputActionInstance`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionInstance/) for the trigger event and timers, or [`FInputActionValue`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionValue/) for the value alone. Remove a context with `Subsystem->RemoveMappingContext(VehicleContext)`.

### The Blueprint way

1. Create `IA_Move` (`Axis2D`), `IA_Jump` (`Digital (bool)`), and `IMC_Default` in the Content Browser.
2. Open `IMC_Default`, add a mapping for each action, and pick keys (for example, `W/A/S/D` for Move and `Space Bar` for Jump).
3. Open your Character Blueprint. On **Event BeginPlay**, get the Player Controller, call **Cast To PlayerController**, then **Get Enhanced Input Local Player Subsystem** and **Add Mapping Context** with `IMC_Default` and Priority `0`.
4. In the Event Graph, right-click and search for your action name (it appears as `EnhancedInputAction IA_Jump`) or choose **Enhanced Action Events** and pick the action.
5. Connect the exec pins you need: `Started`, `Ongoing`, `Triggered`, `Completed`, or `Canceled`.

![Blueprint graph adding a mapping context](media/enhanced-input/07.png "Adding IMC_Default to the local player's Enhanced Input subsystem in BeginPlay.")

![An Enhanced Input Action node in Blueprint](media/enhanced-input/04.png "An EnhancedInputAction node wired to a Print String; each trigger event has its own exec pin.")

```blueprint
{
  "id": "move",
  "graph": "Event Graph",
  "gapX": 56,
  "title": "IA_Move Triggered: Break Vector 2D splits the Axis2D Action Value; X drives Add Movement Input along the actor's right vector and Y along its forward vector",
  "caption": "Movement from an Axis2D action: bind Triggered (fires every frame while the stick or WASD is held), split the Vector2D Action Value with Break Vector 2D, then call Add Movement Input twice: X along Get Actor Right Vector, Y along Get Actor Forward Vector. The Swizzle and Negate modifiers in IMC_Default turn W/A/S/D into that single 2D value.",
  "nodes": [
    {"id":"mv","type":"event","title":"EnhancedInputAction IA_Move","icon":"input","col":0,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed","struct:Action Value","float:Elapsed Seconds","float:Triggered Seconds","object:Input Action"]},
    {"id":"rv","type":"pure","title":"Get Actor Right Vector","subtitle":"Target is Actor","col":1,"dy":70,"inputs":["object:Target=self"],"outputs":["vector:Return Value"],"minW":230},
    {"id":"fv","type":"pure","title":"Get Actor Forward Vector","subtitle":"Target is Actor","col":1,"dy":10,"inputs":["object:Target=self"],"outputs":["vector:Return Value"],"minW":230},
    {"id":"brk","type":"pure","title":"Break Vector 2D","col":1,"dy":10,"inputs":["struct:In Vec"],"outputs":["float:X","float:Y"],"minW":230},
    {"id":"amr","type":"function","title":"Add Movement Input","subtitle":"Target is Pawn","col":2,"inputs":["exec","object:Target=self","vector:World Direction","float:Scale Value=1.0","bool:Force=false"],"outputs":["exec"]},
    {"id":"amf","type":"function","title":"Add Movement Input","subtitle":"Target is Pawn","col":3,"inputs":["exec","object:Target=self","vector:World Direction","float:Scale Value=1.0","bool:Force=false"],"outputs":["exec"],"dy":200}
  ],
  "links": ["mv.triggered -> amr","amr -> amf","mv.actionvalue -> brk.invec","rv.returnvalue -> amr.worlddirection","brk.x -> amr.scalevalue","fv.returnvalue -> amf.worlddirection","brk.y -> amf.scalevalue"]
}
```

```blueprint
{
  "id": "jump-look",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 40,
  "title": "IA_Jump Started calls Jump and Completed calls Stop Jumping; IA_Look Triggered feeds Action Value X to Add Controller Yaw Input and Y to Add Controller Pitch Input",
  "caption": "Press and release on one action: IA_Jump's Started pin calls Jump and its Completed pin calls Stop Jumping (two handlers on one node). IA_Look uses Triggered for continuous aiming: X → Add Controller Yaw Input, Y → Add Controller Pitch Input.",
  "nodes": [
    {"id":"j","type":"event","title":"EnhancedInputAction IA_Jump","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed","bool:Action Value","float:Elapsed Seconds","float:Triggered Seconds","object:Input Action"]},
    {"id":"jump","type":"function","title":"Jump","subtitle":"Target is Character","col":2,"row":0,"dy":20,"inputs":["exec","object:Target=self"],"outputs":["exec"]},
    {"id":"stop","type":"function","title":"Stop Jumping","subtitle":"Target is Character","col":2,"row":0,"dy":20,"inputs":["exec","object:Target=self"],"outputs":["exec"]},
    {"id":"l","type":"event","title":"EnhancedInputAction IA_Look","icon":"input","col":0,"row":1,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed","struct:Action Value","float:Elapsed Seconds","float:Triggered Seconds","object:Input Action"]},
    {"id":"brk","type":"pure","title":"Break Vector 2D","col":1,"row":1,"dy":150,"inputs":["struct:In Vec"],"outputs":["float:X","float:Y"]},
    {"id":"yaw","type":"function","title":"Add Controller Yaw Input","subtitle":"Target is Pawn","col":2,"row":1,"inputs":["exec","object:Target=self","float:Val"],"outputs":["exec"]},
    {"id":"pitch","type":"function","title":"Add Controller Pitch Input","subtitle":"Target is Pawn","col":3,"row":1,"inputs":["exec","object:Target=self","float:Val"],"outputs":["exec"],"dy":130}
  ],
  "links": ["j.started -> jump","j.completed -> stop","l.triggered -> yaw","yaw -> pitch","l.actionvalue -> brk.invec","brk.x -> yaw.val","brk.y -> pitch.val"]
}
```

If a pawn can exist before possession (respawned or swapped), add the context in `PawnClientRestart()` or `NotifyControllerChanged()` instead of `BeginPlay`.

## Input Modifiers

Modifiers transform the raw value before any trigger sees it, in order:

| Modifier | What it does | Key properties |
| --- | --- | --- |
| **Negate** | Flips the sign of chosen axes | `bX`, `bY`, `bZ` (all default true) |
| **Swizzle Input Axis Values** | Reorders axes, e.g. moves a 1D key onto the Y axis | `Order`: `YXZ` (default), `ZXY`, etc. |
| **Dead Zone** | Zeroes small values and remaps the rest to 0–1 | `LowerThreshold` (0.2), `UpperThreshold` (1.0), `Type` (Radial/Axial) |
| **Scalar** | Multiplies by a per-axis vector | `Scalar` (default `1,1,1`) |
| **Scale By Delta Time** | Makes a per-frame value frame-rate independent | — |
| **Smooth / Smooth Delta** | Temporally smooths noisy input | smoothing speed |
| **To World Space** | Converts local-space input to world-space vectors | — |
| **FOV Scaling** | Compensates mouse sensitivity for field of view | — |
| **Response Curve** | Exponential or user-defined curve remap | curve parameters |

The classic WASD example maps four 1D keys onto one 2D axis:

| Key | Desired result | Modifiers |
| --- | --- | --- |
| `W` | +Y | Swizzle Input Axis Values (`YXZ`) |
| `S` | -Y | Negate + Swizzle (`YXZ`) |
| `A` | -X | Negate |
| `D` | +X | none |

![WASD modifiers](media/enhanced-input/13.jpg "W, A, S, and D mapped to one Axis2D action: Swizzle moves keys onto Y, Negate flips A and S.")

![Modifier dropdown in the Details panel](media/enhanced-input/17.png "The Modifiers list on an Input Action mapping; the dropdown lists Negate, Dead Zone, Scalar, Smooth, Swizzle, and more.")

For a custom modifier, subclass `UInputModifier` and override `ModifyRaw_Implementation(const UEnhancedPlayerInput*, FInputActionValue CurrentValue, float DeltaTime)` — or make a Blueprint child of **Input Modifier** and override **Modify Raw**.

## Input Triggers

Triggers decide whether input activates the action. Each reports `None`, `Ongoing`, or `Triggered`, and each has a type: **Explicit** (action triggers if any explicit trigger fires), **Implicit** (all implicit triggers must be satisfied), or **Blocker** (overrides everything and forces failure). With no explicit or implicit triggers, the action fires whenever the value is non-zero.

| Trigger | Fires when | Notable settings |
| --- | --- | --- |
| **Down** | Every frame the key is held | `ActuationThreshold` (0.5) |
| **Pressed** | Once on the frame the key is first actuated | `ActuationThreshold` |
| **Released** | Once on the frame the key is released | `ActuationThreshold` |
| **Hold** | Actuation has lasted `HoldTimeThreshold` seconds | `HoldTimeThreshold` (1.0), `bIsOneShot` |
| **Hold and Release** | Released after being held at least `HoldTimeThreshold` | `HoldTimeThreshold` (0.5) |
| **Tap** | Actuated then released within `TapReleaseTimeThreshold` | `TapReleaseTimeThreshold` (0.2) |
| **Pulse** | Fires repeatedly every `Interval` seconds while held | `Interval` (1.0), trigger limit |
| **Chorded Action** | Another Input Action is also active | `ChordAction` reference |

`Repeated Tap` handles double-tap inputs; `UInputTriggerCombo` was deprecated in 5.8. For custom timing, subclass `UInputTriggerTimedBase` and override `UpdateState_Implementation`.

## Priority, consumption, and the input stack

- **Mapping context priority:** when active contexts map the same key, the highest-priority context wins for that key. Give UI or vehicle contexts a higher priority than gameplay and remove them when leaving the mode.
- **Consume Input** (`bConsumeInput`, default on): a triggered action stops lower-priority bindings on the same key from firing. Turn it off when two systems should both react.
- **Component priority stack:** Actors with **Accepts Input** enabled are tested first (most recently enabled first), then Controllers, then Level Script actors, then Pawns. Once an `InputComponent` consumes input, it is not offered further down.
- **World actors:** to let a door or chest receive input, enable input on it with the Player Controller (**Enable Input** in Blueprint, `EnableInput(PlayerController)` in C++) and disable it when the player leaves.

## Runtime remapping and player-mappable keys

Mark an Input Action as player-mappable and give it **Player Mappable Key Settings** (mapping name, display name, supported key classes). Rebinding lives on `UEnhancedInputUserSettings` (a `USaveGame` subclass) from the subsystem's `GetUserSettings()`:

```cpp
if (UEnhancedInputLocalPlayerSubsystem* Subsystem =
        ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
{
    if (UEnhancedInputUserSettings* Settings = Subsystem->GetUserSettings())
    {
        FMapPlayerKeyArgs Args;
        Args.MappingName = TEXT("Jump");
        Args.Slot = EPlayerMappableKeySlot::First;
        Args.NewKey = EKeys::SpaceBar;

        FGameplayTagContainer FailureReason;
        Settings->MapPlayerKey(Args, FailureReason);
        Settings->SaveSettings(); // ApplySettings() to re-apply immediately
    }
}
```

Also on `UEnhancedInputUserSettings`: `UnMapPlayerKey`, `ResetAllPlayerKeysInRow`, `SetKeyProfile`, `RegisterInputMappingContexts`, and `ApplySettings`. `UPlayerMappableInputConfig` still exists but is marked deprecated since 5.3 in favor of `UEnhancedInputUserSettings`; use user settings for new projects.

**Platform settings** redirect one Mapping Context to another per platform: create a child of `UEnhancedInputPlatformData` with a **Mapping Context Redirects** map and add it under **Project Settings > Enhanced Input > Platform Settings > Input Data**.

## Debugging and injecting input

- `showdebug enhancedinput` shows active mapping contexts, every mapped action, and live values.
- `showdebug devices` lists connected input devices and IDs.
- Console injection: `Input.+key Gamepad_Left2D X=0.7 Y=0.5` starts simulated input; `Input.-key Gamepad_Left2D` releases it.
- From C++ or Blueprint, call `UEnhancedPlayerInput::InjectInputForAction(Action, FInputActionValue(1.0f))` (**Inject Input for Action** / **Inject Input Vector for Action** in Blueprint).

![showdebug enhancedinput output](media/enhanced-input/15.png "showdebug enhancedinput lists active contexts, actions, keys, and current values.")

![Blueprint injection node](media/enhanced-input/08.png "Injecting an action value with the Enhanced Input subsystem's inject node.")

## What is new in 5.9

The 5.9 release notes add **Common UI and Input Routing (Beta)**: activatable widgets now change which Enhanced Input modes are active as they appear and disappear, so routing follows UI state instead of being managed in parallel. Also new: **Menu Mode Input** (the Player Controller can receive input in menu mode), **Editor Keybind Pass-Through**, **Input Type Locks**, and an optional **dedicated gamepad input thread** (off by default).

## Pitfalls and checklist

- **Context was never added.** No `AddMappingContext` call (or `Controller` was null during the lookup) leaves every action silent. Verify with `showdebug enhancedinput`.
- **Cast to `UEnhancedInputComponent` fails.** Check Project Settings > Input > Default Classes still use the legacy classes; for Enhanced Input they must be `EnhancedPlayerInput` and `EnhancedInputComponent`.
- **Binding twice.** `SetupPlayerInputComponent` runs when input is recreated; do not also bind in `BeginPlay`.
- **Wrong trigger event.** A `Hold` action bound to `Started` fires immediately. Match the event to the trigger.
- **Priority collisions.** The higher-priority context wins; give modal contexts a higher priority and remove them when closing.
- **Consume Input surprises.** A UI binding with Consume Input on swallows the gameplay binding.
- **Split screen.** `ULocalPlayer::GetSubsystem` is per local player; add the context to each controller.
- **Paused game.** Set `bTriggerWhenPaused` on menu actions or route UI through Common UI.

## Related input class references

- [`FInputActionValue`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionValue/) — The value delivered by an Enhanced Input action: a button state, a single axis, or a 2D or 3D vector.
- [`FInputActionInstance`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FInputActionInstance/) — Runtime state of one Enhanced Input action, including its current trigger event, combined value, and how long it has been active.
- [`UInputComponent`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputComponent/) — Component that connects player input to an actor's functions.
- [`UEnhancedPlayerInput`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedPlayerInput/) — Per-player object that evaluates Enhanced Input mappings and stores the runtime state of each action.
- [`UPlayerMappableKeySettings`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPlayerMappableKeySettings/) — Metadata that identifies a control the player is allowed to remap, including the name and category shown in a controls menu.
- [`UEnhancedInputLibrary`](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLibrary/) — Static helper functions for converting input values, inspecting remappable mappings, rebuilding controls, and flushing player input.

## Where to go next

- [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) for where PlayerController and Pawn fit and how possession works.
- [Multiplayer & Networking](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/networking/) for sending input-driven actions to the server.
- [Gameplay Ability System (GAS)](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ability-system/) for routing inputs into abilities via `AbilityLocalInputPressed`.
