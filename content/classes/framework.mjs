// Wave 1 — Framework & World (7 classes)
export const FRAMEWORK = [
  {
    name: 'APlayerController',
    related: ["AController"],
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/PlayerController.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor'],
    children: [],
    oneLiner: 'The human player\'s persistent "brain" — owns input mode, mouse cursor, HUD, camera manager, and Pawn possession.',
    overview: 'APlayerController represents the human sitting at the keyboard or gamepad. Even if the player\'s Character dies, respawns, or jumps into a vehicle, their APlayerController stays alive — making it the right home for UI input modes, camera transitions, Enhanced Input mapping contexts, and server RPCs.',
    whenToUse: 'Put player-persistent logic (pause menus, cursor toggle, camera blends, possession switching, input context swapping) in APlayerController. Put body-specific logic (jumping, weapon firing, stamina) on the possessed APawn / ACharacter.',
    properties: [
      { name: 'bShowMouseCursor', type: 'uint8', desc: 'Shows or hides the OS mouse cursor (enable for menus, inventory, or RTS/top-down games).' },
      { name: 'PlayerCameraManager', type: 'TObjectPtr<APlayerCameraManager>', desc: 'Manages camera fades, shakes, and smooth ViewTarget blends.' },
    ],
    lifecycle: [
      { name: 'OnPossess(APawn* InPawn)', desc: 'Server-side hook called when this controller takes control of a Pawn.' },
      { name: 'AcknowledgePossession(APawn* P)', desc: 'Client-side hook called once the local client confirms it now owns the Pawn.' },
    ],
    functions: [
      {
        name: 'SetInputMode',
        signature: 'virtual void SetInputMode(const FInputModeDataBase& InData)',
        summary: 'Switches between Game-only (locked mouse for FPS/3PS), UI-only (full-screen menus), and GameAndUI (cursor visible while camera/hotkeys still work).',
        params: [
          ['InData', 'FInputModeGameOnly(), FInputModeUIOnly(), or FInputModeGameAndUI().'],
        ],
        blueprint: 'Set Input Mode Game Only / UI Only / Game And UI',
        snippetTitle: 'Open a pause menu with visible cursor and UI focus',
        snippet: `void AMyPlayerController::OpenPauseMenu(UUserWidget* PauseWidget)
{
    FInputModeUIOnly Mode;
    Mode.SetWidgetToFocus(PauseWidget->TakeWidget());
    SetInputMode(Mode);
    SetShowMouseCursor(true);
    SetPause(true);
}`,
      },
      {
        name: 'SetViewTargetWithBlend',
        signature: 'virtual void SetViewTargetWithBlend(AActor* NewViewTarget, float BlendTime = 0.f, EViewTargetBlendFunction BlendFunc = VTBlend_Linear, float BlendExp = 0.f, bool bLockOutgoing = false)',
        summary: 'Smoothly blends the player\'s camera from their current Pawn to any other Actor with a UCameraComponent (cutscenes, security cams, shopkeepers).',
        params: [
          ['NewViewTarget', 'Actor to view through (pass GetPawn() to return to gameplay).'],
          ['BlendTime', 'Transition duration in seconds.'],
          ['BlendFunc', 'Interpolation curve such as VTBlend_Cubic.'],
        ],
        blueprint: 'Set View Target with Blend',
        snippetTitle: 'Smoothly pan the camera to a dialogue NPC and back',
        snippet: `PC->SetViewTargetWithBlend(DialogueCameraActor, 0.75f, VTBlend_Cubic);`,
      },
      {
        name: 'GetHitResultUnderCursor',
        signature: 'bool GetHitResultUnderCursor(ECollisionChannel TraceChannel, bool bTraceComplex, FHitResult& HitResult) const',
        summary: 'Casts a ray from the mouse cursor into the 3D world — the backbone of RTS, MOBA, ARPG, and point-and-click games.',
        params: [
          ['TraceChannel', 'Collision channel to test (usually ECC_Visibility).'],
          ['bTraceComplex', 'False for fast simple collision; true for per-triangle precision.'],
          ['HitResult', 'Output FHitResult under the mouse pointer.'],
        ],
        blueprint: 'Get Hit Result Under Cursor by Channel',
        snippetTitle: 'Click-to-move a unit to the ground point under the cursor',
        snippet: `FHitResult Hit;
if (GetHitResultUnderCursor(ECC_Visibility, false, Hit))
{
    CommandUnitMoveTo(Hit.ImpactPoint);
}`,
      },
      {
        name: 'Possess / UnPossess',
        signature: 'virtual void Possess(APawn* InPawn)',
        summary: 'Takes control of a new Pawn (server-authoritative in multiplayer) — e.g. entering a vehicle or switching party members.',
        params: [
          ['InPawn', 'The APawn to possess.'],
        ],
        blueprint: 'Possess / Un Possess',
        snippetTitle: 'Switch player control from a character into a spaceship pawn',
        snippet: `if (HasAuthority() && SpaceshipPawn)
{
    Possess(SpaceshipPawn);
}`,
      },
      {
        name: 'DeprojectMousePositionToWorld',
        signature: 'bool DeprojectMousePositionToWorld(FVector& WorldLocation, FVector& WorldDirection) const',
        summary: 'Converts the 2D screen mouse coordinates into a 3D world-space origin and ray direction.',
        params: [
          ['WorldLocation', 'Output ray origin on the near plane.'],
          ['WorldDirection', 'Output unit ray direction into the scene.'],
        ],
        blueprint: 'Convert Mouse Location To World Space',
        snippetTitle: 'Aim a top-down twin-stick character toward the mouse cursor',
        snippet: `FVector RayOrigin, RayDir;
if (DeprojectMousePositionToWorld(RayOrigin, RayDir))
{
    // Intersect ray with the character's horizontal plane (Z = CharZ)
    const double T = (GetPawn()->GetActorLocation().Z - RayOrigin.Z) / RayDir.Z;
    const FVector AimPoint = RayOrigin + RayDir * T;
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Enhanced Input', slug: 'gameplay/enhanced-input' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/APlayerController?application_version=5.9',
  },
  {
    name: 'AGameModeBase',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/GameModeBase.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor'],
    children: [],
    oneLiner: 'Server-only referee defining the rules of the level: default Pawn/Controller classes, spawning, and win/loss conditions.',
    overview: 'AGameModeBase exists ONLY on the server (never on multiplayer clients). It tells Unreal which DefaultPawnClass, PlayerControllerClass, GameStateClass, and PlayerStateClass to use for the current map, chooses spawn points, and enforces match rules.',
    whenToUse: 'Put authoritative match rules, player spawning/respawning, and win/loss logic in AGameModeBase. Never store data clients need to read on their HUD here — put shared match data in AGameStateBase instead.',
    properties: [
      { name: 'DefaultPawnClass', type: 'TSubclassOf<APawn>', desc: 'The Pawn/Character class spawned automatically for each joining player.' },
      { name: 'PlayerControllerClass', type: 'TSubclassOf<APlayerController>', desc: 'The PlayerController class assigned to each human player.' },
      { name: 'GameStateClass', type: 'TSubclassOf<AGameStateBase>', desc: 'The replicated GameState class shared with all clients.' },
      { name: 'PlayerStateClass', type: 'TSubclassOf<APlayerState>', desc: 'The replicated PlayerState class created per player.' },
    ],
    lifecycle: [
      { name: 'PostLogin(APlayerController* NewPlayer)', desc: 'Called on the server right after a new player connects and receives their PlayerController.' },
      { name: 'Logout(AController* Exiting)', desc: 'Called when a player disconnects.' },
    ],
    functions: [
      {
        name: 'RestartPlayer',
        signature: 'virtual void RestartPlayer(AController* NewPlayer)',
        summary: 'Finds a PlayerStart, spawns the DefaultPawnClass, and possesses it with NewPlayer — ideal for respawning dead players.',
        params: [
          ['NewPlayer', 'The controller that needs a fresh Pawn.'],
        ],
        blueprint: 'Restart Player',
        snippetTitle: 'Respawn a player after a 3-second delay',
        snippet: `void AMyGameMode::ScheduleRespawn(AController* DeadController)
{
    FTimerHandle Handle;
    GetWorldTimerManager().SetTimer(Handle, [this, DeadController]()
    {
        if (DeadController) RestartPlayer(DeadController);
    }, 3.0f, false);
}`,
      },
      {
        name: 'ChoosePlayerStart',
        signature: 'virtual AActor* ChoosePlayerStart_Implementation(AController* Player)',
        summary: 'Override this to pick a custom spawn point (e.g. team-based spawns or farthest spawn from enemies).',
        params: [
          ['Player', 'The controller requesting a spawn location.'],
        ],
        blueprint: 'Choose Player Start (Event)',
        snippetTitle: 'Pick a tagged team spawn point',
        snippet: `AActor* ATeamGameMode::ChoosePlayerStart_Implementation(AController* Player)
{
    return FindPlayerStart(Player, TEXT("BlueTeamSpawn"));
}`,
      },
      {
        name: 'GetNumPlayers',
        signature: 'virtual int32 GetNumPlayers()',
        summary: 'Returns the number of currently connected human players on the server.',
        params: [],
        blueprint: 'Get Num Players',
        snippetTitle: 'Start the match once at least 2 players have joined',
        snippet: `void AMyGameMode::PostLogin(APlayerController* NewPlayer)
{
    Super::PostLogin(NewPlayer);
    if (GetNumPlayers() >= 2) StartMatchCountdown();
}`,
      },
      {
        name: 'GetGameState<T>',
        signature: 'template<class T> T* GetGameState() const',
        summary: 'Convenience getter returning the active AGameStateBase cast to your custom subclass.',
        params: [
          ['T', 'Your custom AGameStateBase subclass.'],
        ],
        blueprint: 'Get Game State',
        snippetTitle: 'Update the replicated match score from the GameMode',
        snippet: `if (AMyGameState* GS = GetGameState<AMyGameState>())
{
    GS->AddTeamScore(0, 1);
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Networking & Multiplayer', slug: 'gameplay/networking' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/AGameModeBase?application_version=5.9',
  },
  {
    name: 'AGameStateBase',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/GameStateBase.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor'],
    children: [],
    oneLiner: 'Replicated scoreboard & match state visible to the server AND every connected client.',
    overview: 'While AGameModeBase stays private on the server, AGameStateBase is replicated to every client in the session. It holds match-wide public state: remaining round time, team scores, current wave number, active objectives, and the PlayerArray of every connected player\'s APlayerState.',
    whenToUse: 'Use AGameStateBase for match-wide state that client HUDs need to display (timers, team scores, wave count, objective progress). Put per-player stats (kills, ping, player name) in APlayerState instead.',
    properties: [
      { name: 'PlayerArray', type: 'TArray<TObjectPtr<APlayerState>>', desc: 'Replicated list of every player currently in the match.' },
      { name: 'AuthorityGameMode', type: 'TObjectPtr<AGameModeBase>', desc: 'Pointer to the GameMode (valid ONLY on the server; nullptr on clients).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetServerWorldTimeSeconds',
        signature: 'virtual double GetServerWorldTimeSeconds() const',
        summary: 'Returns the synchronized server world clock on both server and clients — essential for accurate countdown timers and cooldown sync.',
        params: [],
        blueprint: 'Get Server World Time Seconds',
        snippetTitle: 'Compute remaining round time accurately on any client HUD',
        snippet: `const double Remaining = FMath::Max(0.0, MatchEndServerTime - GetServerWorldTimeSeconds());`,
      },
      {
        name: 'HasBegunPlay',
        signature: 'virtual bool HasBegunPlay() const',
        summary: 'Returns true once the match has started BeginPlay across the world.',
        params: [],
        blueprint: 'Has Match Started',
        snippetTitle: 'Check whether the match is active before ticking objectives',
        snippet: `if (AGameStateBase* GS = GetWorld()->GetGameState(); GS && GS->HasBegunPlay())
{
    UpdateObjectiveProgress(DeltaSeconds);
}`,
      },
      {
        name: 'PlayerArray iteration',
        signature: 'TArray<TObjectPtr<APlayerState>> PlayerArray',
        summary: 'Iterate over all connected players on any client to render a live scoreboard.',
        params: [],
        blueprint: 'Get Game State → Player Array',
        snippetTitle: 'Build a sorted scoreboard list on a client HUD',
        snippet: `for (APlayerState* PS : GetWorld()->GetGameState()->PlayerArray)
{
    if (PS)
    {
        AddScoreboardRow(PS->GetPlayerName(), PS->GetScore());
    }
}`,
      },
      {
        name: 'GetDefaultPawnClassForController',
        signature: 'virtual TSubclassOf<APawn> GetDefaultPawnClassForController(AController* InController)',
        summary: 'Returns the Pawn class that should be spawned for a given controller.',
        params: [
          ['InController', 'Controller being spawned.'],
        ],
        blueprint: 'Get Default Pawn Class',
        snippetTitle: 'Inspect the default pawn class configured for this map',
        snippet: `TSubclassOf<APawn> PawnClass = GetWorld()->GetGameState()->GetDefaultPawnClassForController(PC);`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Networking & Multiplayer', slug: 'gameplay/networking' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/AGameStateBase?application_version=5.9',
  },
  {
    name: 'APlayerState',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/PlayerState.h',
    kind: 'AActor class',
    inherits: ['UObject', 'AActor'],
    children: [],
    oneLiner: 'Replicated per-player data (name, score, team, ping, GAS attributes) visible to everyone in the match.',
    overview: 'Unreal creates one APlayerState per connected player and replicates it to every client. Unlike a Pawn (which can be destroyed on death) or APlayerController (which only replicates to its own owner), APlayerState survives respawns and is readable by every player\'s scoreboard and overhead nametag.',
    whenToUse: 'Store public per-player stats (kills, deaths, team ID, display name, loadout, or a multiplayer UAbilitySystemComponent) on APlayerState.',
    properties: [
      { name: 'Score', type: 'float', desc: 'Built-in replicated player score (read via GetScore()).' },
      { name: 'PlayerId', type: 'int32', desc: 'Unique session-scoped integer ID for this player.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetPlayerName',
        signature: 'FString GetPlayerName() const',
        summary: 'Returns the player\'s replicated display name for scoreboards, kill feeds, and nametags.',
        params: [],
        blueprint: 'Get Player Name',
        snippetTitle: 'Show the player\'s name above their head',
        snippet: `if (const APlayerState* PS = Character->GetPlayerState())
{
    NameplateText->SetText(FText::FromString(PS->GetPlayerName()));
}`,
      },
      {
        name: 'GetScore / SetScore',
        signature: 'float GetScore() const',
        summary: 'Reads or updates (on the server) the player\'s replicated score.',
        params: [],
        blueprint: 'Get Score',
        snippetTitle: 'Award 100 points on the server when a player scores a takedown',
        snippet: `if (HasAuthority())
{
    KillerPS->SetScore(KillerPS->GetScore() + 100.f);
}`,
      },
      {
        name: 'GetPingInMilliseconds',
        signature: 'float GetPingInMilliseconds() const',
        summary: 'Returns the player\'s replicated round-trip latency in milliseconds (replaces the old compressed Ping byte).',
        params: [],
        blueprint: 'Get Ping in Milliseconds',
        snippetTitle: 'Display player latency in a multiplayer scoreboard',
        snippet: `const int32 PingMs = FMath::RoundToInt(PS->GetPingInMilliseconds());`,
      },
      {
        name: 'GetPawn / GetPlayerController',
        signature: 'APawn* GetPawn() const',
        summary: 'Gets the Pawn currently controlled by this player (or nullptr while dead/spectating).',
        params: [],
        blueprint: 'Get Pawn',
        snippetTitle: 'Check whether a player in PlayerArray is currently alive',
        snippet: `const bool bIsAlive = (PS->GetPawn() != nullptr);`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Networking & Multiplayer', slug: 'gameplay/networking' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/GameFramework/APlayerState?application_version=5.9',
  },
  {
    name: 'UGameInstance',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/GameInstance.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'App-lifetime singleton object that survives level transitions from launch until the game closes.',
    overview: 'Every time you load a new map (OpenLevel), Unreal destroys the old UWorld, GameMode, GameState, and Actors — EXCEPT UGameInstance. One UGameInstance is created when the game launches and lives until shutdown, making it the hub for cross-level state, save-slot selection, online sessions, and UGameInstanceSubsystems.',
    whenToUse: 'Use UGameInstance for data that must persist across level loads (selected save slot, player profile, persistent audio settings). For modular cross-level systems (SaveManager, AudioManager, EOSLobbyManager), prefer creating separate UGameInstanceSubsystem classes instead of bloating one giant UGameInstance!',
    properties: [],
    lifecycle: [
      { name: 'Init()', desc: 'Runs once when the game starts (before the first map\'s BeginPlay).' },
      { name: 'Shutdown()', desc: 'Runs once when the application or PIE session exits.' },
    ],
    functions: [
      {
        name: 'GetSubsystem<T>',
        signature: 'template<typename TSubsystemClass> TSubsystemClass* GetSubsystem() const',
        summary: 'Retrieves any auto-instantiated UGameInstanceSubsystem by type without needing manual singletons.',
        params: [
          ['TSubsystemClass', 'Your UGameInstanceSubsystem subclass (e.g. USaveGameSubsystem).'],
        ],
        blueprint: 'Get Game Instance Subsystem',
        snippetTitle: 'Call a SaveGameSubsystem from any Actor',
        snippet: `if (USaveGameSubsystem* SaveSys = GetGameInstance()->GetSubsystem<USaveGameSubsystem>())
{
    SaveSys->SaveCurrentSlot();
}`,
      },
      {
        name: 'GetFirstLocalPlayerController',
        signature: 'APlayerController* GetFirstLocalPlayerController(const UWorld* World = nullptr) const',
        summary: 'Returns the primary local player\'s APlayerController.',
        params: [],
        blueprint: 'Get Player Controller (Index 0)',
        snippetTitle: 'Grab the local PlayerController from a subsystem',
        snippet: `if (APlayerController* PC = GetGameInstance()->GetFirstLocalPlayerController())
{
    PC->ClientMessage(TEXT("Game saved!"));
}`,
      },
      {
        name: 'GetPrimaryPlayerUniqueIdRepl',
        signature: 'FUniqueNetIdRepl GetPrimaryPlayerUniqueIdRepl() const',
        summary: 'Returns the primary local player\'s platform/EOS unique network ID for online services.',
        params: [],
        blueprint: 'N/A (C++ Online API)',
        snippetTitle: 'Read the local player\'s unique net ID for leaderboards',
        snippet: `const FUniqueNetIdRepl NetId = GetGameInstance()->GetPrimaryPlayerUniqueIdRepl();`,
      },
      {
        name: 'GetWorld',
        signature: 'virtual UWorld* GetWorld() const override',
        summary: 'Returns the currently active UWorld (useful inside cross-level managers).',
        params: [],
        blueprint: 'Get World',
        snippetTitle: 'Access the active world from inside UGameInstance',
        snippet: `if (UWorld* World = GetWorld())
{
    UGameplayStatics::OpenLevel(World, TEXT("L_MainMenu"));
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Saving & Loading', slug: 'gameplay/save-load' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UGameInstance?application_version=5.9',
  },
  {
    name: 'UGameInstanceSubsystem',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Subsystems/GameInstanceSubsystem.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Auto-created, level-persistent manager class — the clean modern replacement for stuffing everything into UGameInstance.',
    overview: 'Whenever you subclass UGameInstanceSubsystem in C++, Unreal automatically instantiates it when UGameInstance starts, keeps it alive across map loads, exposes it to Blueprints automatically, and tears it down cleanly on exit. Zero boilerplate, zero global singletons, and clean separation of concerns.',
    whenToUse: 'Use UGameInstanceSubsystem for app-wide managers: Save/Load Manager, Inventory/Profile Service, EOS Lobby Service, Achievement Tracker, or Settings Manager. If a manager should reset on every new level, use UWorldSubsystem instead.',
    properties: [],
    lifecycle: [
      { name: 'Initialize(FSubsystemCollectionBase& Collection)', desc: 'Called automatically on game start. Call Collection.InitializeDependency<UOtherSubsystem>() if you depend on another subsystem.' },
      { name: 'Deinitialize()', desc: 'Called automatically on game shutdown. Clean up delegates or file handles here.' },
    ],
    functions: [
      {
        name: 'Initialize / Deinitialize',
        signature: 'virtual void Initialize(FSubsystemCollectionBase& Collection) override',
        summary: 'Lifecycle hooks invoked automatically by Unreal when the GameInstance starts and stops.',
        params: [
          ['Collection', 'Lets you declare initialization order dependencies with other subsystems.'],
        ],
        blueprint: 'Handled automatically by Unreal',
        snippetTitle: 'Create a self-initializing SaveGameSubsystem',
        snippet: `void USaveGameSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    LoadSlotMetadata();
}`,
      },
      {
        name: 'GetGameInstance',
        signature: 'UGameInstance* GetGameInstance() const',
        summary: 'Returns the owning UGameInstance (also lets you call GetGameInstance()->GetSubsystem<UOtherSubsystem>()).',
        params: [],
        blueprint: 'Get Game Instance',
        snippetTitle: 'Look up a sibling subsystem cleanly',
        snippet: `if (UAudioManagerSubsystem* Audio = GetGameInstance()->GetSubsystem<UAudioManagerSubsystem>())
{
    Audio->ApplySavedVolumes(CurrentSettings);
}`,
      },
      {
        name: 'ShouldCreateSubsystem',
        signature: 'virtual bool ShouldCreateSubsystem(UObject* Outer) const override',
        summary: 'Override to conditionally skip creating this subsystem (e.g. skip a client-only UI subsystem on dedicated servers).',
        params: [
          ['Outer', 'The owning UGameInstance.'],
        ],
        blueprint: 'N/A (C++ override)',
        snippetTitle: 'Disable a local-UI subsystem on dedicated servers',
        snippet: `bool UToastNotificationSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    return Super::ShouldCreateSubsystem(Outer) && !IsRunningDedicatedServer();
}`,
      },
      {
        name: 'UGameInstance::GetSubsystem<T>',
        signature: 'GetGameInstance()->GetSubsystem<UMySubsystem>()',
        summary: 'How any Actor, Component, or Widget grabs your subsystem in one line.',
        params: [],
        blueprint: 'Get MySubsystem (auto-generated node!)',
        snippetTitle: 'Access your subsystem from any Actor in one line',
        snippet: `if (UQuestSubsystem* Quests = GetGameInstance()->GetSubsystem<UQuestSubsystem>())
{
    Quests->CompleteObjective(TEXT("DefeatBoss"));
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Epic Online Services (EOS)', slug: 'gameplay/epic-online-services' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Subsystems/UGameInstanceSubsystem?application_version=5.9',
  },
  {
    name: 'UWorld',
    category: 'Framework & World',
    categoryId: 'framework-world',
    accent: 'violet',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/World.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'The live level container — spawns Actors, runs line traces/sweeps, owns the TimerManager, and tracks world time.',
    overview: 'UWorld represents the active playable map (or editor viewport world). Whenever you spawn an Actor, fire a raycast/line trace, schedule a timer, or fetch the GameMode/GameState/TimeSeconds, you go through GetWorld().',
    whenToUse: 'Call GetWorld() from any Actor or Component (always null-check it!) to spawn actors, run physics queries, get timers, or query the current match framework.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SpawnActor<T>',
        signature: 'template<class T> T* SpawnActor(UClass* Class, const FVector& Location, const FRotator& Rotation, const FActorSpawnParameters& SpawnParameters = FActorSpawnParameters())',
        summary: 'Instantiates a new Actor of type T in the live level and runs its BeginPlay.',
        params: [
          ['Class', 'TSubclassOf<T> (e.g. a Blueprint subclass configured in the editor).'],
          ['Location, Rotation', 'Initial world-space position and orientation.'],
          ['SpawnParameters', 'Optional Owner, Instigator, and SpawnCollisionHandlingOverride.'],
        ],
        blueprint: 'Spawn Actor from Class',
        snippetTitle: 'Spawn a rocket with Owner, Instigator, and safe collision handling',
        snippet: `FActorSpawnParameters Params;
Params.Owner = this;
Params.Instigator = GetInstigator();
Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;

ARocket* Rocket = GetWorld()->SpawnActor<ARocket>(RocketClass, MuzzleLoc, MuzzleRot, Params);`,
      },
      {
        name: 'LineTraceSingleByChannel',
        signature: 'bool LineTraceSingleByChannel(FHitResult& OutHit, const FVector& Start, const FVector& End, ECollisionChannel TraceChannel, const FCollisionQueryParams& Params = FCollisionQueryParams::DefaultQueryParam) const',
        summary: 'Casts an infinitely thin ray from Start to End and returns true if it hits a blocking object on TraceChannel.',
        params: [
          ['OutHit', 'Filled with impact point, normal, actor, component, and bone name.'],
          ['Start, End', 'World-space ray start and end positions.'],
          ['TraceChannel', 'Collision channel like ECC_Visibility or ECC_Camera.'],
          ['Params', 'Use Params.AddIgnoredActor(this) so you do not hit yourself!'],
        ],
        blueprint: 'Line Trace By Channel',
        snippetTitle: 'Interact with whatever object the player is looking at',
        snippet: `FHitResult Hit;
FCollisionQueryParams Params;
Params.AddIgnoredActor(this);
const FVector Start = Camera->GetComponentLocation();
const FVector End = Start + Camera->GetForwardVector() * 300.f;

if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))
{
    TryInteractWith(Hit.GetActor());
}`,
      },
      {
        name: 'SweepSingleByChannel',
        signature: 'bool SweepSingleByChannel(FHitResult& OutHit, const FVector& Start, const FVector& End, const FQuat& Rot, ECollisionChannel TraceChannel, const FCollisionShape& CollisionShape, const FCollisionQueryParams& Params = FCollisionQueryParams::DefaultQueryParam) const',
        summary: 'Sweeps a 3D shape (FCollisionShape::MakeSphere, MakeBox, or MakeCapsule) along a path — much more forgiving than a thin line trace for melee swings or interaction cones.',
        params: [
          ['CollisionShape', 'e.g. FCollisionShape::MakeSphere(35.f).'],
        ],
        blueprint: 'Sphere Trace By Channel / Box Trace By Channel',
        snippetTitle: 'Perform a forgiving sphere sweep for a melee punch',
        snippet: `FHitResult Hit;
FCollisionQueryParams Params;
Params.AddIgnoredActor(this);
const bool bHit = GetWorld()->SweepSingleByChannel(
    Hit, Start, End, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(40.f), Params
);`,
      },
      {
        name: 'GetTimerManager',
        signature: 'FTimerManager& GetTimerManager() const',
        summary: 'Returns the world\'s FTimerManager for scheduling delayed or repeating callbacks.',
        params: [],
        blueprint: 'Set Timer by Function Name / Event',
        snippetTitle: 'Trigger a reload completion callback after 1.8 seconds',
        snippet: `GetWorld()->GetTimerManager().SetTimer(ReloadTimer, this, &AWeapon::FinishReload, 1.8f, false);`,
      },
      {
        name: 'GetTimeSeconds / GetDeltaSeconds',
        signature: 'double GetTimeSeconds() const',
        summary: 'Returns elapsed gameplay time in seconds (pauses when the game is paused) or the current frame\'s delta time.',
        params: [],
        blueprint: 'Get Game Time in Seconds / Get World Delta Seconds',
        snippetTitle: 'Enforce a 0.25s fire-rate cooldown without a timer',
        snippet: `const double Now = GetWorld()->GetTimeSeconds();
if (Now - LastFireTime >= 0.25)
{
    LastFireTime = Now;
    FireShot();
}`,
      },
    ],
    relatedGuides: [
      { title: 'Gameplay Framework', slug: 'gameplay/framework' },
      { title: 'Blueprint ↔ C++ Pattern Cookbook', slug: 'gameplay/blueprint-cpp-cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UWorld?application_version=5.9',
  },
];
