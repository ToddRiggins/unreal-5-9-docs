# UActorChannel — Unreal Engine 5.9 Class Reference

> Per-actor replication pipe inside a UNetConnection that serializes replicated properties, subobjects, and RPCs for one actor.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/ActorChannel.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UActorChannel/

## Overview

Whenever a replicated actor becomes relevant to a client, the server opens a UActorChannel on that client's UNetConnection. The channel tracks delta-compressed property state, replicates registered subobjects (via ReplicateSubobject or the Iris/Registered SubObject List), and delivers Server/Client/Multicast RPCs until the actor goes dormant or out of relevance.

**When to use:** Use UActorChannel when debugging per-actor bandwidth, replicating custom UObject subobjects in legacy ReplicateSubobjects(), or inspecting dormancy and channel lifecycle.

## Key Properties

- `Actor` (`TObjectPtr<AActor>`): The replicated actor instance currently bound to this channel.
- `ActorClass` (`TObjectPtr<UClass>`): The UClass of the actor being replicated.
- `bPendingDormancy` (`uint32`): True when the channel is waiting for final property acks before entering full dormancy.

## Key Lifecycle Events

- `SetChannelActor()`: Binds a replicated AActor to this channel when it first becomes relevant.
- `ReplicateActor()`: Serializes changed properties and subobjects into outgoing net bunches.

## Core Functions

### ReplicateSubobject

```cpp
bool ReplicateSubobject(UObject* Obj, FOutBunch& Bunch, const FReplicationFlags& RepFlags)
```

Serializes a custom UObject subobject owned by the channel's actor into the outgoing replication bunch.

- `Obj`: The subobject instance to replicate (must be valid and supported for networking).
- `Bunch`: Outgoing network bunch buffer.
- `RepFlags`: Replication flags (initial, owner, net-initial, etc.).

**Blueprint node:** C++ only

**Gotcha:** In UE 5.9, prefer the Registered SubObject List (bReplicateUsingRegisteredSubObjectList = true + AddReplicatedSubObject()) over overriding ReplicateSubobjects() — it is faster and required for Iris.

```cpp
// Modern UE 5.9 pattern (replaces manual UActorChannel::ReplicateSubobject):
bReplicateUsingRegisteredSubObjectList = true;
AddReplicatedSubObject(InventoryObject);
```

### GetActor

```cpp
AActor* GetActor() const
```

Returns the AActor currently being replicated by this channel.

**Blueprint node:** C++ only

**Gotcha:** Can return nullptr during initial channel setup before the spawn bunch is processed on the client.

```cpp
if (AActor* RepActor = Channel->GetActor())
{
    UE_LOG(LogNet, Verbose, TEXT("Active channel for %s"), *RepActor->GetName());
}
```

### IsNetReady

```cpp
bool IsNetReady(bool bSaturate)
```

Checks whether the owning UNetConnection has enough available bandwidth to send another bunch on this channel.

- `bSaturate`: If true, tests against full saturation rather than normal budget.

**Blueprint node:** C++ only

**Gotcha:** Frequent false returns indicate bandwidth saturation — raise MaxClientRate/NetServerMaxTickRate or reduce replicated property frequency.

```cpp
if (UActorChannel* Chan = Conn->FindActorChannelRef(MyActor))
{
    if (!Chan->IsNetReady(false))
    {
        UE_LOG(LogNet, Warning, TEXT("Connection saturated while replicating %s"), *MyActor->GetName());
    }
}
```

### Close

```cpp
virtual int64 Close(EChannelCloseReason Reason)
```

Closes the actor channel with a specific reason (Destroyed, Dormancy, Relevancy, etc.).

- `Reason`: Why the channel is closing (e.g. EChannelCloseReason::Dormancy).

**Blueprint node:** C++ only

**Gotcha:** Let Unreal manage actor channel lifetime automatically via SetNetDormancy() or Destroy() rather than closing channels manually.

```cpp
// Proper gameplay way to close the channel via dormancy:
LootChest->SetNetDormancy(DORM_DormantAll);
LootChest->FlushNetDormancy();
```
