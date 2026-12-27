---
title: "Multiplayer & Networking"
description: "Unreal Engine 5.9 networking for gameplay programmers: server authority, net modes and roles, property replication, RepNotify, RPCs, movement replication, and PIE testing."
section: gameplay
order: 5
level: Advanced
tags: [networking, replication, rpc, multiplayer, authority, cpp]
updated: "2026-12-17"
official:
  - title: "Multiplayer Programming Quick Start for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/multiplayer-programming-quick-start-for-unreal-engine?application_version=5.9"
  - title: "Detailed Actor Replication Flow in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/detailed-actor-replication-flow-in-unreal-engine?application_version=5.9"
  - title: "Understanding Networked Movement in the Character Movement Component for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine?application_version=5.9"
---

Unreal Engine multiplayer is **client-server** and **server-authoritative**: one machine runs the authoritative world (the server), and every other machine (a client) runs a partial copy of it, receiving the state it is allowed to know about. Clients send *requests* — moves, button presses, RPCs — and the server decides what actually happens and replicates the result back.

If you remember one rule, remember this: **gameplay state is changed on the server and replicated to clients.** Everything else — roles, RPC specifiers, relevancy, dormancy — is bookkeeping around that rule. The framework classes covered in [Gameplay Framework](doc:gameplay/framework) (GameMode, PlayerController, PlayerState, GameState, Pawn) were designed with this split in mind.

## Net modes and authority

`UWorld::GetNetMode()` returns one of four `ENetMode` values (header `Engine/EngineBaseTypes.h`):

| Net mode | What it means | Has local player? |
| --- | --- | --- |
| `NM_Standalone` | No networking; single machine. Still has full server functionality. | Yes |
| `NM_ListenServer` | Server that is also a player — one client is the host. | Yes (host) |
| `NM_DedicatedServer` | Server with no local player or rendering. | No |
| `NM_Client` | Connected to a remote server. | Yes |

Every mode below `NM_Client` is a server, so `GetNetMode() < NM_Client` is a common "am I the server?" check, alongside `AActor::HasAuthority()`.

Each replicated actor has a **local role** and a **remote role** (`GetLocalRole()`, `GetRemoteRole()`), returning `ENetRole`:

- `ROLE_Authority` — this machine controls the actor (the server for any replicated actor, or standalone).
- `ROLE_AutonomousProxy` — the owning client's copy of a Pawn/PlayerController it controls. It predicts locally.
- `ROLE_SimulatedProxy` — a copy on any other client; it follows replicated state.
- `ROLE_None` — not replicated or not relevant.

`APawn::IsLocallyControlled()` is the convenience check for "is this pawn mine?" on the owning client. **Ownership** (`AActor::SetOwner`) decides which client is the *owning connection*: a PlayerController owns its PlayerState and Pawn, and Server/Client RPCs are routed based on that connection.

## Enabling replication

In C++, actors do **not** replicate by default. Set `bReplicates = true` in the constructor (or call `SetReplicates(true)`), and call `SetReplicateMovement(true)` if the actor moves via `SetActorLocation`/`SetActorTransform` rather than a movement component.

```cpp
AMyProjectile::AMyProjectile()
{
    PrimaryActorTick.bCanEverTick = true;
    bReplicates = true;
    SetReplicateMovement(true);
}
```

Properties replicate when they are marked `UPROPERTY(Replicated)` or `UPROPERTY(ReplicatedUsing = OnRep_Foo)` **and** listed in `GetLifetimeReplicatedProps`:

```cpp
void AMyCharacter::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps); // must call Super!

    DOREPLIFETIME(AMyCharacter, CurrentHealth);
    DOREPLIFETIME_CONDITION(AMyCharacter, TeamId, COND_OwnerOnly);
}
```

Common conditions for `DOREPLIFETIME_CONDITION` include `COND_OwnerOnly` (only the owning connection), `COND_SkipOwner`, `COND_SimulatedOnly`, and `COND_InitialOnly`. The **RepNotify** function (`OnRep_Foo`) runs on clients when the replicated value changes, and on the server it is *not* automatically called for the initial change — call your update function explicitly on the server (that is why the official health example has the server call `OnHealthUpdate()` after changing health). RepNotifies are usually cheaper than an RPC because they ride on data that already replicates.

### Relevancy and dormancy

- **Relevancy:** the server only replicates an actor to a client when `IsNetRelevantFor` says so (proximity, visibility, ownership). Key knobs: `NetCullDistanceSquared` (use `SetNetCullDistanceSquared`/`GetNetCullDistanceSquared`; direct access was deprecated in 5.5), `NetUpdateFrequency` (`SetNetUpdateFrequency`), `bOnlyRelevantToOwner`, and `bAlwaysRelevant`.
- **Dormancy:** `SetNetDormancy(ENetDormancy)` stops replication of a static or idle actor. Values include `DORM_Never`, `DORM_Awake`, `DORM_DormantAll`, `DORM_DormantPartial`, and `DORM_Initial` (initially dormant). Call `FlushNetDormancy()` when the actor needs to send an update again.
- **Actor replication loop:** the server's `UNetDriver::ServerReplicateActors` gathers replicating actors, filters by dormancy, frequency, relevancy, and ownership, sorts by `GetNetPriority`, and replicates changed properties. The full flow is documented in the [Detailed Actor Replication Flow](https://dev.epicgames.com/documentation/en-us/unreal-engine/detailed-actor-replication-flow-in-unreal-engine?application_version=5.9) page.

## Remote Procedure Calls (RPCs)

RPCs are `UFUNCTION`s marked with a direction and a reliability, declared on a replicated actor:

| Specifier | Caller → target | Notes |
| --- | --- | --- |
| `Server` | Owning client → server | Must be called on the client that owns the actor; requires `_Implementation` in C++ |
| `Client` | Server → owning client | Runs only on the client that owns the actor |
| `NetMulticast` | Server → all clients (and server) | Cosmetic/broadcast events; not called from clients expecting server execution |
| `Reliable` | Guaranteed delivery, ordered | Queued; too many can overflow the reliable buffer and disconnect the player |
| `Unreliable` | Best effort | Use for high-frequency, tolerant-to-loss data |

```cpp
// Header
UFUNCTION(Server, Reliable)
void ServerFire(const FVector& AimDirection);

UFUNCTION(NetMulticast, Unreliable)
void MulticastPlayMuzzleFlash();

// Source
void AMyCharacter::ServerFire_Implementation(const FVector& AimDirection)
{
    // Authority only: spawn projectile, apply damage, etc.
}

void AMyCharacter::MulticastPlayMuzzleFlash_Implementation()
{
    // Runs on every client: particles, sound, animation.
}
```

Rules that prevent most RPC bugs:

- **`Server` RPCs only work when the caller owns the actor.** If a client calls a Server RPC on an actor it does not own, the call is dropped. Ownership normally flows `PlayerController -> Pawn`; set it with `SetOwner` for spawned objects.
- **`Client`/`NetMulticast` RPCs are sent by the server.** A client calling them has no effect on other machines.
- **Every `Server`/`Client`/`NetMulticast` function needs a `_Implementation` body.** Validation (`WithValidation` + `_Validate`) is optional; if used, `_Validate` returns `bool` and runs before `_Implementation`.
- **Never send Reliable at tick rate.** Rate-limit player actions (for example, a fire-rate timer) so a spammed input cannot overflow the reliable queue. Unreliable is correct for cosmetic effects and frequent state that will be resent anyway.
- **Server RPCs are requests, not commands.** Validate everything server-side: range, cooldown, line of sight, ownership.

:::tabs
:::tab C++
```cpp
// Character fires on the server; the multicast shows the shot everywhere.
void AMyCharacter::StartFire()
{
    if (!bIsFiring)
    {
        bIsFiring = true;
        GetWorldTimerManager().SetTimer(FireTimer, this, &AMyCharacter::StopFire, FireRate, false);
        ServerFire(GetControlRotation().Vector());
    }
}

void AMyCharacter::ServerFire_Implementation(const FVector& AimDirection)
{
    if (!HasAuthority())
    {
        return;
    }
    // Spawn projectile, apply damage — gameplay result is decided here.
    MulticastPlayMuzzleFlash();
}
```
:::
:::tab Blueprint
1. On your replicated Actor/Character Blueprint, enable **Replicates** (and **Replicate Movement** if it moves without a movement component) in **Class Defaults**.
2. Select a variable, open the **Details** panel, and set **Replicated** or **RepNotify** (choosing **Replicated Using** creates `OnRep_<Variable>`).
3. Create a **Custom Event**; in its Details panel set **Replicates** to `Server`, `Client`, or `Multicast` and choose **Reliable** or **Unreliable**. The event name gets an `_Implementation` body automatically; call the event from the other machine and Unreal routes it.
4. Use **Switch Has Authority** to branch server-only logic from client logic.
5. Remember: Blueprint `Server` events require the calling client to own the actor. Spawn the projectile on the server, not on the client.
:::
:::

```blueprint
{
  "id": "rpc-flow",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 80,
  "title": "RPC flow in BP_FirstPersonCharacter: IA_Fire on the owning client calls the Run on Server event Server Fire; the server spawns BP_Projectile and calls the Multicast event, which plays the fire sound on every machine",
  "caption": "Client → server → everyone: the owning client's input calls Server Fire (Custom Event, Replicates = Run on Server, Reliable). On the server it spawns the replicated BP_Projectile (Spawn Transform split into Location / Rotation) and calls Multicast Play Muzzle Flash (Multicast, Unreliable), which runs on the server and every client for cosmetics only.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Fire","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Ongoing","exec:Canceled","exec:Completed"]},
    {"id":"afv","type":"pure","title":"Get Actor Forward Vector","subtitle":"Target is Actor","col":1,"row":0,"dy":90,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"call","type":"function","title":"Server Fire","col":2,"row":0,"inputs":["exec","object:Target=self","vector:Aim Direction"],"outputs":["exec"]},
    {"id":"srv","type":"event","title":"Server Fire","subtitle":"Replicated To Server (if owning client)","col":0,"row":1,"outputs":["exec","vector:Aim Direction"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":1,"row":1,"dy":70,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"rfx","type":"pure","title":"Rotation From X Vector","col":1,"row":1,"dy":10,"inputs":["vector:In Vec"],"outputs":["rotator:Return Value"]},
    {"id":"spawn","type":"function","title":"SpawnActor BP Projectile","col":2,"row":1,"inputs":["exec","class:Class=BP_Projectile","vector:Spawn Transform Location","rotator:Spawn Transform Rotation","vector:Spawn Transform Scale=X 1.0 Y 1.0 Z 1.0","enum:Collision Handling Override=Default"],"outputs":["exec","actor:Return Value"]},
    {"id":"mcc","type":"function","title":"Multicast Play Muzzle Flash","col":3,"row":1,"inputs":["exec","object:Target=self"],"outputs":["exec"]},
    {"id":"mce","type":"event","title":"Multicast Play Muzzle Flash","subtitle":"Replicated To All (if server)","col":0,"row":2,"outputs":["exec"]},
    {"id":"loc2","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":0,"row":2,"dy":10,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"snd","type":"function","title":"Play Sound at Location","subtitle":"Target is Gameplay Statics","col":1,"row":2,"inputs":["exec","object:Sound=SFX_RifleFire","vector:Location","rotator:Rotation","float:Volume Multiplier=1.0","float:Pitch Multiplier=1.0"],"outputs":["exec"]}
  ],
  "links": ["ia.started -> call","afv.returnvalue -> call.aimdirection","srv -> spawn","srv.aimdirection -> rfx.invec","loc.returnvalue -> spawn.spawntransformlocation","rfx.returnvalue -> spawn.spawntransformrotation","spawn -> mcc","mce -> snd","loc2.returnvalue -> snd.location"],
  "comments": [
    {"title":"Owning client · request","nodes":["ia","afv","call"],"color":"#3d86c6"},
    {"title":"Server · authority does the real work","nodes":["srv","loc","rfx","spawn","mcc"],"color":"#d19a2a"},
    {"title":"Server + every client · cosmetics only","nodes":["mce","loc2","snd"],"color":"#3fa35f"}
  ]
}
```

## Movement replication

- **`UCharacterMovementComponent` (CMC)** is the default for Characters and already replicates when the Character has `bReplicates = true` (templates enable this). The owning client predicts movement and sends `ServerMove` RPCs; the server reproduces the move, then either ACKs it (`ClientAckGoodMove`) or sends a correction (`ClientAdjustPosition`). Other clients see a simulated proxy driven by `ReplicatedMovement` (`FRepMovement`) with network smoothing. See [Understanding Networked Movement in the Character Movement Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine?application_version=5.9) for the full loop.
- **Teleporting** must be done on the server; for `SetActorLocation`-style teleports use the teleport flag/`TeleportTo` so the correction system treats it as a snap rather than an error.
- **Code-driven movement** that must replicate (dashes, launches, grapples) should use the CMC's root motion sources (`FRootMotionSource`, `ApplyRootMotionSource`) applied on the owning client; raw `SetActorLocation` each tick on a client fights the CMC's corrections.
- **Simple moving actors** (platforms, doors) use `SetReplicateMovement(true)` with a movement component, or replicate the transform explicitly.

## Testing multiplayer in the editor

Use **Play In Editor** multiplayer options (Editor Preferences > Level Editor > Play, or the Play dropdown's Multiplayer Options):

- Set **Play Net Mode** to **Play As Listen Server** or **Play As Client**.
- Set **Play Number of Clients** to 2 or more. With **Play As Client**, PIE opens a dedicated-server window plus one window per client; with **Play As Listen Server**, the main window is the host and the others are clients.

![PIE multiplayer Play settings](media/multiplayer-08.png "Play settings: Play As Listen Server with multiple clients for local multiplayer testing.")

![Two-player multiplayer test result](media/multiplayer-09.png "Two PIE clients connected to one session, both seeing replicated characters and projectiles.")

Add `UE_LOG(LogTemp, Log, TEXT("..."))` on both server and client paths (check the log window for each PIE instance), and use console commands such as `stat net` to see traffic. Test on a dedicated-server configuration before shipping: a listen server hides bugs where code assumes a local player or a viewport exists.

## Common mistakes

- **Changing replicated variables on clients.** Clients can read replicated state but their writes never reach the server and are overwritten on the next update. Mutate gameplay state only on the server (`HasAuthority()` / `ROLE_Authority`).
- **Forgetting `SetReplicates(true)` in C++ constructors.** Blueprint actors default differently from C++; set it explicitly.
- **Not calling `Super::GetLifetimeReplicatedProps`.** Parent-class replicated properties, including those from `ACharacter`, stop replicating.
- **Expecting `OnRep` on the server.** Call your update function directly on the server after changing the value.
- **Reliable RPC spam.** Tick-based or input-spammed Reliable RPCs grow the reliable queue until the connection drops. Rate-limit, or use Unreliable/RepNotify.
- **Server RPC on an unowned actor.** It fails silently on the client. Set ownership (`SetOwner`) or route input through the PlayerController/Pawn.
- **Doing gameplay in cosmetic callbacks on every machine.** Binding `OnComponentHit` or overlap on clients as well as the server causes double damage, double spawns, and desync. Guard server-only gameplay (or bind only when `HasAuthority()`), and replicate the result.
- **Replicating everything to everyone.** Use relevancy (`NetCullDistanceSquared`), ownership conditions, dormancy, and `NetUpdateFrequency` for actors that rarely change.
- **Ignoring late joiners and respawns.** Initial replication and relevancy decide what a joining client knows; make sure state is derived from replicated data, not from events that already happened before the client connected.

## Where to go next

- [Detailed Actor Replication Flow](https://dev.epicgames.com/documentation/en-us/unreal-engine/detailed-actor-replication-flow-in-unreal-engine?application_version=5.9) for the exact server-side ordering and prioritization.
- [Understanding Networked Movement in the Character Movement Component](https://dev.epicgames.com/documentation/en-us/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine?application_version=5.9) for prediction, corrections, and root motion.
- [Epic Online Services (EOS) & Online Services](doc:gameplay/epic-online-services) for signing players in and connecting them with EOS lobbies, sessions, and P2P listen servers.
- [Gameplay Ability System (GAS)](doc:gameplay/ability-system) for ability prediction on top of this replication layer.
- [Gameplay Framework](doc:gameplay/framework) for which framework classes exist on server versus client.
- [Saving & Loading](doc:gameplay/save-load) for why client-side saves cannot be trusted with multiplayer state.
