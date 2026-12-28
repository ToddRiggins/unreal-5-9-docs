// Wave 8 — Multiplayer Deep-Dive & Iris Replication (10 classes)
// Note: UNetDriver, UNetConnection, UActorChannel, UNetPushModelHelpers, and AGameSession
// were already documented in earlier waves, so this wave adds UChannel, UChildConnection,
// UNetReplicationGraphConnection, FRepMovement, and UIpNetDriver in their place.
export const WAVE8_MULTIPLAYER_IRIS = [
  {
    name: 'FFastArraySerializer',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'NetCore',
    buildCs: 'NetCore',
    include: 'Net/Serialization/FastArraySerializer.h',
    kind: 'USTRUCT base for delta-replicated arrays',
    inherits: [],
    children: [],
    oneLiner: 'Base struct for replicated arrays that sends only changed items instead of the whole array every update.',
    overview: 'A normal replicated TArray is compared and re-sent as a whole when anything changes, which is expensive for large lists such as inventories, buffs, or scoreboards. FFastArraySerializer is a base struct you derive from. Your derived struct holds a TArray of items derived from FFastArraySerializerItem, and you call MarkItemDirty() when one item changes or MarkArrayDirty() when items are added or removed. Replication then sends only the changed items. Clients can implement PostReplicatedAdd, PostReplicatedChange, and PreReplicatedRemove callbacks on the item to react.',
    whenToUse: 'Use fast arrays for replicated lists that change a few items at a time: inventory slots, active gameplay effects, quest objectives, or team scores.',
    properties: [
      { name: 'IDCounter', type: 'int32', desc: 'Counter used to assign replication IDs to items.' },
      { name: 'ArrayReplicationKey', type: 'int32', desc: 'Key incremented when the array structure changes (adds/removes).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'MarkItemDirty',
        signature: 'void MarkItemDirty(FFastArraySerializerItem& Item)',
        summary: 'Marks a single item as changed so only that item is replicated.',
        params: [['Item (FFastArraySerializerItem&)', 'The changed item inside the array.']],
        blueprint: 'C++ only',
        gotcha: 'Call it on the server after changing an item, otherwise clients may not receive the change.',
        snippetTitle: 'Define an inventory fast array and mark a changed slot',
        snippet: `#include "Net/Serialization/FastArraySerializer.h"

USTRUCT()
struct FInventoryEntry : public FFastArraySerializerItem
{
    GENERATED_BODY()

    UPROPERTY() int32 ItemId = 0;
    UPROPERTY() int32 Count = 0;
};

USTRUCT()
struct FInventoryList : public FFastArraySerializer
{
    GENERATED_BODY()

    UPROPERTY() TArray<FInventoryEntry> Entries;

    bool NetDeltaSerialize(FNetDeltaSerializeInfo& DeltaParms)
    {
        return FFastArraySerializer::FastArrayDeltaSerialize<FInventoryEntry, FInventoryList>(Entries, DeltaParms, *this);
    }
};

template<>
struct TStructOpsTypeTraits<FInventoryList> : public TStructOpsTypeTraitsBase2<FInventoryList>
{
    enum { WithNetDeltaSerializer = true };
};

void UInventoryComponent::AddToSlot(int32 Index, int32 Amount)
{
    Entries.Entries[Index].Count += Amount;
    Entries.MarkItemDirty(Entries.Entries[Index]);
}`,
      },
      {
        name: 'MarkArrayDirty',
        signature: 'void MarkArrayDirty()',
        summary: 'Marks the array structure as changed, for example after adding or removing items.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Use MarkArrayDirty() for adds and removes; MarkItemDirty() is for changes to an existing item.',
        snippetTitle: 'Add a new inventory entry',
        snippet: `FInventoryEntry& NewEntry = Inventory.Entries.AddDefaulted_GetRef();
NewEntry.ItemId = ItemId;
NewEntry.Count = 1;
Inventory.MarkArrayDirty();`,
      },
      {
        name: 'FastArrayDeltaSerialize',
        signature: 'template<typename ItemType, typename SerializerType> static bool FastArrayDeltaSerialize(TArray<ItemType>& Items, FNetDeltaSerializeInfo& Parms, SerializerType& ArraySerializer)',
        summary: 'Helper that performs delta serialization; call it from your struct\'s NetDeltaSerialize().',
        params: [
          ['Items (TArray<ItemType>&)', 'The item array inside your serializer struct.'],
          ['Parms (FNetDeltaSerializeInfo&)', 'Serialization context provided by the engine.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Your struct must enable WithNetDeltaSerializer in TStructOpsTypeTraits, and the property must be replicated.',
        snippetTitle: 'Forward delta serialization to the helper',
        snippet: `bool NetDeltaSerialize(FNetDeltaSerializeInfo& DeltaParms)
{
    return FFastArraySerializer::FastArrayDeltaSerialize<FInventoryEntry, FInventoryList>(Entries, DeltaParms, *this);
}`,
      },
    ],
    related: ['FFastArraySerializerItem', 'UNetDriver', 'UActorChannel'],
  },
  {
    name: 'FFastArraySerializerItem',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'NetCore',
    buildCs: 'NetCore',
    include: 'Net/Serialization/FastArraySerializer.h',
    kind: 'USTRUCT base for fast array items',
    inherits: [],
    children: [],
    oneLiner: 'Base struct for items stored in an FFastArraySerializer, tracking replication IDs and client callbacks.',
    overview: 'Each element of a fast array derives from FFastArraySerializerItem. The base stores ReplicationID and ReplicationKey values that let the server and clients match items across updates. Items can define PostReplicatedAdd(), PostReplicatedChange(), and PreReplicatedRemove() so client code reacts when an item appears, changes, or is removed.',
    whenToUse: 'Derive your replicated list element structs from FFastArraySerializerItem when using FFastArraySerializer.',
    properties: [
      { name: 'ReplicationID', type: 'int32', desc: 'Unique ID assigned by the server to identify this item across updates.' },
      { name: 'ReplicationKey', type: 'int32', desc: 'Key incremented when the item changes.' },
      { name: 'MostRecentArrayReplicationKey', type: 'int32', desc: 'Array key at the time this item was last changed.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'PostReplicatedAdd',
        signature: 'void PostReplicatedAdd(const struct FFastArraySerializer& InArraySerializer)',
        summary: 'Optional client callback invoked after this item is added by replication.',
        params: [['InArraySerializer (const FFastArraySerializer&)', 'The owning fast array serializer.']],
        blueprint: 'C++ only',
        gotcha: 'Runs on clients only. Do not assume it runs on the server that made the change.',
        snippetTitle: 'Play a pickup sound when a new item arrives on the client',
        snippet: `void FInventoryEntry::PostReplicatedAdd(const FFastArraySerializer& Serializer)
{
    // Client-side reaction, e.g. refresh the inventory UI.
}`,
      },
      {
        name: 'PostReplicatedChange',
        signature: 'void PostReplicatedChange(const struct FFastArraySerializer& InArraySerializer)',
        summary: 'Optional client callback invoked after this item\'s data changes.',
        params: [['InArraySerializer (const FFastArraySerializer&)', 'The owning fast array serializer.']],
        blueprint: 'C++ only',
        gotcha: 'Only called when the item actually changed on the server and was marked dirty.',
        snippetTitle: 'Update a HUD slot after a stack count changes',
        snippet: `void FInventoryEntry::PostReplicatedChange(const FFastArraySerializer& Serializer)
{
    // Refresh the slot widget for this entry.
}`,
      },
      {
        name: 'PreReplicatedRemove',
        signature: 'void PreReplicatedRemove(const struct FFastArraySerializer& InArraySerializer)',
        summary: 'Optional client callback invoked just before this item is removed.',
        params: [['InArraySerializer (const FFastArraySerializer&)', 'The owning fast array serializer.']],
        blueprint: 'C++ only',
        gotcha: 'The item is still valid during this call, so read its data here.',
        snippetTitle: 'Remove a slot widget before the entry disappears',
        snippet: `void FInventoryEntry::PreReplicatedRemove(const FFastArraySerializer& Serializer)
{
    // Remove UI for ItemId before the entry is deleted.
}`,
      },
    ],
    related: ['FFastArraySerializer', 'UActorChannel'],
  },
  {
    name: 'FUniqueNetIdRepl',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/OnlineReplStructs.h',
    kind: 'USTRUCT wrapper for replicable online IDs',
    inherits: ['FUniqueNetIdWrapper'],
    children: [],
    oneLiner: 'Replicable wrapper around a player\'s online unique net ID, used by PlayerState and online sessions.',
    overview: 'Online services identify players with a unique net ID (FUniqueNetId). FUniqueNetIdRepl wraps that ID so it can be a replicated UPROPERTY, serialized, and compared. APlayerState stores the player\'s unique ID in this form. It hides differences between online subsystems such as EOS, Steam, or the null subsystem.',
    whenToUse: 'Use FUniqueNetIdRepl when you store or replicate a player\'s online identity, for example to match saved progress or session members to players.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'IsValid',
        signature: 'bool IsValid() const',
        summary: 'Returns true if the wrapper contains a valid unique net ID.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'In offline play with the null subsystem, IDs can still exist but are local only.',
        snippetTitle: 'Check that a player state has an online ID',
        snippet: `#include "GameFramework/OnlineReplStructs.h"

const FUniqueNetIdRepl& NetId = PlayerState->GetUniqueId();
if (NetId.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Player net id: %s"), *NetId.ToString());
}`,
      },
      {
        name: 'ToString',
        signature: 'FString ToString() const',
        summary: 'Returns a string representation of the unique net ID.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'String formats differ between online subsystems; treat the string as opaque.',
        snippetTitle: 'Use the net ID as a save key',
        snippet: `const FString SaveSlot = FString::Printf(TEXT("Profile_%s"), *PlayerState->GetUniqueId().ToString());`,
      },
      {
        name: 'GetUniqueNetId',
        signature: 'FUniqueNetIdPtr GetUniqueNetId() const',
        summary: 'Returns the underlying unique net ID pointer for online subsystem calls.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Check IsValid() before dereferencing the returned pointer.',
        snippetTitle: 'Pass the ID to an online interface',
        snippet: `FUniqueNetIdPtr Id = PlayerState->GetUniqueId().GetUniqueNetId();
if (Id.IsValid())
{
    // Use Id with online subsystem APIs.
}`,
      },
    ],
    related: ['APlayerState', 'AGameSession', 'UNetConnection'],
  },
  {
    name: 'UReplicationSystem',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'IrisCore',
    buildCs: 'IrisCore',
    include: 'Iris/ReplicationSystem/ReplicationSystem.h',
    kind: 'UObject Iris replication system',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Central object of the Iris replication system, managing replicated objects, filters, prioritizers, and connections.',
    overview: 'Iris is Unreal\'s newer replication system designed for better scalability than the classic replication path. UReplicationSystem is its main runtime object. It tracks replicated objects by handles, supports filtering (which connections receive which objects), prioritization (which objects are sent first), and replication groups. Most gameplay code does not call it directly, but advanced multiplayer games use it to control relevancy and priority at scale.',
    whenToUse: 'Use UReplicationSystem when your project enables Iris and you need custom filtering, prioritization, or diagnostics beyond default actor replication.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SetCullDistanceOverride',
        signature: 'void SetCullDistanceOverride(FNetRefHandle Handle, float Dist)',
        summary: 'Overrides the network cull distance for a replicated object.',
        params: [
          ['Handle (FNetRefHandle)', 'Iris handle of the replicated object.'],
          ['Dist (float)', 'Cull distance in world units.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Iris must be enabled (net.Iris.UseIrisReplication) for this system to exist.',
        snippetTitle: 'Give an important objective a larger replication distance',
        snippet: `#include "Iris/ReplicationSystem/ReplicationSystem.h"

if (UReplicationSystem* Iris = GetReplicationSystem())
{
    Iris->SetCullDistanceOverride(ObjectiveHandle, 50000.f);
}`,
      },
      {
        name: 'SetStaticPriority',
        signature: 'void SetStaticPriority(FNetRefHandle Handle, float Priority)',
        summary: 'Assigns a fixed priority used when deciding which objects to replicate first.',
        params: [
          ['Handle (FNetRefHandle)', 'Replicated object handle.'],
          ['Priority (float)', 'Static priority value.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Higher priority objects are scheduled sooner when bandwidth is limited.',
        snippetTitle: 'Prioritize player characters over decorative actors',
        snippet: `Iris->SetStaticPriority(PlayerHandle, 2.0f);
Iris->SetStaticPriority(DecorHandle, 0.5f);`,
      },
      {
        name: 'ForceNetUpdate',
        signature: 'void ForceNetUpdate(FNetRefHandle Handle)',
        summary: 'Requests that the object be considered for replication as soon as possible.',
        params: [['Handle (FNetRefHandle)', 'Replicated object handle.']],
        blueprint: 'C++ only',
        gotcha: 'Similar in spirit to AActor::ForceNetUpdate() in the classic system.',
        snippetTitle: 'Push an urgent state change quickly',
        snippet: `Iris->ForceNetUpdate(BombHandle);`,
      },
    ],
    related: ['UNetDriver', 'UReplicationGraph', 'UNetConnection'],
  },
  {
    name: 'FNetBitWriter',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'UObject/CoreNet.h',
    kind: 'Bit archive writer for network data',
    inherits: ['FBitWriter', 'FBitArchive', 'FArchive'],
    children: ['FOutBunch'],
    oneLiner: 'Bit-level archive writer that knows the package map, used to serialize network data compactly.',
    overview: 'Network data is packed bit by bit to save bandwidth. FNetBitWriter extends FBitWriter with a pointer to a UPackageMap, which maps UObject references and names to network IDs. Engine code uses it (and its subclass FOutBunch) to build bunches sent over connections. Game code rarely creates one directly, but custom NetSerialize implementations receive archives built on it.',
    whenToUse: 'Know FNetBitWriter when writing custom network serialization or debugging bandwidth usage of replicated data.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'FNetBitWriter (constructor)',
        signature: 'FNetBitWriter(int64 InMaxBits)',
        summary: 'Creates a writer with a maximum bit count. The package map is stored on the writer and set by the connection that uses it.',
        params: [
          ['InMaxBits (int64)', 'Maximum number of bits the writer can hold.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Writing past the maximum sets the archive error flag.',
        snippetTitle: 'Serialize a small custom payload to bits',
        snippet: `#include "UObject/CoreNet.h"

FNetBitWriter Writer(1024);
Writer.PackageMap = Connection->PackageMap;
bool bFlag = true;
Writer.WriteBit(bFlag ? 1 : 0);
uint32 Value = 42;
Writer.SerializeInt(Value, 128);`,
      },
      {
        name: 'WriteBit',
        signature: 'void WriteBit(uint8 Value)',
        summary: 'Writes a single bit.',
        params: [['Value (uint8)', '0 or 1.']],
        blueprint: 'C++ only',
        gotcha: 'The reader must read bits in exactly the same order.',
        snippetTitle: 'Write a boolean flag as one bit',
        snippet: `Writer.WriteBit(bIsCriticalHit ? 1 : 0);`,
      },
      {
        name: 'GetNumBits',
        signature: 'int64 GetNumBits() const',
        summary: 'Returns how many bits have been written.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Divide by 8 to estimate bytes sent.',
        snippetTitle: 'Log payload size in bits',
        snippet: `UE_LOG(LogNet, Verbose, TEXT("Payload bits: %lld"), Writer.GetNumBits());`,
      },
    ],
    related: ['UNetConnection', 'UActorChannel', 'UChannel'],
  },
  {
    name: 'UChannel',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/Channel.h',
    kind: 'UObject base network channel',
    inherits: ['UObject'],
    children: ['UActorChannel', 'UControlChannel', 'UVoiceChannel'],
    oneLiner: 'Base class for network channels, the logical streams (control, actor, voice) multiplexed over one connection.',
    overview: 'A UNetConnection carries several channels. Each UChannel is a stream with its own reliability and ordering: the control channel handles connection handshake messages, actor channels replicate individual actors, and voice channels carry voice data. UChannel provides sending bunches, tracking acknowledgements, and closing.',
    whenToUse: 'Look at UChannel when debugging replication flow, channel counts, or custom channel types.',
    properties: [
      { name: 'Connection', type: 'TObjectPtr<UNetConnection>', desc: 'The connection that owns this channel.' },
      { name: 'ChIndex', type: 'int32', desc: 'Index of this channel within the connection.' },
      { name: 'OpenedLocally', type: 'uint32', desc: 'True if this side opened the channel.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SendBunch',
        signature: 'virtual FPacketIdRange SendBunch(FOutBunch* Bunch, bool Merge)',
        summary: 'Sends a bunch of data on this channel.',
        params: [
          ['Bunch (FOutBunch*)', 'Data to send.'],
          ['Merge (bool)', 'Allow merging with queued bunches.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Engine-internal; gameplay code normally uses RPCs and replicated properties.',
        snippetTitle: 'Inspect channel state while debugging',
        snippet: `UE_LOG(LogNet, Log, TEXT("Channel %d open locally: %d"), Channel->ChIndex, Channel->OpenedLocally);`,
      },
      {
        name: 'IsNetReady',
        signature: 'bool IsNetReady(bool Saturate)',
        summary: 'Returns whether the channel can send more data without saturating the connection.',
        params: [['Saturate (bool)', 'Whether to consider the connection saturated.']],
        blueprint: 'C++ only',
        gotcha: 'When false, reliable data is queued and can build up.',
        snippetTitle: 'Check whether a channel can send',
        snippet: `if (!Channel->IsNetReady(false))
{
    UE_LOG(LogNet, Verbose, TEXT("Channel saturated"));
}`,
      },
      {
        name: 'Describe',
        signature: 'virtual FString Describe()',
        summary: 'Returns a human-readable description of the channel for logging.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Useful in custom net logs.',
        snippetTitle: 'Log a channel description',
        snippet: `UE_LOG(LogNet, Log, TEXT("%s"), *Channel->Describe());`,
      },
    ],
    related: ['UActorChannel', 'UNetConnection', 'UNetDriver'],
  },
  {
    name: 'UChildConnection',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/ChildConnection.h',
    kind: 'UNetConnection subclass',
    inherits: ['UNetConnection', 'UPlayer', 'UObject'],
    children: [],
    oneLiner: 'Secondary connection representing an extra local player in split-screen, sharing the parent connection to the server.',
    overview: 'When a client has multiple local players (split-screen), only one network connection to the server exists. Additional local players are represented by UChildConnection objects attached to the parent UNetConnection. The server uses them to route data for each local player.',
    whenToUse: 'Relevant when supporting split-screen multiplayer or when iterating connections and you must account for child connections.',
    properties: [
      { name: 'Parent', type: 'TObjectPtr<UNetConnection>', desc: 'The parent connection that actually communicates with the remote machine.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetParentConnection',
        signature: 'virtual UNetConnection* GetParentConnection() override',
        summary: 'Returns the parent connection.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'For normal connections this returns the connection itself.',
        snippetTitle: 'Find the real connection behind a child connection',
        snippet: `#include "Engine/ChildConnection.h"

if (UChildConnection* Child = Cast<UChildConnection>(Connection))
{
    UNetConnection* Parent = Child->GetParentConnection();
}`,
      },
      {
        name: 'IsNetReady',
        signature: 'virtual bool IsNetReady(bool Saturate) override',
        summary: 'Reports readiness based on the parent connection.',
        params: [['Saturate (bool)', 'Whether to treat the connection as saturated.']],
        blueprint: 'C++ only',
        gotcha: 'Child connections share bandwidth with their parent.',
        snippetTitle: 'Check readiness through the child connection',
        snippet: `const bool bReady = Connection->IsNetReady(false);`,
      },
    ],
    related: ['UNetConnection', 'ULocalPlayer', 'UNetDriver'],
  },
  {
    name: 'UNetReplicationGraphConnection',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'ReplicationGraph',
    buildCs: 'ReplicationGraph',
    include: 'ReplicationGraph.h',
    kind: 'UReplicationConnectionDriver subclass',
    inherits: ['UReplicationConnectionDriver', 'UObject'],
    children: [],
    oneLiner: 'Per-client connection object used by the Replication Graph to track what that client sees.',
    overview: 'UReplicationGraph manages replication for many players. For each client connection it creates a UNetReplicationGraphConnection, which holds per-connection nodes, visible level names, and state used when gathering actors to replicate to that client.',
    whenToUse: 'Use it when writing a custom replication graph that needs per-connection data, such as team-specific relevancy.',
    properties: [
      { name: 'NetConnection', type: 'TObjectPtr<UNetConnection>', desc: 'The client connection this object represents.' },
      { name: 'ConnectionGraphNodes', type: 'TArray<TObjectPtr<UReplicationGraphNode>>', desc: 'Graph nodes specific to this connection.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'TearDown',
        signature: 'virtual void TearDown() override',
        summary: 'Cleans up the connection driver when the client disconnects.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Custom subclasses should release per-connection nodes here.',
        snippetTitle: 'Log when a replication graph connection is torn down',
        snippet: `UE_LOG(LogTemp, Log, TEXT("RepGraph connection torn down"));`,
      },
      {
        name: 'NotifyResetAllNetworkActors',
        signature: 'virtual void NotifyResetAllNetworkActors()',
        summary: 'Called when all network actors are reset, for example after seamless travel.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Cached actor lists per connection must be rebuilt after this.',
        snippetTitle: 'Clear per-connection caches after travel',
        snippet: `RepGraphConnection->NotifyResetAllNetworkActors();`,
      },
    ],
    related: ['UReplicationGraph', 'UNetConnection', 'UNetDriver'],
  },
  {
    name: 'FRepMovement',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/ReplicatedState.h',
    kind: 'USTRUCT replicated movement state',
    inherits: [],
    children: [],
    oneLiner: 'Compact replicated movement snapshot (location, rotation, velocity) used by actor movement replication.',
    overview: 'Actors with Replicate Movement enabled send their transform and velocity using FRepMovement, stored in AActor::GetReplicatedMovement(). It quantizes location, rotation, and velocity to save bandwidth, and supports different rotation and location quantization levels. Simulated proxies use it to interpolate remote actors smoothly.',
    whenToUse: 'Inspect or customize FRepMovement when tuning movement replication precision, bandwidth, or custom movement replication.',
    properties: [
      { name: 'LinearVelocity', type: 'FVector', desc: 'Velocity of the actor.' },
      { name: 'AngularVelocity', type: 'FVector', desc: 'Angular velocity of the actor.' },
      { name: 'Location', type: 'FVector', desc: 'Replicated location.' },
      { name: 'Rotation', type: 'FRotator', desc: 'Replicated rotation.' },
      { name: 'bSimulatedPhysicSleep', type: 'uint8', desc: 'Whether the simulated physics body is sleeping.' },
      { name: 'LocationQuantizationLevel', type: 'EVectorQuantization', desc: 'Precision used when serializing location.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'FillFrom',
        signature: 'void FillFrom(const AActor* InActor, const FVector& CustomLinearVelocity = FVector::ZeroVector, const FVector& CustomAngularVelocity = FVector::ZeroVector)',
        summary: 'Fills the struct from an actor\'s current transform and velocity.',
        params: [['InActor (const AActor*)', 'Actor to read movement from.']],
        blueprint: 'C++ only',
        gotcha: 'Only the server should produce authoritative movement.',
        snippetTitle: 'Capture movement for custom replication',
        snippet: `#include "Engine/ReplicatedState.h"

FRepMovement Snapshot;
Snapshot.FillFrom(this);`,
      },
      {
        name: 'CopyTo',
        signature: 'void CopyTo(AActor* InActor) const',
        summary: 'Applies the stored location and rotation to an actor.',
        params: [['InActor (AActor*)', 'Actor to update.']],
        blueprint: 'C++ only',
        gotcha: 'Applying directly can cause visible snapping; simulated proxies normally interpolate.',
        snippetTitle: 'Apply a received snapshot',
        snippet: `Snapshot.CopyTo(ProxyActor);`,
      },
    ],
    related: ['AActor', 'UCharacterMovementComponent', 'UNetDriver'],
  },
  {
    name: 'UIpNetDriver',
    category: 'Multiplayer Deep-Dive & Iris Replication',
    categoryId: 'wave8-multiplayer-iris',
    accent: 'blue',
    module: 'OnlineSubsystemUtils',
    buildCs: 'OnlineSubsystemUtils',
    include: 'IpNetDriver.h',
    kind: 'UNetDriver subclass for IP sockets',
    inherits: ['UNetDriver', 'UObject'],
    children: ['UNetDriverEOS'],
    oneLiner: 'Net driver that sends game traffic over IP/UDP sockets, the default for direct-connect multiplayer.',
    overview: 'UIpNetDriver implements UNetDriver on top of platform sockets. It listens on a port for servers and connects to IP addresses for clients. Online-service drivers such as UNetDriverEOS derive from it and add peer-to-peer or relay transport.',
    whenToUse: 'Relevant for LAN or direct IP multiplayer, port configuration, and diagnosing socket creation failures.',
    properties: [
      { name: 'MaxPortCountToTry', type: 'uint32', desc: 'How many ports to try if the requested port is in use.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'IsAvailable',
        signature: 'virtual bool IsAvailable() const override',
        summary: 'Returns whether socket networking is available on this platform.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Can be false on platforms without socket support.',
        snippetTitle: 'Check IP networking availability',
        snippet: `#include "IpNetDriver.h"

if (UIpNetDriver* IpDriver = Cast<UIpNetDriver>(GetWorld()->GetNetDriver()))
{
    UE_LOG(LogNet, Log, TEXT("IP driver available: %d"), IpDriver->IsAvailable());
}`,
      },
      {
        name: 'RecreateSocket',
        signature: 'virtual bool RecreateSocket(int32 Port)',
        summary: 'Recreates the network socket on the given port.',
        params: [['Port (int32)', 'Port to bind.']],
        blueprint: 'C++ only',
        gotcha: 'Used when recovering from socket errors; existing connections may be affected.',
        snippetTitle: 'Recreate the socket on the default port',
        snippet: `IpDriver->RecreateSocket(7777);`,
      },
    ],
    related: ['UNetDriver', 'UNetDriverEOS', 'UNetConnection'],
  },
];
