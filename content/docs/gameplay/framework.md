---
title: "Gameplay Framework"
description: "How Unreal Engine 5.9's Gameplay Framework classes fit together: GameMode, GameState, PlayerController, Pawn, PlayerState, HUD, and GameInstance, plus spawn order and overrides."
section: gameplay
order: 1
level: Intermediate
tags: [gameplay-framework, gamemode, gameinstance, player-controller, architecture]
updated: "2027-01-02"
official:
  - title: "Gameplay Framework in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine?application_version=5.9"
  - title: "Unreal Engine Actor Lifecycle"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-actor-lifecycle?application_version=5.9"
---

Unreal's **Gameplay Framework** is the small set of classes that every project inherits from whether it uses them consciously or not. They separate the rules of a match (GameMode), the shared state of a match (GameState), the control of a player or AI (Controller), the physical body in the world (Pawn/Character), and the per-player record (PlayerState). Once you know which class owns which data and how long each lives, most "where does this code go?" questions answer themselves.

The framework is also designed for client-server multiplayer from the start: GameMode exists only on the server, while GameState, PlayerState, Pawns, and PlayerControllers replicate to clients. Single-player projects get the same classes, just without a second machine.

This page maps the cast, walks through what happens when a level starts, shows how to swap classes in C++ and Blueprint, and lists the mistakes that trip up new projects.

## The cast at a glance

| Class | Owns | Exists on server? | Exists on client? | Lifetime |
| --- | --- | --- | --- | --- |
| `UGameInstance` | Process-wide services, save/session managers, subsystems | Yes (its own) | Yes (its own, not replicated) | Engine start to shutdown; survives map travel |
| `AGameModeBase` / `AGameMode` | Match rules, class choices, player login, pawn spawning | Yes | **No** | Per world; recreated on map travel |
| `AGameStateBase` / `AGameState` | Match-wide replicated state: scores, objectives, `PlayerArray` | Yes | Yes (replicated) | Per world |
| `APlayerController` | Input, camera, UI, owns one `PlayerState` and usually one Pawn | Yes | Yes, owning client only | Per player connection |
| `APlayerState` | Per-player replicated data: name, score, team, stats | Yes | Yes (to all) | Per player, per world |
| `APawn` | Physical avatar that a Controller possesses | Yes | Yes (if replicated) | Spawned and destroyed during play |
| `ACharacter` | Pawn with capsule, skeletal mesh, and `UCharacterMovementComponent` | Yes | Yes (if replicated) | Same as Pawn |
| [`AController`](../../../api/classes/AController/index.html) | Base for `APlayerController` and `AAIController` | Yes | PlayerController on owner only | Per controller |
| `AHUD` | Screen overlay drawing | No dedicated-server instance | Yes, one per local human player | Per PlayerController/viewport |

`AGameMode` extends `AGameModeBase` with match-state flow (`AGameState` match states, waiting for players, time limits). For most projects `AGameModeBase` is sufficient unless you want that built-in match lifecycle.

```text
GameInstance (process lifetime, not an Actor, not replicated)
├── GameInstanceSubsystems (save service, online services, audio managers...)
└── World / Level (rebuilt on map travel)
    ├── GameMode (server only) ── chooses classes and rules
    │   ├── GameState (replicated to every client)
    │   ├── PlayerController (server + owning client)
    │   │   ├── PlayerState (replicated to every client)
    │   │   ├── Pawn / Character (replicated; possessed by the controller)
    │   │   └── HUD (local to each human player)
    │   ├── AIController (server only) ──possesses──> AI Pawn
    │   └── PlayerState (one per player, all clients)
    └── GameInstanceSubsystem: none — these hang off GameInstance, not World
```

```blueprint
{
  "id": "access",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 90,
  "title": "Reaching framework classes from any Blueprint: Get Game State, Get Player Controller and Get Game Instance feed Cast To nodes; Get Game Mode is cast inside Switch Has Authority because it only exists on the server",
  "caption": "Reaching the framework from any actor: Get Game State, Get Player Controller (Player Index 0 = first local player) and Get Game Instance work on every machine, each followed by a Cast To your class. Get Game Mode returns None on clients because the GameMode only exists on the server, so guard server logic (here a custom Award Points event) with Switch Has Authority.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"ggs","type":"pure","title":"Get Game State","subtitle":"Target is Gameplay Statics","col":0,"row":0,"dy":10,"outputs":["object:Return Value"]},
    {"id":"c1","type":"cast","title":"Cast To BP_MyGameState","col":1,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP My Game State"]},
    {"id":"gpc","type":"pure","title":"Get Player Controller","subtitle":"Target is Gameplay Statics","col":1,"row":0,"dy":10,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"c2","type":"cast","title":"Cast To BP_MyPlayerController","col":2,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP My Player Controller"]},
    {"id":"ggi","type":"pure","title":"Get Game Instance","subtitle":"Target is Gameplay Statics","col":2,"row":0,"dy":10,"outputs":["object:Return Value"]},
    {"id":"c3","type":"cast","title":"Cast To BP_MyGameInstance","col":3,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP My Game Instance"]},
    {"id":"swa","type":"flow","title":"Switch Has Authority","col":1,"row":1,"inputs":["exec"],"outputs":["exec:Authority","exec:Remote"]},
    {"id":"ggm","type":"pure","title":"Get Game Mode","subtitle":"Target is Gameplay Statics","col":1,"row":1,"dy":10,"outputs":["object:Return Value"]},
    {"id":"c4","type":"cast","title":"Cast To BP_MyGameMode","col":2,"row":1,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP My Game Mode"]},
    {"id":"ap","type":"event","title":"Award Points","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec"]}
  ],
  "links": ["bp -> c1","ggs.returnvalue -> c1.object","c1 -> c2","gpc.returnvalue -> c2.object","c2 -> c3","ggi.returnvalue -> c3.object","swa.authority -> c4","ggm.returnvalue -> c4.object","ap -> swa"],
  "comments": [
    {"title":"Valid on server and clients","nodes":["bp","ggs","c1","gpc","c2","ggi","c3"],"color":"#3d86c6"},
    {"title":"Server only · the GameMode never exists on clients","nodes":["swa","ggm","c4","ap"],"color":"#d19a2a"}
  ]
}
```

## How a level starts

The sequence below is what happens when a map loads in standalone or on a listen/dedicated server. Clients skip the GameMode steps and receive the resulting actors through replication.

:::steps
1. **World is created.** The engine resolves the GameMode class for the map and spawns it first. It is the first actor to exist.
2. **`InitGame` runs.** `AGameModeBase::InitGame(MapName, Options, ErrorMessage)` executes before any actor's `BeginPlay`. The GameMode constructor has already assigned the class overrides (`DefaultPawnClass`, `PlayerControllerClass`, and so on).
3. **GameState is created.** `InitGameState` spawns the `GameStateClass`; `PreInitializeComponents` / `PostInitializeComponents` follow.
4. **Players log in.** `PostLogin(NewPlayer)` creates the `PlayerController`, creates its `PlayerState`, and calls `HandleStartingNewPlayer`.
5. **Pawn spawns.** `RestartPlayer` calls `ChoosePlayerStart` / `FindPlayerStart` to pick a `APlayerStart`, spawns `DefaultPawnClass` via `SpawnDefaultPawnAtTransform`, then the controller **possesses** the pawn.
6. **`BeginPlay` runs** on actors. On clients, framework actors run `BeginPlay` when their replicated copies arrive; possession is confirmed through the owning client's restart path.
7. **`StartPlay` runs** on the GameMode and the match begins.
:::

Because `InitGame` happens before `BeginPlay`, don't depend on actors having started play there. Use `InitGame` for parsing options and seeding rules; use `BeginPlay` or `PostLogin` for anything that touches spawned actors.

## Choosing classes: overrides and precedence

Every GameMode class has overridable class properties, declared in C++ on `AGameModeBase` and exposed in Blueprint under **Class Defaults**:

| Property | Default result |
| --- | --- |
| `DefaultPawnClass` | The Pawn/Character spawned for each player when no `PlayerStart` override applies |
| `PlayerControllerClass` | The controller that receives human input |
| `PlayerStateClass` | Per-player replicated record |
| `GameStateClass` | Shared match record |
| `HUDClass` | Local HUD class each PlayerController spawns |
| `SpectatorClass` | Pawn used while spectating |
| `GameSessionClass` | Session/login bookkeeping |

Override precedence, lowest to highest:

1. **C++ class defaults** set in a GameMode constructor.
2. **Project Settings > Maps & Modes**: *Default GameMode* (for the whole project) and *Game Instance Class*. Stored in `DefaultEngine.ini` under `[/Script/EngineSettings.GameMapsSettings]` as `GlobalDefaultGameMode` and `GameInstanceClass`.
3. **World Settings > GameMode Override** for a specific level. This wins over the project default for that map.
4. **Blueprint Class Defaults** on the GameMode Blueprint assigned by one of the above.

If `DefaultPawnClass` is left as `None`, the controller spawns without a pawn and you will see "no pawn" input/camera behaviour until you set one.

## C++ and Blueprint versions

### The C++ way

**`MyGameMode.h`**

```cpp
// MyGameMode.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameMode.h"
#include "MyGameMode.generated.h"

UCLASS()
class MYGAME_API AMyGameMode : public AGameMode
{
    GENERATED_BODY()

public:
    AMyGameMode();

    virtual void InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage) override;
};
```

**`MyGameMode.cpp`**

```cpp
// MyGameMode.cpp
#include "MyGameMode.h"
#include "MyCharacter.h"
#include "MyPlayerController.h"
#include "MyGameState.h"
#include "MyPlayerState.h"
#include "MyHUD.h"

AMyGameMode::AMyGameMode()
{
    DefaultPawnClass      = AMyCharacter::StaticClass();
    PlayerControllerClass = AMyPlayerController::StaticClass();
    GameStateClass        = AMyGameState::StaticClass();
    PlayerStateClass      = AMyPlayerState::StaticClass();
    HUDClass              = AMyHUD::StaticClass();
}

void AMyGameMode::InitGame(const FString& MapName, const FString& Options, FString& ErrorMessage)
{
    Super::InitGame(MapName, Options, ErrorMessage);
    UE_LOG(LogTemp, Log, TEXT("Starting match on %s"), *MapName);
}
```

### The Blueprint way

1. In the Content Browser, right-click your C++ GameMode (or `GameMode Base`) and choose **Create Blueprint Class based on...**. Name it `BP_MyGameMode`.
2. Open it and select **Class Defaults** in the toolbar.
3. Under **Classes**, set *Default Pawn Class*, *Player Controller Class*, *Game State Class*, *Player State Class*, and *HUD Class* to your Blueprint or C++ classes.
4. Assign it in **Edit > Project Settings > Maps & Modes > Default GameMode**, or per level in **Window > World Settings > GameMode Override**.
5. Override the **BeginPlay**, **PostLogin**, or **OnPostLogin** events in the Blueprint's Event Graph for match setup.

### Persistent state with GameInstance and subsystems

Anything that must survive a map load belongs on `UGameInstance` or, preferably, a **GameInstance Subsystem**. Subsystems are created and destroyed by the GameInstance automatically, need no Blueprint wiring, and are reachable from anywhere:

```cpp
// SaveServiceSubsystem.h
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "SaveServiceSubsystem.generated.h"

UCLASS()
class MYGAME_API USaveServiceSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;

    void SaveCheckpoint();
};
```

```cpp
// Usage from any actor
if (UGameInstance* GI = GetGameInstance())
{
    if (USaveServiceSubsystem* SaveService = GI->GetSubsystem<USaveServiceSubsystem>())
    {
        SaveService->SaveCheckpoint();
    }
}
```

When one subsystem depends on another in the same collection, call `Collection.InitializeDependency<T>()` on the [`FSubsystemCollectionBase`](../../../api/classes/FSubsystemCollectionBase/index.html) passed to `Initialize`.

Use a **`UWorldSubsystem`** instead when the service should reset with each level (e.g., per-map nav helpers or encounter trackers). `UWorld::GetSubsystem<T>()` resolves world subsystems; `GetGameInstance()->GetSubsystem<T>()` resolves game-instance ones. Online services, audio managers, and save systems are typical GameInstance subsystem candidates; the official docs also cite the Online Subsystem as the canonical example.

## Common mistakes

- **Storing progress on GameMode, GameState, or PlayerController.** These are destroyed on map travel. Put cross-level state on `UGameInstance`, a GameInstance subsystem, or a `USaveGame` object (see [Saving & Loading](doc:gameplay/save-load)).
- **Expecting GameMode on a client.** `GetWorld()->GetAuthGameMode()` returns `nullptr` on clients. Replicate the data you need through `GameState` or `PlayerState`.
- **Placing a GameMode actor in the level.** GameMode is spawned by the engine. Place a `PlayerStart` for spawn points; set the GameMode class via World Settings or Project Settings.
- **Doing work in the GameMode constructor.** The world and other actors may not exist yet. Store defaults in the constructor; do setup in `InitGame`, `PostLogin`, or `BeginPlay`.
- **Forgetting `Super::` calls.** Skipping `Super::InitGame` or `Super::BeginPlay` breaks engine initialization and replication of inherited state.
- **Blueprints that cast to an unassigned GameMode.** If no GameMode is assigned in Project Settings or World Settings, the project falls back to the engine default (`AGameModeBase`), so your casts and events never fire.
- **Confusing Pawn and Controller ownership.** The Controller possesses the Pawn and outlives individual Pawn spawns; on respawn a new Pawn is possessed by the same controller.

## Where to go next

- [Enhanced Input](doc:gameplay/enhanced-input) for wiring player input to the Pawn and PlayerController.
- [Multiplayer & Networking](doc:gameplay/networking) for which of these classes replicate and how authority works.
- [C++ Architecture & Lifecycle](doc:cpp/architecture-and-lifecycle) for `AActor`/`UActorComponent` lifetime details.
- [Blueprint Language Fundamentals](doc:blueprints/language-fundamentals) if you are working primarily in Blueprint graphs.
