# UReplicationGraph — Unreal Engine 5.9 Class Reference

> High-scale spatial replication manager that replaces the default actor-list loop for large multiplayer worlds (50–200+ players).

- **Module:** `ReplicationGraph` (`PublicDependencyModuleNames.Add("ReplicationGraph");`)
- **Include:** `#include "ReplicationGraph.h"`
- **Category:** Networking & Online
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UReplicationGraph/

## Overview

UReplicationGraph is Unreal Engine's high-performance replication driver. Instead of checking every replicated actor against every client every tick, it organizes actors into Replication Graph Nodes (spatial grids, always-relevant lists, team/dormancy buckets) so the server only evaluates nearby or relevant actors per connection. Ideal for battle royales, survival sandboxes, and large co-op worlds. Add "ReplicationGraph" to Build.cs.

**When to use:** Use UReplicationGraph when your multiplayer game exceeds ~16–32 players or has thousands of replicated actors and server CPU time in UNetDriver::ServerReplicateActors becomes a bottleneck.

## Key Properties

- `GlobalGraphNodes` (`TArray<TObjectPtr<UReplicationGraphNode>>`): Top-level graph nodes evaluated globally across all connections (such as spatial grids and always-relevant nodes).
- `Connections` (`TArray<TObjectPtr<UNetReplicationGraphConnection>>`): Per-client replication graph connection wrappers tracking viewer positions and per-connection nodes.
- `GlobalActorReplicationInfoMap` (`FGlobalActorReplicationInfoMap`): Stores per-actor replication settings (cull distance, update frequency, dependent actors) used by graph nodes.

## Key Lifecycle Events

- `InitGlobalActorClassSettings()`: Configure per-class replication frequency, cull distance, and spatialization rules at startup.
- `InitGlobalGraphNodes()`: Create and register your spatial grid and always-relevant nodes.
- `RouteAddNetworkActorToNodes()`: Decide which graph node(s) receive each newly spawned replicated actor.

## Core Functions

### InitGlobalGraphNodes

```cpp
virtual void InitGlobalGraphNodes()
```

Creates and registers global replication nodes such as the 2D spatial grid and always-relevant node.

**Blueprint node:** C++ only

**Gotcha:** Always call AddGlobalGraphNode() for every node you create here, otherwise the graph will never gather actors from it during ServerReplicateActors.

```cpp
void UMyReplicationGraph::InitGlobalGraphNodes()
{
    GridNode = CreateNewNode<UReplicationGraphNode_GridSpatialization2D>();
    GridNode->CellSize = 10000.f;
    GridNode->SpatialBias = FVector2D(-150000.f, -150000.f);
    AddGlobalGraphNode(GridNode);

    AlwaysRelevantNode = CreateNewNode<UReplicationGraphNode_ActorList>();
    AddGlobalGraphNode(AlwaysRelevantNode);
}
```

### RouteAddNetworkActorToNodes

```cpp
virtual void RouteAddNetworkActorToNodes(const FNewReplicatedActorInfo& ActorInfo, FGlobalActorReplicationInfo& GlobalInfo)
```

Routes a newly replicated actor into the appropriate spatial, always-relevant, or connection-specific node.

- `ActorInfo`: Wrapper containing the actor pointer, class, and streaming level name.
- `GlobalInfo`: Mutable replication info for this actor instance.

**Blueprint node:** C++ only

**Gotcha:** Match every routing branch here in RouteRemoveNetworkActorToNodes() so destroyed actors are cleanly removed from the exact same node.

```cpp
void UMyReplicationGraph::RouteAddNetworkActorToNodes(
    const FNewReplicatedActorInfo& ActorInfo, FGlobalActorReplicationInfo& GlobalInfo)
{
    if (ActorInfo.Actor->bAlwaysRelevant)
    {
        AlwaysRelevantNode->NotifyAddNetworkActor(ActorInfo);
    }
    else
    {
        GridNode->AddActor_Dynamic(ActorInfo, GlobalInfo);
    }
}
```

### AddDependentActor

```cpp
void AddDependentActor(AActor* Parent, AActor* Child)
```

Links a child actor (such as an equipped weapon or inventory item) so it replicates alongside its parent actor.

- `Parent`: The owning or host actor already routed in the graph.
- `Child`: The dependent actor that should be gathered whenever Parent is gathered.

**Blueprint node:** C++ only

**Gotcha:** Call RemoveDependentActor() when unequipping or dropping the child actor, otherwise it stays tied to the old owner's relevance.

```cpp
if (UMyReplicationGraph* RepGraph = Cast<UMyReplicationGraph>(GetWorld()->GetNetDriver()->GetReplicationDriver()))
{
    RepGraph->AddDependentActor(CharacterOwner, EquippedWeapon);
}
```

### ResetGameWorldState

```cpp
virtual void ResetGameWorldState()
```

Clears cached actor lists and connection nodes when traveling seamlessly to a new map.

**Blueprint node:** C++ only

**Gotcha:** Always call Super::ResetGameWorldState() when overriding, or stale actor pointers from the previous level can cause crashes.

```cpp
void UMyReplicationGraph::ResetGameWorldState()
{
    Super::ResetGameWorldState();
    TeamNodes.Empty();
}
```
