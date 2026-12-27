// Wave 4 — Networking, Replication & Online (7 classes)
export const NETWORKING_ONLINE = [
  {
    name: 'UReplicationGraph',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'ReplicationGraph',
    buildCs: 'ReplicationGraph',
    include: 'ReplicationGraph.h',
    kind: 'UReplicationDriver class',
    inherits: ['UReplicationDriver', 'UObject'],
    children: ['UBasicReplicationGraph'],
    oneLiner: 'High-scale spatial replication manager that replaces the default actor-list loop for large multiplayer worlds (50–200+ players).',
    overview: 'UReplicationGraph is Unreal Engine\'s high-performance replication driver. Instead of checking every replicated actor against every client every tick, it organizes actors into Replication Graph Nodes (spatial grids, always-relevant lists, team/dormancy buckets) so the server only evaluates nearby or relevant actors per connection. Ideal for battle royales, survival sandboxes, and large co-op worlds. Add "ReplicationGraph" to Build.cs.',
    whenToUse: 'Use UReplicationGraph when your multiplayer game exceeds ~16–32 players or has thousands of replicated actors and server CPU time in UNetDriver::ServerReplicateActors becomes a bottleneck.',
    properties: [
      { name: 'GlobalGraphNodes', type: 'TArray<TObjectPtr<UReplicationGraphNode>>', desc: 'Top-level graph nodes evaluated globally across all connections (such as spatial grids and always-relevant nodes).' },
      { name: 'Connections', type: 'TArray<TObjectPtr<UNetReplicationGraphConnection>>', desc: 'Per-client replication graph connection wrappers tracking viewer positions and per-connection nodes.' },
      { name: 'GlobalActorReplicationInfoMap', type: 'FGlobalActorReplicationInfoMap', desc: 'Stores per-actor replication settings (cull distance, update frequency, dependent actors) used by graph nodes.' },
    ],
    lifecycle: [
      { name: 'InitGlobalActorClassSettings()', desc: 'Configure per-class replication frequency, cull distance, and spatialization rules at startup.' },
      { name: 'InitGlobalGraphNodes()', desc: 'Create and register your spatial grid and always-relevant nodes.' },
      { name: 'RouteAddNetworkActorToNodes()', desc: 'Decide which graph node(s) receive each newly spawned replicated actor.' },
    ],
    functions: [
      {
        name: 'InitGlobalGraphNodes',
        signature: 'virtual void InitGlobalGraphNodes()',
        summary: 'Creates and registers global replication nodes such as the 2D spatial grid and always-relevant node.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Always call AddGlobalGraphNode() for every node you create here, otherwise the graph will never gather actors from it during ServerReplicateActors.',
        snippetTitle: 'Build a spatial grid + always-relevant node in a custom Replication Graph',
        snippet: `void UMyReplicationGraph::InitGlobalGraphNodes()
{
    GridNode = CreateNewNode<UReplicationGraphNode_GridSpatialization2D>();
    GridNode->CellSize = 10000.f;
    GridNode->SpatialBias = FVector2D(-150000.f, -150000.f);
    AddGlobalGraphNode(GridNode);

    AlwaysRelevantNode = CreateNewNode<UReplicationGraphNode_ActorList>();
    AddGlobalGraphNode(AlwaysRelevantNode);
}`,
      },
      {
        name: 'RouteAddNetworkActorToNodes',
        signature: 'virtual void RouteAddNetworkActorToNodes(const FNewReplicatedActorInfo& ActorInfo, FGlobalActorReplicationInfo& GlobalInfo)',
        summary: 'Routes a newly replicated actor into the appropriate spatial, always-relevant, or connection-specific node.',
        params: [
          ['ActorInfo', 'Wrapper containing the actor pointer, class, and streaming level name.'],
          ['GlobalInfo', 'Mutable replication info for this actor instance.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Match every routing branch here in RouteRemoveNetworkActorToNodes() so destroyed actors are cleanly removed from the exact same node.',
        snippetTitle: 'Route always-relevant actors separately from spatialized world actors',
        snippet: `void UMyReplicationGraph::RouteAddNetworkActorToNodes(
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
}`,
      },
      {
        name: 'AddDependentActor',
        signature: 'void AddDependentActor(AActor* Parent, AActor* Child)',
        summary: 'Links a child actor (such as an equipped weapon or inventory item) so it replicates alongside its parent actor.',
        params: [
          ['Parent', 'The owning or host actor already routed in the graph.'],
          ['Child', 'The dependent actor that should be gathered whenever Parent is gathered.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Call RemoveDependentActor() when unequipping or dropping the child actor, otherwise it stays tied to the old owner\'s relevance.',
        snippetTitle: 'Tie a character\'s equipped weapon to its owner in the Replication Graph',
        snippet: `if (UMyReplicationGraph* RepGraph = Cast<UMyReplicationGraph>(GetWorld()->GetNetDriver()->GetReplicationDriver()))
{
    RepGraph->AddDependentActor(CharacterOwner, EquippedWeapon);
}`,
      },
      {
        name: 'ResetGameWorldState',
        signature: 'virtual void ResetGameWorldState()',
        summary: 'Clears cached actor lists and connection nodes when traveling seamlessly to a new map.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Always call Super::ResetGameWorldState() when overriding, or stale actor pointers from the previous level can cause crashes.',
        snippetTitle: 'Clear custom team buckets during seamless travel',
        snippet: `void UMyReplicationGraph::ResetGameWorldState()
{
    Super::ResetGameWorldState();
    TeamNodes.Empty();
}`,
      },
    ],
    related: ['UNetDriver', 'UNetConnection', 'UActorChannel', 'UNetPushModelHelpers'],
  },
  {
    name: 'UNetConnection',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/NetConnection.h',
    kind: 'UPlayer class',
    inherits: ['UPlayer', 'UObject'],
    children: ['UIpConnection'],
    oneLiner: 'Represents a single live network link between a client and the server — tracking latency, packet loss, channels, and the owning PlayerController.',
    overview: 'UNetConnection is the per-peer network socket abstraction owned by UNetDriver. On a server, there is one UNetConnection per connected client; on a client, there is a single ServerConnection pointing to the host. It manages reliable/unreliable packet framing, bandwidth saturation, active UActorChannels, and the linked APlayerController.',
    whenToUse: 'Use UNetConnection when inspecting a client\'s ping/packet loss, identifying a player\'s remote IP/UniqueNetId, throttling bandwidth, or diagnosing actor channel saturation.',
    properties: [
      { name: 'PlayerController', type: 'TObjectPtr<APlayerController>', desc: 'The primary APlayerController owned by this connection.' },
      { name: 'OwningActor', type: 'TObjectPtr<AActor>', desc: 'Top-level actor that owns this connection (normally the PlayerController).' },
      { name: 'AvgLag', type: 'float', desc: 'Smoothed round-trip latency estimate in seconds.' },
      { name: 'InPacketsLost', type: 'int32', desc: 'Number of incoming packets lost during the current stat window.' },
    ],
    lifecycle: [
      { name: 'Tick(float DeltaSeconds)', desc: 'Processes timeouts, flushes queued packets, and updates bandwidth/lag stats.' },
      { name: 'Close()', desc: 'Gracefully terminates the network connection and tears down all open channels.' },
    ],
    functions: [
      {
        name: 'GetConnectionState',
        signature: 'EConnectionState GetConnectionState() const',
        summary: 'Returns the current connection state (USOCK_Open, USOCK_Pending, USOCK_Closed, or USOCK_Invalid).',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Always check GetConnectionState() == USOCK_Open before sending custom data or kicking/closing a connection.',
        snippetTitle: 'Check if a player\'s network connection is still open on the server',
        snippet: `if (UNetConnection* Conn = PlayerController->GetNetConnection())
{
    if (Conn->GetConnectionState() == USOCK_Open)
    {
        UE_LOG(LogTemp, Log, TEXT("Client ping: %.1f ms"), Conn->AvgLag * 1000.f);
    }
}`,
      },
      {
        name: 'FindActorChannelRef',
        signature: 'UActorChannel* FindActorChannelRef(const TWeakObjectPtr<AActor>& Actor)',
        summary: 'Looks up the active UActorChannel replicating a specific actor to this client, or returns nullptr if not currently relevant.',
        params: [
          ['Actor', 'Weak pointer to the replicated actor to look up.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'A nullptr return simply means the actor is currently culled/irrelevant for this client — it is not an error.',
        snippetTitle: 'Verify whether a boss actor currently has an open channel to a client',
        snippet: `if (UNetConnection* Conn = PC->GetNetConnection())
{
    const bool bIsReplicatingToClient = (Conn->FindActorChannelRef(BossActor) != nullptr);
}`,
      },
      {
        name: 'RemoteAddressToString',
        signature: 'virtual FString RemoteAddressToString()',
        summary: 'Returns the remote peer\'s IP address and port formatted as a string.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Avoid logging raw player IP addresses in public/client-visible logs for privacy reasons.',
        snippetTitle: 'Log the remote endpoint of a newly connected player on a dedicated server',
        snippet: `if (UNetConnection* Conn = NewPlayer->GetNetConnection())
{
    UE_LOG(LogNet, Log, TEXT("Player joined from %s"), *Conn->RemoteAddressToString());
}`,
      },
      {
        name: 'Close',
        signature: 'virtual void Close(FNetCloseResult&& CloseReason)',
        summary: 'Closes the network connection immediately and notifies the remote peer with a reason code.',
        params: [
          ['CloseReason', 'Structured close reason explaining why the connection was terminated.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'For normal gameplay kicks, prefer AGameSession::KickPlayer() so the client receives a clean UI disconnect message.',
        snippetTitle: 'Close a misbehaving client connection cleanly on the server',
        snippet: `if (UNetConnection* Conn = SuspectPC->GetNetConnection())
{
    Conn->Close();
}`,
      },
    ],
    related: ['UNetDriver', 'UActorChannel', 'APlayerController', 'AGameSession'],
  },
  {
    name: 'UActorChannel',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/ActorChannel.h',
    kind: 'UChannel class',
    inherits: ['UChannel', 'UObject'],
    children: [],
    oneLiner: 'Per-actor replication pipe inside a UNetConnection that serializes replicated properties, subobjects, and RPCs for one actor.',
    overview: 'Whenever a replicated actor becomes relevant to a client, the server opens a UActorChannel on that client\'s UNetConnection. The channel tracks delta-compressed property state, replicates registered subobjects (via ReplicateSubobject or the Iris/Registered SubObject List), and delivers Server/Client/Multicast RPCs until the actor goes dormant or out of relevance.',
    whenToUse: 'Use UActorChannel when debugging per-actor bandwidth, replicating custom UObject subobjects in legacy ReplicateSubobjects(), or inspecting dormancy and channel lifecycle.',
    properties: [
      { name: 'Actor', type: 'TObjectPtr<AActor>', desc: 'The replicated actor instance currently bound to this channel.' },
      { name: 'ActorClass', type: 'TObjectPtr<UClass>', desc: 'The UClass of the actor being replicated.' },
      { name: 'bPendingDormancy', type: 'uint32', desc: 'True when the channel is waiting for final property acks before entering full dormancy.' },
    ],
    lifecycle: [
      { name: 'SetChannelActor()', desc: 'Binds a replicated AActor to this channel when it first becomes relevant.' },
      { name: 'ReplicateActor()', desc: 'Serializes changed properties and subobjects into outgoing net bunches.' },
    ],
    functions: [
      {
        name: 'ReplicateSubobject',
        signature: 'bool ReplicateSubobject(UObject* Obj, FOutBunch& Bunch, const FReplicationFlags& RepFlags)',
        summary: 'Serializes a custom UObject subobject owned by the channel\'s actor into the outgoing replication bunch.',
        params: [
          ['Obj', 'The subobject instance to replicate (must be valid and supported for networking).'],
          ['Bunch', 'Outgoing network bunch buffer.'],
          ['RepFlags', 'Replication flags (initial, owner, net-initial, etc.).'],
        ],
        blueprint: 'C++ only',
        gotcha: 'In UE 5.9, prefer the Registered SubObject List (bReplicateUsingRegisteredSubObjectList = true + AddReplicatedSubObject()) over overriding ReplicateSubobjects() — it is faster and required for Iris.',
        snippetTitle: 'Prefer AddReplicatedSubObject on UE 5.9 actors instead of manual channel calls',
        snippet: `// Modern UE 5.9 pattern (replaces manual UActorChannel::ReplicateSubobject):
bReplicateUsingRegisteredSubObjectList = true;
AddReplicatedSubObject(InventoryObject);`,
      },
      {
        name: 'GetActor',
        signature: 'AActor* GetActor() const',
        summary: 'Returns the AActor currently being replicated by this channel.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Can return nullptr during initial channel setup before the spawn bunch is processed on the client.',
        snippetTitle: 'Inspect which actor an open channel is replicating',
        snippet: `if (AActor* RepActor = Channel->GetActor())
{
    UE_LOG(LogNet, Verbose, TEXT("Active channel for %s"), *RepActor->GetName());
}`,
      },
      {
        name: 'IsNetReady',
        signature: 'bool IsNetReady(bool bSaturate)',
        summary: 'Checks whether the owning UNetConnection has enough available bandwidth to send another bunch on this channel.',
        params: [
          ['bSaturate', 'If true, tests against full saturation rather than normal budget.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Frequent false returns indicate bandwidth saturation — raise MaxClientRate/NetServerMaxTickRate or reduce replicated property frequency.',
        snippetTitle: 'Check if a client\'s actor channel has bandwidth headroom',
        snippet: `if (UActorChannel* Chan = Conn->FindActorChannelRef(MyActor))
{
    if (!Chan->IsNetReady(false))
    {
        UE_LOG(LogNet, Warning, TEXT("Connection saturated while replicating %s"), *MyActor->GetName());
    }
}`,
      },
      {
        name: 'Close',
        signature: 'virtual int64 Close(EChannelCloseReason Reason)',
        summary: 'Closes the actor channel with a specific reason (Destroyed, Dormancy, Relevancy, etc.).',
        params: [
          ['Reason', 'Why the channel is closing (e.g. EChannelCloseReason::Dormancy).'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Let Unreal manage actor channel lifetime automatically via SetNetDormancy() or Destroy() rather than closing channels manually.',
        snippetTitle: 'Transition an idle loot chest to dormant instead of closing its channel manually',
        snippet: `// Proper gameplay way to close the channel via dormancy:
LootChest->SetNetDormancy(DORM_DormantAll);
LootChest->FlushNetDormancy();`,
      },
    ],
    related: ['UNetConnection', 'UNetDriver', 'UReplicationGraph', 'AActor'],
  },
  {
    name: 'AGameSession',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/GameSession.h',
    kind: 'AInfo Actor class',
    inherits: ['AInfo', 'AActor', 'UObject'],
    children: [],
    oneLiner: 'Server-side session gatekeeper spawned by AGameModeBase to enforce player limits, approve logins, register sessions, and kick or ban players.',
    overview: 'AGameSession is the online-session authority attached to your GameMode on the server. It handles max player/spectator caps, login approval hooks (ApproveLogin), dedicated server registration with the Online Subsystem / EOS, and player moderation (KickPlayer, BanPlayer). Clients never have an AGameSession.',
    whenToUse: 'Subclass AGameSession when you need custom server capacity rules, password/token validation in ApproveLogin(), or clean player kick/ban messaging.',
    properties: [
      { name: 'MaxPlayers', type: 'int32', desc: 'Maximum number of active players allowed to join this server session.' },
      { name: 'MaxSpectators', type: 'int32', desc: 'Maximum number of spectators allowed.' },
      { name: 'SessionName', type: 'FName', desc: 'Online session identifier (typically NAME_GameSession).' },
    ],
    lifecycle: [
      { name: 'ApproveLogin(const FString& Options)', desc: 'Runs before a player spawns; return a non-empty error string to reject the join.' },
      { name: 'RegisterServer()', desc: 'Registers a dedicated server session with the Online Subsystem on startup.' },
    ],
    functions: [
      {
        name: 'ApproveLogin',
        signature: 'virtual FString ApproveLogin(const FString& Options)',
        summary: 'Validates a joining client\'s URL options and server capacity; returns an empty string to allow or an error message to reject.',
        params: [
          ['Options', 'URL option string passed by the connecting client (e.g. ?Name=Todd?Password=xyz).'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Always call Super::ApproveLogin(Options) first so built-in MaxPlayers and capacity checks still run.',
        snippetTitle: 'Enforce a match password in a custom AGameSession',
        snippet: `FString AMyGameSession::ApproveLogin(const FString& Options)
{
    const FString SuperError = Super::ApproveLogin(Options);
    if (!SuperError.IsEmpty()) return SuperError;

    const FString Supplied = UGameplayStatics::ParseOption(Options, TEXT("Password"));
    if (!RequiredPassword.IsEmpty() && Supplied != RequiredPassword)
    {
        return TEXT("Invalid server password.");
    }
    return FString();
}`,
      },
      {
        name: 'KickPlayer',
        signature: 'virtual bool KickPlayer(APlayerController* KickedPlayer, const FText& KickReason)',
        summary: 'Disconnects a player from the server and sends them a localized reason message for their UI.',
        params: [
          ['KickedPlayer', 'The server-side PlayerController to disconnect.'],
          ['KickReason', 'Localized FText displayed to the kicked client.'],
        ],
        blueprint: 'C++ only (commonly wrapped in a BlueprintCallable GameMode helper)',
        gotcha: 'KickPlayer returns false if the target is the local listen-server host.',
        snippetTitle: 'Kick an AFK player with a localized message',
        snippet: `if (AGameSession* Session = GetWorld()->GetAuthGameMode()->GameSession)
{
    Session->KickPlayer(IdlePC, NSLOCTEXT("Session", "AFK", "Disconnected due to inactivity."));
}`,
      },
      {
        name: 'AtCapacity',
        signature: 'virtual bool AtCapacity(bool bSpectator)',
        summary: 'Returns true if the server has reached MaxPlayers (or MaxSpectators when bSpectator is true).',
        params: [
          ['bSpectator', 'True to check spectator capacity instead of active player capacity.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Check AtCapacity(false) before advertising open slots in a server browser or lobby.',
        snippetTitle: 'Check if the match still has open player slots',
        snippet: `const bool bCanJoin = GameSession && !GameSession->AtCapacity(false);`,
      },
      {
        name: 'RegisterPlayer',
        signature: 'virtual void RegisterPlayer(APlayerController* NewPlayer, const FUniqueNetIdRepl& UniqueId, bool bWasFromInvite)',
        summary: 'Registers a newly joined player\'s UniqueNetId with the online session backend.',
        params: [
          ['NewPlayer', 'The newly joined PlayerController.'],
          ['UniqueId', 'Platform/EOS unique player identifier.'],
          ['bWasFromInvite', 'Whether the player joined via a platform invite.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Pair with UnregisterPlayer() on logout so online session player counts stay accurate.',
        snippetTitle: 'Log player registration with the online session',
        snippet: `void AMyGameSession::RegisterPlayer(
    APlayerController* NewPlayer, const FUniqueNetIdRepl& UniqueId, bool bWasFromInvite)
{
    Super::RegisterPlayer(NewPlayer, UniqueId, bWasFromInvite);
    UE_LOG(LogTemp, Log, TEXT("Registered %s in session %s"), *NewPlayer->GetName(), *SessionName.ToString());
}`,
      },
    ],
    related: ['AGameModeBase', 'UNetConnection', 'AOnlineBeaconHost', 'APlayerController'],
  },
  {
    name: 'AGameNetworkManager',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/GameNetworkManager.h',
    kind: 'AInfo Actor class',
    inherits: ['AInfo', 'AActor', 'UObject'],
    children: [],
    oneLiner: 'Server-side networking tuning actor controlling dynamic bandwidth allocation, standby cheat detection, and CharacterMovement error tolerances.',
    overview: 'AGameNetworkManager is spawned by AGameModeBase on the server to configure network bandwidth scaling and movement anti-cheat/correction thresholds. It reads values from DefaultGame.ini ([/Script/Engine.GameNetworkManager]) such as TotalNetBandwidth, MaxDynamicBandwidth, and ClientErrorUpdateRateLimit so UCharacterMovementComponent knows when to correct clients.',
    whenToUse: 'Use or configure AGameNetworkManager when tuning multiplayer movement correction tolerances, dynamic per-client bandwidth caps, or standby-lag detection.',
    properties: [
      { name: 'TotalNetBandwidth', type: 'int32', desc: 'Total outgoing bandwidth budget (bytes/sec) split dynamically across connected clients.' },
      { name: 'MaxDynamicBandwidth', type: 'int32', desc: 'Upper cap (bytes/sec) allocated to any single client.' },
      { name: 'MinDynamicBandwidth', type: 'int32', desc: 'Minimum guaranteed bandwidth (bytes/sec) per client.' },
      { name: 'ClientErrorUpdateRateLimit', type: 'float', desc: 'Minimum seconds between server movement correction packets sent to a client.' },
    ],
    lifecycle: [
      { name: 'UpdateNetSpeeds(bool bIsLanMatch)', desc: 'Recalculates per-client net speed whenever players join or leave.' },
    ],
    functions: [
      {
        name: 'CalculatedNetSpeed',
        signature: 'virtual int32 CalculatedNetSpeed()',
        summary: 'Computes the per-client bandwidth cap (bytes/sec) by dividing TotalNetBandwidth across active connections.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'If TotalNetBandwidth is too low in DefaultGame.ini, adding more players will silently throttle every client down to MinDynamicBandwidth and cause rubber-banding.',
        snippetTitle: 'Inspect the server\'s current per-client bandwidth allocation',
        snippet: `if (AGameNetworkManager* NetMgr = GetWorld()->GetAuthGameMode()->GameNetworkManager)
{
    const int32 BytesPerSec = NetMgr->CalculatedNetSpeed();
    UE_LOG(LogNet, Log, TEXT("Per-client dynamic net speed: %d B/s"), BytesPerSec);
}`,
      },
      {
        name: 'UpdateNetSpeeds',
        signature: 'virtual void UpdateNetSpeeds(bool bIsLanMatch)',
        summary: 'Applies the recalculated bandwidth cap to all connected clients.',
        params: [
          ['bIsLanMatch', 'True if running on LAN, which allows higher bandwidth ceilings.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Call this after dynamically changing TotalNetBandwidth at runtime so existing clients pick up the new rate.',
        snippetTitle: 'Refresh client net speeds after adjusting server bandwidth budget',
        snippet: `if (AGameNetworkManager* NetMgr = GetWorld()->GetAuthGameMode()->GameNetworkManager)
{
    NetMgr->TotalNetBandwidth = 640000;
    NetMgr->UpdateNetSpeeds(false);
}`,
      },
      {
        name: 'WithinUpdateDelayBounds',
        signature: 'virtual bool WithinUpdateDelayBounds(APlayerController* PC, float LastUpdateTime) const',
        summary: 'Returns true if enough time has elapsed since LastUpdateTime to send another movement correction to PC.',
        params: [
          ['PC', 'Target PlayerController being evaluated.'],
          ['LastUpdateTime', 'World time of the previous correction packet.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Used internally by UCharacterMovementComponent to avoid flooding high-latency clients with redundant correction RPCs.',
        snippetTitle: 'Check whether a server movement correction is allowed this frame',
        snippet: `if (NetMgr->WithinUpdateDelayBounds(PlayerController, LastCorrectionTime))
{
    LastCorrectionTime = GetWorld()->GetTimeSeconds();
}`,
      },
      {
        name: 'ExceedsAllowablePositionError',
        signature: 'virtual bool ExceedsAllowablePositionError(FVector LocDiff) const',
        summary: 'Returns true if the squared position delta between client and server exceeds the configured movement error tolerance.',
        params: [
          ['LocDiff', 'Vector difference between the server\'s authoritative position and the client\'s predicted position.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Tightening MaxMoveDeltaTime or error tolerances too aggressively causes visible micro-snaps on Wi-Fi players.',
        snippetTitle: 'Test whether a predicted actor position drifted past server tolerance',
        snippet: `const FVector Delta = ServerLocation - ClientReportedLocation;
if (NetMgr->ExceedsAllowablePositionError(Delta))
{
    SendAuthoritativeCorrection(ServerLocation);
}`,
      },
    ],
    related: ['AGameSession', 'UNetDriver', 'UCharacterMovementComponent', 'AGameModeBase'],
  },
  {
    name: 'AOnlineBeaconHost',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'OnlineSubsystemUtils',
    buildCs: 'OnlineSubsystemUtils',
    include: 'OnlineBeaconHost.h',
    kind: 'AOnlineBeacon Actor class',
    inherits: ['AOnlineBeacon', 'AActor', 'UObject'],
    children: [],
    oneLiner: 'Lightweight side-channel network listener that lets clients query a server, reserve party slots, or check ping without loading the full match map.',
    overview: 'AOnlineBeaconHost opens a lightweight secondary NetDriver on a dedicated port so remote clients (using AOnlineBeaconClient) can exchange quick RPCs — such as party reservation requests, live server metadata queries, or pre-join validation — before committing to a full map travel. Add "OnlineSubsystemUtils" to Build.cs.',
    whenToUse: 'Use AOnlineBeaconHost when building lobby reservation systems, pre-join party checks, or live server-browser ping/status queries without forcing clients to travel into the game level.',
    properties: [
      { name: 'ListenPort', type: 'int32', desc: 'UDP port on which the beacon host listens for incoming beacon clients (default 15000).' },
      { name: 'bAuthRequired', type: 'bool', desc: 'Whether connecting beacon clients must complete online authentication.' },
    ],
    lifecycle: [
      { name: 'InitHost()', desc: 'Creates the beacon NetDriver and starts listening on ListenPort.' },
      { name: 'PauseBeaconRequests(bool bPause)', desc: 'Temporarily pauses or resumes accepting new beacon client connections.' },
    ],
    functions: [
      {
        name: 'InitHost',
        signature: 'virtual bool InitHost()',
        summary: 'Initializes the beacon\'s dedicated NetDriver and begins listening for incoming AOnlineBeaconClient connections.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Ensure ListenPort is open in your firewall and distinct from your main game server port (default 7777).',
        snippetTitle: 'Spawn and start an Online Beacon Host on a dedicated server',
        snippet: `AOnlineBeaconHost* BeaconHost = GetWorld()->SpawnActor<AOnlineBeaconHost>();
if (BeaconHost && BeaconHost->InitHost())
{
    UMyPartyBeaconHostObject* PartyHost = GetWorld()->SpawnActor<UMyPartyBeaconHostObject>();
    BeaconHost->RegisterHost(PartyHost);
    BeaconHost->PauseBeaconRequests(false);
}`,
      },
      {
        name: 'RegisterHost',
        signature: 'virtual void RegisterHost(AOnlineBeaconHostObject* NewHostObject)',
        summary: 'Registers a specific AOnlineBeaconHostObject handler (e.g. Party or Lobby beacon) so incoming clients of that type are routed to it.',
        params: [
          ['NewHostObject', 'Spawned host object implementing the RPC protocol for one beacon type.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'You must call PauseBeaconRequests(false) after registering your host objects, as InitHost() starts paused by default.',
        snippetTitle: 'Register a custom server-status beacon handler',
        snippet: `AMyStatusBeaconHostObject* StatusObj = GetWorld()->SpawnActor<AMyStatusBeaconHostObject>();
BeaconHost->RegisterHost(StatusObj);`,
      },
      {
        name: 'UnregisterHost',
        signature: 'virtual void UnregisterHost(const FString& BeaconType)',
        summary: 'Stops routing incoming beacon connections for the specified beacon type name.',
        params: [
          ['BeaconType', 'Type string matching HostObject->GetBeaconType().'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Unregistering a host object disconnects active beacon clients of that type.',
        snippetTitle: 'Unregister the reservation beacon once a match locks',
        snippet: `BeaconHost->UnregisterHost(PartyHost->GetBeaconType());`,
      },
      {
        name: 'PauseBeaconRequests',
        signature: 'void PauseBeaconRequests(bool bPause)',
        summary: 'Pauses or resumes accepting new beacon client connections without tearing down the listener.',
        params: [
          ['bPause', 'True to reject/hold new requests; false to accept them.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Forgetting to call PauseBeaconRequests(false) is the #1 reason beacon clients time out when connecting.',
        snippetTitle: 'Pause new beacon reservations while traveling to the next map',
        snippet: `BeaconHost->PauseBeaconRequests(true);`,
      },
    ],
    related: ['AGameSession', 'UNetDriver', 'UNetConnection'],
  },
  {
    name: 'UNetPushModelHelpers',
    category: 'Networking & Online',
    categoryId: 'networking-online',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Net/NetPushModelHelpers.h',
    kind: 'UBlueprintFunctionLibrary class',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Helper library for Unreal\'s Push Model networking — letting you explicitly mark replicated properties dirty so the server skips polling unchanged properties every tick.',
    overview: 'By default, Unreal\'s server compares every replicated property on every actor against shadow memory every frame. With Push Model enabled (net.IsPushModelEnabled=1 and bIsPushBased=true in GetLifetimeReplicatedProps), the server skips properties entirely until you call MARK_PROPERTY_DIRTY_FROM_NAME() in C++ or MarkPropertyDirty() via UNetPushModelHelpers. This dramatically cuts dedicated server CPU usage.',
    whenToUse: 'Use Push Model and UNetPushModelHelpers on frequently spawned or property-heavy replicated actors (characters, inventory items, projectiles, world props) to cut server replication CPU cost.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'MarkPropertyDirty',
        signature: 'static void MarkPropertyDirty(UObject* Object, FName PropertyName)',
        summary: 'Marks a named Push-Model replicated property on Object as dirty so it will be serialized on the next replication pass.',
        params: [
          ['Object', 'The replicated actor or subobject whose property changed.'],
          ['PropertyName', 'Exact FName of the UPROPERTY marked with bIsPushBased = true.'],
        ],
        blueprint: 'Mark Property Dirty',
        gotcha: 'In C++, prefer the compile-time-checked macro MARK_PROPERTY_DIRTY_FROM_NAME(AMyActor, Health, this) (from Net/Core/PushModel/PushModel.h) to catch typos at compile time.',
        snippetTitle: 'Mark a Push-Model replicated Health property dirty after taking damage',
        snippet: `void AMyHero::SetHealth(float NewHealth)
{
    if (HasAuthority() && !FMath::IsNearlyEqual(Health, NewHealth))
    {
        Health = NewHealth;
        UNetPushModelHelpers::MarkPropertyDirty(this, GET_MEMBER_NAME_CHECKED(AMyHero, Health));
    }
}`,
      },
      {
        name: 'MarkPropertyDirtyFromRepIndex',
        signature: 'static void MarkPropertyDirtyFromRepIndex(UObject* Object, int32 RepIndex, FName PropertyName)',
        summary: 'Faster overload that marks a Push-Model property dirty using its precomputed replication index.',
        params: [
          ['Object', 'The replicated actor or subobject.'],
          ['RepIndex', 'Cached FProperty::RepIndex of the property.'],
          ['PropertyName', 'Property name for validation/logging.'],
        ],
        blueprint: 'Mark Property Dirty From Rep Index',
        gotcha: 'Only valid for properties registered with FDoRepLifetimeParams{ .bIsPushBased = true } in GetLifetimeReplicatedProps().',
        snippetTitle: 'Register a Push-Model property in GetLifetimeReplicatedProps',
        snippet: `void AMyHero::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
    Super::GetLifetimeReplicatedProps(OutLifetimeProps);
    FDoRepLifetimeParams Params;
    Params.bIsPushBased = true;
    DOREPLIFETIME_WITH_PARAMS_FAST(AMyHero, Health, Params);
}`,
      },
    ],
    related: ['UReplicationGraph', 'UActorChannel', 'UNetDriver', 'AActor'],
  },
];
