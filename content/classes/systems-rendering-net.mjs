// Wave 2 — Systems, Rendering & Networking (7 classes)
export const SYSTEMS_RENDERING_NET = [
  {
    name: 'UAssetManager',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/AssetManager.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Global singleton that discovers UPrimaryDataAssets, streams assets asynchronously without hitches, and drives chunked packaging/DLC.',
    overview: 'UAssetManager is Unreal\'s engine-level asset database and async loader. Instead of hard-referencing hundreds of heavy meshes, weapons, or characters (which bloats startup RAM and load times), you tag them as UPrimaryDataAssets or TSoftObjectPtrs and stream them in asynchronously through UAssetManager::Get().',
    whenToUse: 'Use UAssetManager whenever your game has an item database, character roster, cosmetics, or open-world streaming that should load asynchronously on demand without freezing the frame.',
    properties: [
      { name: 'StreamableManager', type: 'FStreamableManager', desc: 'Underlying async loader that streams FSoftObjectPath arrays on background threads.' },
    ],
    lifecycle: [
      { name: 'StartInitialLoading()', desc: 'Override in a custom UAssetManager subclass for one-time startup work (such as calling UAbilitySystemGlobals::Get().InitGlobalData()).' },
    ],
    functions: [
      {
        name: 'Get',
        signature: 'static UAssetManager& Get()',
        summary: 'Returns the global UAssetManager singleton reference (check IsInitialized() first in editor/commandlet edge cases).',
        params: [],
        blueprint: 'Get Asset Manager',
        gotcha: 'If you subclass UAssetManager, register your subclass in Project Settings > Engine > General Settings > Asset Manager Class.',
        snippetTitle: 'Access the Asset Manager singleton safely',
        snippet: `if (UAssetManager::IsInitialized())
{
    UAssetManager& Manager = UAssetManager::Get();
}`,
      },
      {
        name: 'LoadPrimaryAsset',
        signature: 'TSharedPtr<FStreamableHandle> LoadPrimaryAsset(const FPrimaryAssetId& AssetToLoad, const TArray<FName>& LoadBundles = TArray<FName>(), FStreamableDelegate DelegateToCall = FStreamableDelegate(), TAsyncLoadPriority Priority = FStreamableManager::DefaultAsyncLoadPriority)',
        summary: 'Asynchronously loads a UPrimaryDataAsset (and any optional Asset Bundles like "UI" or "Gameplay") and fires DelegateToCall when finished.',
        params: [
          ['AssetToLoad', 'FPrimaryAssetId identifying the asset (Type:Name).'],
          ['LoadBundles', 'Optional bundle names (e.g. {"UI"}) to load only icons instead of heavy 3D meshes.'],
          ['DelegateToCall', 'Callback invoked on the game thread once loading completes.'],
        ],
        blueprint: 'Async Load Primary Asset',
        gotcha: 'Keep the returned TSharedPtr<FStreamableHandle> alive as long as you want the loaded asset pinned in memory — releasing it allows GC to unload it.',
        snippetTitle: 'Async-load a weapon PrimaryDataAsset before equipping',
        snippet: `UAssetManager& AM = UAssetManager::Get();
ActiveLoadHandle = AM.LoadPrimaryAsset(WeaponAssetId, { FName("Gameplay") },
    FStreamableDelegate::CreateUObject(this, &AMyInventory::OnWeaponLoaded, WeaponAssetId));`,
      },
      {
        name: 'GetStreamableManager',
        signature: 'static FStreamableManager& GetStreamableManager()',
        summary: 'Provides direct access to FStreamableManager::RequestAsyncLoad() for loading arbitrary TSoftObjectPtr / TSoftClassPtr paths asynchronously.',
        params: [],
        blueprint: 'Async Load Asset / Async Load Class Asset',
        gotcha: 'Prefer RequestAsyncLoad() over LoadSynchronous() during gameplay so loading heavy textures or characters never causes a frame hitch.',
        snippetTitle: 'Async-load a TSoftClassPtr enemy blueprint',
        snippet: `FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
Streamable.RequestAsyncLoad(SoftEnemyClass.ToSoftObjectPath(), [this]()
{
    if (UClass* LoadedClass = SoftEnemyClass.Get())
    {
        GetWorld()->SpawnActor<AActor>(LoadedClass, SpawnTransform);
    }
});`,
      },
      {
        name: 'GetPrimaryAssetIdList',
        signature: 'bool GetPrimaryAssetIdList(FPrimaryAssetType PrimaryAssetType, TArray<FPrimaryAssetId>& OutPrimaryAssetIdList) const',
        summary: 'Lists every registered Primary Asset ID of a given type (for example, all Weapons or all Levels) without loading them into memory.',
        params: [
          ['PrimaryAssetType', 'FPrimaryAssetType configured in Project Settings > Asset Manager.'],
          ['OutPrimaryAssetIdList', 'Populated with every matching FPrimaryAssetId.'],
        ],
        blueprint: 'Get Primary Asset Id List',
        gotcha: 'Ensure your asset folder is registered under Project Settings > Asset Manager > Primary Asset Types to Scan, otherwise this returns empty.',
        snippetTitle: 'Enumerate all weapon definitions for a shop screen',
        snippet: `TArray<FPrimaryAssetId> WeaponIds;
UAssetManager::Get().GetPrimaryAssetIdList(FPrimaryAssetType("Weapon"), WeaponIds);`,
      },
    ],
  },
  {
    name: 'USaveGame',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/SaveGame.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Serializable UObject container for saving and loading player progress, inventory, settings, and world state to disk.',
    overview: 'USaveGame is Unreal\'s built-in persistence base class. You create a C++ or Blueprint subclass containing UPROPERTY() fields (player name, level, transform, inventory structs, quest flags), then serialize it to a named slot via UGameplayStatics::SaveGameToSlot() or AsyncSaveGameToSlot().',
    whenToUse: 'Use USaveGame for player profiles, campaign checkpoints, settings, and RPG save slots. Remember that raw UObject* pointers to world actors cannot be serialized directly — save plain structs, FNames, FTransforms, FGameplayTags, and FSoftObjectPaths instead.',
    properties: [
      { name: 'Your UPROPERTY() fields', type: 'int32 / FString / TArray / UStruct', desc: 'Only fields marked with UPROPERTY() are serialized by Unreal\'s SaveGame archive.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'CreateSaveGameObject (via UGameplayStatics)',
        signature: 'static USaveGame* CreateSaveGameObject(TSubclassOf<USaveGame> SaveGameClass)',
        summary: 'Instantiates a fresh USaveGame object in memory ready to populate with your current game state.',
        params: [
          ['SaveGameClass', 'Your custom USaveGame subclass (e.g. UMySaveGame::StaticClass()).'],
        ],
        blueprint: 'Create Save Game Object',
        gotcha: 'Always include a SaveVersion int32 property on your USaveGame subclass so you can gracefully migrate old save files after patches.',
        snippetTitle: 'Populate and save player progress to Slot 1',
        snippet: `if (UMySaveGame* SaveObj = Cast<UMySaveGame>(UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass())))
{
    SaveObj->PlayerLocation = PlayerChar->GetActorLocation();
    SaveObj->Gold = PlayerInventory->GetGold();
    SaveObj->SaveVersion = 2;
    UGameplayStatics::AsyncSaveGameToSlot(SaveObj, TEXT("Slot_01"), /*UserIndex=*/0);
}`,
      },
      {
        name: 'AsyncSaveGameToSlot (via UGameplayStatics)',
        signature: 'static void AsyncSaveGameToSlot(USaveGame* SaveGameObject, const FString& SlotName, const int32 UserIndex, FAsyncSaveGameToSlotDelegate SavedDelegate = FAsyncSaveGameToSlotDelegate())',
        summary: 'Writes the serialized USaveGame object to disk on a background thread so autosaves never stutter gameplay.',
        params: [
          ['SaveGameObject', 'Populated USaveGame instance.'],
          ['SlotName', 'File slot identifier (e.g. "Slot_01", "Autosave").'],
          ['UserIndex', 'Platform user index (0 for single-player/primary user).'],
          ['SavedDelegate', 'Optional callback receiving (SlotName, UserIndex, bSuccess).'],
        ],
        blueprint: 'Async Save Game to Slot',
        gotcha: 'Never mutate SaveGameObject while AsyncSaveGameToSlot is still writing — create a fresh snapshot object for each save.',
        snippetTitle: 'Autosave asynchronously with a completion toast',
        snippet: `FAsyncSaveGameToSlotDelegate Done;
Done.BindLambda([](const FString& Slot, const int32 UserIdx, bool bOk)
{
    UE_LOG(LogTemp, Log, TEXT("Save %s: %s"), *Slot, bOk ? TEXT("OK") : TEXT("FAILED"));
});
UGameplayStatics::AsyncSaveGameToSlot(SaveObj, TEXT("Autosave"), 0, Done);`,
      },
      {
        name: 'LoadGameFromSlot (via UGameplayStatics)',
        signature: 'static USaveGame* LoadGameFromSlot(const FString& SlotName, const int32 UserIndex)',
        summary: 'Loads and deserializes a saved slot from disk (returns nullptr if the slot does not exist or failed to read).',
        params: [
          ['SlotName', 'Slot name to load.'],
          ['UserIndex', 'Platform user index (0).'],
        ],
        blueprint: 'Load Game from Slot / Async Load Game from Slot',
        gotcha: 'Check DoesSaveGameExist(SlotName, 0) first or handle nullptr cleanly for first-time players.',
        snippetTitle: 'Load a save slot and restore player position',
        snippet: `if (UGameplayStatics::DoesSaveGameExist(TEXT("Slot_01"), 0))
{
    if (UMySaveGame* Loaded = Cast<UMySaveGame>(UGameplayStatics::LoadGameFromSlot(TEXT("Slot_01"), 0)))
    {
        PlayerChar->SetActorLocation(Loaded->PlayerLocation);
        PlayerInventory->SetGold(Loaded->Gold);
    }
}`,
      },
      {
        name: 'DeleteGameInSlot (via UGameplayStatics)',
        signature: 'static bool DeleteGameInSlot(const FString& SlotName, const int32 UserIndex)',
        summary: 'Deletes a save slot file from disk and returns true if deletion succeeded.',
        params: [
          ['SlotName', 'Slot name to delete.'],
          ['UserIndex', 'Platform user index.'],
        ],
        blueprint: 'Delete Game in Slot',
        gotcha: 'Always prompt the player for confirmation before deleting a save slot.',
        snippetTitle: 'Delete a player save slot from the Load menu',
        snippet: `UGameplayStatics::DeleteGameInSlot(TEXT("Slot_01"), 0);`,
      },
    ],
  },
  {
    name: 'UMaterialInstanceDynamic',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Materials/MaterialInstanceDynamic.h',
    kind: 'UObject class',
    inherits: ['UMaterialInstance', 'UMaterialInterface', 'UObject'],
    children: [],
    oneLiner: 'Runtime-modifiable material instance for animating shader parameters (hit flashes, dissolve wipes, team colors, dynamic textures) per actor.',
    overview: 'UMaterialInstanceDynamic (MID) lets C++ and Blueprints tweak Scalar, Vector/Color, and Texture parameters on a single mesh without affecting every other actor sharing the same base Material or Material Instance. Create it once in BeginPlay (or OnConstruction) via UPrimitiveComponent::CreateDynamicMaterialInstance() and cache the pointer in a UPROPERTY.',
    whenToUse: 'Use UMaterialInstanceDynamic for per-actor runtime visual effects: damage hit-flashes, shield ripples, dissolve shaders, health-colored decals, or dynamic UI materials. If hundreds of identical meshes only need 1–2 floats changed, consider Per-Instance Custom Primitive Data (SetCustomPrimitiveDataFloat) to avoid breaking draw-call batching.',
    properties: [
      { name: 'Parent', type: 'TObjectPtr<UMaterialInterface>', desc: 'Base Material or Material Instance Constant this dynamic instance inherits from.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'Create / CreateDynamicMaterialInstance',
        signature: 'static UMaterialInstanceDynamic* Create(UMaterialInterface* ParentMaterial, UObject* InOuter, FName Name = NAME_None)',
        summary: 'Creates a new UMaterialInstanceDynamic from a parent material (or call MeshComp->CreateDynamicMaterialInstance(ElementIndex) to create and assign it in one step).',
        params: [
          ['ParentMaterial', 'Base UMaterial or UMaterialInstanceConstant.'],
          ['InOuter', 'Owner UObject (typically this) so GC lifetime is tied to your actor.'],
        ],
        blueprint: 'Create Dynamic Material Instance',
        gotcha: 'Store the returned UMaterialInstanceDynamic* in a UPROPERTY() member variable — otherwise Garbage Collection will destroy it!',
        snippetTitle: 'Create and cache a dynamic material on BeginPlay',
        snippet: `// In header: UPROPERTY(Transient) TObjectPtr<UMaterialInstanceDynamic> BodyMID;
void AEnemyCharacter::BeginPlay()
{
    Super::BeginPlay();
    BodyMID = GetMesh()->CreateDynamicMaterialInstance(/*ElementIndex=*/0);
}`,
      },
      {
        name: 'SetScalarParameterValue',
        signature: 'void SetScalarParameterValue(FName ParameterName, float Value)',
        summary: 'Updates a named float Scalar Parameter on the material (such as DissolveAmount, EmissiveStrength, or HitFlash).',
        params: [
          ['ParameterName', 'Exact FName of the Scalar Parameter node in the Material Graph.'],
          ['Value', 'New float value.'],
        ],
        blueprint: 'Set Scalar Parameter Value',
        gotcha: 'If the parameter name does not exist in the Material Graph, SetScalarParameterValue silently does nothing — double-check spelling.',
        snippetTitle: 'Drive a death dissolve shader from 0.0 to 1.0',
        snippet: `if (BodyMID)
{
    DissolveAlpha = FMath::Min(1.f, DissolveAlpha + DeltaTime * 0.8f);
    BodyMID->SetScalarParameterValue(FName("DissolveAmount"), DissolveAlpha);
}`,
      },
      {
        name: 'SetVectorParameterValue',
        signature: 'void SetVectorParameterValue(FName ParameterName, FLinearColor Value)',
        summary: 'Updates a named Vector/Color Parameter on the material (such as TeamColor, RimGlow, or WorldHitOrigin).',
        params: [
          ['ParameterName', 'Exact FName of the Vector Parameter node in the Material Graph.'],
          ['Value', 'FLinearColor (RGBA) value.'],
        ],
        blueprint: 'Set Vector Parameter Value',
        gotcha: 'Accepts FLinearColor (not FColor) — values above 1.0 work for HDR emissive colors.',
        snippetTitle: 'Tint a character\'s armor emissive strips by team color',
        snippet: `if (BodyMID)
{
    BodyMID->SetVectorParameterValue(FName("TeamEmissive"), FLinearColor(0.1f, 1.8f, 3.5f, 1.f));
}`,
      },
      {
        name: 'SetTextureParameterValue',
        signature: 'void SetTextureParameterValue(FName ParameterName, UTexture* Value)',
        summary: 'Swaps a Texture Sample Parameter at runtime (for example, binding a live SceneCapture2D Render Target onto a security monitor).',
        params: [
          ['ParameterName', 'Exact FName of the Texture Parameter node.'],
          ['Value', 'UTexture2D or UTextureRenderTarget2D pointer.'],
        ],
        blueprint: 'Set Texture Parameter Value',
        gotcha: 'Ensure the Material node is converted to a TextureSampleParameter2D (right-click > Convert to Parameter) rather than a plain TextureSample.',
        snippetTitle: 'Bind a live security-camera Render Target to a monitor screen',
        snippet: `if (MonitorMID && SecurityCamRenderTarget)
{
    MonitorMID->SetTextureParameterValue(FName("ScreenTex"), SecurityCamRenderTarget);
}`,
      },
    ],
  },
  {
    name: 'ULightComponent',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/LightComponent.h',
    kind: 'USceneComponent class',
    inherits: ['ULightComponentBase', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Base component for all dynamic and static Unreal lights (Point, Spot, Rect, Directional) controlling intensity, color, temperature, and shadows.',
    overview: 'ULightComponent is the shared parent of UPointLightComponent, USpotLightComponent, URectLightComponent, and UDirectionalLightComponent. In UE 5.9 with Lumen and Virtual Shadow Maps, adjusting light intensity, color, or temperature on Movable lights updates global illumination and reflections in real time.',
    whenToUse: 'Reference ULightComponent* when writing generic lighting controllers (flickering torches, alarm strobes, day/night cycles, power-outage switches) that work on any Point, Spot, Rect, or Directional light.',
    properties: [
      { name: 'Intensity', type: 'float', desc: 'Brightness in the light\'s configured units (Candelas, Lumens, or Lux for Directional lights).' },
      { name: 'LightColor', type: 'FColor', desc: 'sRGB tint color of emitted light.' },
      { name: 'bUseTemperature', type: 'uint8', desc: 'Enables physically-based Kelvin color temperature (e.g. 2700K warm bulb, 6500K daylight).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetIntensity',
        signature: 'void SetIntensity(float NewIntensity)',
        summary: 'Updates the light\'s brightness at runtime on Movable or Stationary lights.',
        params: [
          ['NewIntensity', 'New brightness value in the component\'s IntensityUnits.'],
        ],
        blueprint: 'Set Intensity',
        gotcha: 'Only works at runtime on Movable (and intensity-scaled Stationary) lights — Static lights are baked and ignore runtime changes.',
        snippetTitle: 'Flicker a broken fluorescent ceiling light',
        snippet: `const float Noise = FMath::PerlinNoise1D(GetWorld()->GetTimeSeconds() * 14.f);
CeilingLight->SetIntensity(Noise > -0.15f ? 3200.f : 120.f);`,
      },
      {
        name: 'SetLightColor',
        signature: 'void SetLightColor(FLinearColor NewLightColor, bool bSRGB = true)',
        summary: 'Changes the light\'s emitted color at runtime (for example, switching facility lights from white to red during an alert).',
        params: [
          ['NewLightColor', 'Target linear color.'],
          ['bSRGB', 'Converts to sRGB FColor internally when true (default).'],
        ],
        blueprint: 'Set Light Color',
        gotcha: 'With Lumen enabled, changing a light\'s color automatically tints bounced indirect lighting across nearby walls and floors.',
        snippetTitle: 'Switch room lighting to red alert mode',
        snippet: `void AAlarmLight::SetAlertMode(bool bAlert)
{
    LightComp->SetLightColor(bAlert ? FLinearColor(1.f, 0.08f, 0.05f) : FLinearColor(0.95f, 0.97f, 1.f));
}`,
      },
      {
        name: 'SetTemperature',
        signature: 'void SetTemperature(float NewTemperature)',
        summary: 'Sets physically-based Kelvin color temperature (requires bUseTemperature = true) — e.g. 1900K candlelight, 3200K tungsten, 6500K daylight.',
        params: [
          ['NewTemperature', 'Color temperature in Kelvin (typical range 1700–12000).'],
        ],
        blueprint: 'Set Temperature',
        gotcha: 'Enable bUseTemperature = true on the light component, otherwise SetTemperature has no visible effect.',
        snippetTitle: 'Shift sunlight from warm sunrise to cool midday',
        snippet: `SunLightComp->SetUseTemperature(true);
SunLightComp->SetTemperature(FMath::Lerp(2800.f, 6200.f, NoonAlpha));`,
      },
      {
        name: 'SetCastShadows',
        signature: 'void SetCastShadows(bool bNewValue)',
        summary: 'Toggles shadow casting on or off dynamically (useful for performance scaling or non-essential fill lights).',
        params: [
          ['bNewValue', 'True to cast shadows; false to disable shadow maps for this light.'],
        ],
        blueprint: 'Set Cast Shadows',
        gotcha: 'Turning off CastShadows on small accent/fill lights is one of the highest-impact GPU optimizations with Virtual Shadow Maps.',
        snippetTitle: 'Disable shadow casting on distant decorative lamps',
        snippet: `AccentLightComp->SetCastShadows(bIsNearPlayer);`,
      },
    ],
  },
  {
    name: 'UWorldSubsystem',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Subsystems/WorldSubsystem.h',
    kind: 'UObject class',
    inherits: ['USubsystem', 'UObject'],
    children: [],
    oneLiner: 'Auto-instantiated per-World manager singleton (no placing manager actors in levels!) whose lifetime matches the current UWorld.',
    overview: 'UWorldSubsystem eliminates the old anti-pattern of dropping invisible "Manager" Actors into every level. Unreal automatically creates one instance of your UWorldSubsystem subclass for every UWorld and destroys it when the level unloads. If you also need per-frame Tick(), inherit from UTickableWorldSubsystem.',
    whenToUse: 'Use UWorldSubsystem for level-scoped managers: projectile/VFX object pools, combat director/encounter trackers, spatial grids, weather controllers, or enemy registries. Use UGameInstanceSubsystem if the manager must survive level transitions.',
    properties: [],
    lifecycle: [
      { name: 'ShouldCreateSubsystem(UObject* Outer)', desc: 'Return false on world types where this manager should not exist (e.g. Editor Preview worlds or dedicated servers).' },
      { name: 'Initialize(FSubsystemCollectionBase& Collection) / Deinitialize()', desc: 'Runs when the World is created and torn down.' },
      { name: 'OnWorldBeginPlay(UWorld& InWorld)', desc: 'Runs right when actors BeginPlay in the world.' },
    ],
    functions: [
      {
        name: 'GetSubsystem<T> (on UWorld)',
        signature: 'template <typename TSubsystemClass> TSubsystemClass* GetSubsystem() const',
        summary: 'Retrieves your UWorldSubsystem instance from any Actor or Component via GetWorld()->GetSubsystem<UMyWorldSubsystem>().',
        params: [],
        blueprint: 'Get World Subsystem (auto-generated node per subclass)',
        gotcha: 'Always guard GetWorld() != nullptr (and check the returned subsystem pointer if ShouldCreateSubsystem can return false).',
        snippetTitle: 'Register an enemy with a per-world Combat Director subsystem',
        snippet: `void AEnemyCharacter::BeginPlay()
{
    Super::BeginPlay();
    if (UCombatDirectorSubsystem* Director = GetWorld()->GetSubsystem<UCombatDirectorSubsystem>())
    {
        Director->RegisterEnemy(this);
    }
}`,
      },
      {
        name: 'ShouldCreateSubsystem',
        signature: 'virtual bool ShouldCreateSubsystem(UObject* Outer) const override',
        summary: 'Filters which UWorlds instantiate your subsystem (for example, skipping Editor preview worlds or client-only worlds).',
        params: [
          ['Outer', 'The UWorld* being created.'],
        ],
        blueprint: 'C++ Override',
        gotcha: 'Always check Super::ShouldCreateSubsystem(Outer) first so Blueprint/subclass overrides are respected.',
        snippetTitle: 'Only create a Gameplay Director in Game and PIE worlds',
        snippet: `bool UCombatDirectorSubsystem::ShouldCreateSubsystem(UObject* Outer) const
{
    if (!Super::ShouldCreateSubsystem(Outer)) return false;
    const UWorld* World = Cast<UWorld>(Outer);
    return World && World->IsGameWorld();
}`,
      },
      {
        name: 'Initialize / Deinitialize',
        signature: 'virtual void Initialize(FSubsystemCollectionBase& Collection) override',
        summary: 'Sets up internal arrays, pools, or dependencies (use Collection.InitializeDependency<UOtherSubsystem>() if ordering matters) and cleans up in Deinitialize().',
        params: [
          ['Collection', 'Subsystem collection for declaring initialization dependencies.'],
        ],
        blueprint: 'C++ Override',
        gotcha: 'Clear any raw pointers or delegates in Deinitialize() so nothing leaks across PIE sessions.',
        snippetTitle: 'Initialize and clean up a projectile pool subsystem',
        snippet: `void UProjectilePoolSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    InactivePool.Reserve(64);
}
void UProjectilePoolSubsystem::Deinitialize()
{
    InactivePool.Empty();
    Super::Deinitialize();
}`,
      },
      {
        name: 'OnWorldBeginPlay',
        signature: 'virtual void OnWorldBeginPlay(UWorld& InWorld) override',
        summary: 'Runs once the level\'s GameMode and placed Actors begin play — safer than Initialize() for querying level Actors or starting timers.',
        params: [
          ['InWorld', 'Reference to the active UWorld.'],
        ],
        blueprint: 'C++ Override',
        gotcha: 'Initialize() runs very early (before Actors BeginPlay); wait for OnWorldBeginPlay() if you need to scan level actors or start world timers.',
        snippetTitle: 'Kick off an ambient wave timer on World BeginPlay',
        snippet: `void UCombatDirectorSubsystem::OnWorldBeginPlay(UWorld& InWorld)
{
    Super::OnWorldBeginPlay(InWorld);
    InWorld.GetTimerManager().SetTimer(WaveTimer, this, &UCombatDirectorSubsystem::EvaluateWaves, 2.0f, true);
}`,
      },
    ],
  },
  {
    name: 'UNetDriver',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/NetDriver.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Low-level networking transport manager that owns client/server UNetConnections, drives actor replication, and handles packet bandwidth.',
    overview: 'UNetDriver sits beneath UWorld\'s multiplayer layer (IpNetDriver for UDP sockets, NetDriverEOSBase for Epic Online Services P2P relay). Most gameplay code uses UPROPERTY(Replicated) and RPCs, but inspecting GetWorld()->GetNetDriver() is essential when diagnosing connection count, ping, server authority, replication frequency, or custom network failures.',
    whenToUse: 'Query UNetDriver for multiplayer diagnostics, iterating connected ClientConnections on a server, checking whether a world is networked, or configuring Iris / Replication Graph drivers.',
    properties: [
      { name: 'ServerConnection', type: 'TObjectPtr<UNetConnection>', desc: 'On a client, the single connection to the game server (nullptr on servers).' },
      { name: 'ClientConnections', type: 'TArray<TObjectPtr<UNetConnection>>', desc: 'On a server, all currently connected remote client connections.' },
      { name: 'NetServerMaxTickRate', type: 'int32', desc: 'Maximum replication updates per second on the server (e.g. 30 or 60 Hz).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'IsServer',
        signature: 'bool IsServer() const',
        summary: 'Returns true if this NetDriver is acting as a Dedicated Server or Listen Server (i.e. ServerConnection == nullptr).',
        params: [],
        blueprint: 'Has Authority / Is Server',
        gotcha: 'In standalone single-player, GetWorld()->GetNetDriver() is nullptr — always null-check NetDriver first.',
        snippetTitle: 'Count connected remote clients on a server',
        snippet: `if (UNetDriver* NetDriver = GetWorld()->GetNetDriver())
{
    if (NetDriver->IsServer())
    {
        const int32 RemoteClients = NetDriver->ClientConnections.Num();
        UE_LOG(LogTemp, Log, TEXT("Connected remote clients: %d"), RemoteClients);
    }
}`,
      },
      {
        name: 'GetNetMode',
        signature: 'ENetMode GetNetMode() const',
        summary: 'Returns the active network mode (NM_DedicatedServer, NM_ListenServer, NM_Client, or NM_Standalone).',
        params: [],
        blueprint: 'Get Net Mode',
        gotcha: 'For everyday Actor code, GetWorld()->GetNetMode() or HasAuthority() is simpler and works even when NetDriver is null.',
        snippetTitle: 'Log the active NetDriver class and NetMode',
        snippet: `if (UNetDriver* NetDriver = GetWorld()->GetNetDriver())
{
    UE_LOG(LogTemp, Log, TEXT("Driver: %s | Mode: %d"), *NetDriver->GetClass()->GetName(), (int32)NetDriver->GetNetMode());
}`,
      },
      {
        name: 'ForceNetUpdate (on AActor)',
        signature: 'void ForceNetUpdate()',
        summary: 'Tells the active UNetDriver to replicate this Actor on the very next network tick instead of waiting for its normal NetUpdateFrequency interval.',
        params: [],
        blueprint: 'Force Net Update',
        gotcha: 'Call ForceNetUpdate() on critical state flips (door opened, boss phase changed, pickup collected) so low-frequency actors feel instant.',
        snippetTitle: 'Replicate a chest opening immediately to all clients',
        snippet: `void ALootChest::ServerOpenChest()
{
    if (HasAuthority())
    {
        bIsOpen = true;
        ForceNetUpdate();
    }
}`,
      },
      {
        name: 'GetElapsedTime',
        signature: 'double GetElapsedTime() const',
        summary: 'Returns the NetDriver\'s elapsed time in seconds since it started, useful for connection timeout diagnostics and bandwidth metrics.',
        params: [],
        blueprint: 'C++ Networking Diagnostics',
        gotcha: 'Use AGameStateBase::GetServerWorldTimeSeconds() for synchronized gameplay timestamps across clients rather than NetDriver elapsed time.',
        snippetTitle: 'Inspect NetDriver uptime and active connection count',
        snippet: `if (UNetDriver* ND = GetWorld()->GetNetDriver())
{
    UE_LOG(LogTemp, Verbose, TEXT("NetDriver uptime: %.1fs, Clients: %d"), ND->GetElapsedTime(), ND->ClientConnections.Num());
}`,
      },
    ],
  },
  {
    name: 'APlayerCameraManager',
    category: 'Systems, Rendering & Net',
    categoryId: 'systems-rendering-net',
    accent: 'blue',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Camera/PlayerCameraManager.h',
    kind: 'AActor class',
    inherits: ['AActor', 'UObject'],
    children: [],
    oneLiner: 'Per-player camera director owned by APlayerController that computes final view POV, blends between cameras, runs camera shakes, and fades the screen.',
    overview: 'Every local APlayerController automatically spawns an APlayerCameraManager (accessible via PC->PlayerCameraManager). It is the single source of truth for the player\'s final eye position, rotation, and FOV — and the cleanest place to trigger screen fades, camera shakes, pitch limits, and smooth camera blends.',
    whenToUse: 'Use APlayerCameraManager for screen fades (fade to black on respawn/teleport), camera shakes (explosions, weapon recoil), reading exact camera world location/rotation for aiming traces, and clamping look pitch (ViewPitchMin / ViewPitchMax).',
    properties: [
      { name: 'ViewPitchMin / ViewPitchMax', type: 'float', desc: 'Vertical look angle clamps in degrees (defaults -89.9° to +89.9°).' },
      { name: 'DefaultFOV', type: 'float', desc: 'Default horizontal Field of View in degrees (typically 90°).' },
    ],
    lifecycle: [
      { name: 'UpdateViewTarget(FTViewTarget& OutVT, float DeltaTime)', desc: 'Computes the final camera POV every frame.' },
    ],
    functions: [
      {
        name: 'StartCameraFade',
        signature: 'virtual void StartCameraFade(float FromAlpha, float ToAlpha, float Duration, FLinearColor Color, bool bShouldFadeAudio = false, bool bHoldWhenFinished = false)',
        summary: 'Smoothly fades the player\'s screen to or from a solid color (typically black) over Duration seconds, optionally fading audio too.',
        params: [
          ['FromAlpha / ToAlpha', 'Start and end opacity (0.0 = clear, 1.0 = fully opaque).'],
          ['Duration', 'Fade length in seconds.'],
          ['Color', 'Fade color (usually FLinearColor::Black).'],
          ['bShouldFadeAudio', 'Also fades game audio volume when true.'],
          ['bHoldWhenFinished', 'Keeps the screen black at the end instead of snapping back to clear.'],
        ],
        blueprint: 'Start Camera Fade',
        gotcha: 'Set bHoldWhenFinished = true when fading to black before a teleport or level load, then call StartCameraFade(1.f, 0.f, ...) to fade back in.',
        snippetTitle: 'Fade to black on player death and hold until respawn',
        snippet: `if (APlayerController* PC = GetController<APlayerController>())
{
    if (PC->PlayerCameraManager)
    {
        PC->PlayerCameraManager->StartCameraFade(0.f, 1.f, 0.6f, FLinearColor::Black, true, /*bHoldWhenFinished=*/true);
    }
}`,
      },
      {
        name: 'StartCameraShake',
        signature: 'virtual UCameraShakeBase* StartCameraShake(TSubclassOf<UCameraShakeBase> ShakeClass, float Scale = 1.f, ECameraShakePlaySpace PlaySpace = ECameraShakePlaySpace::CameraLocal, FRotator UserPlaySpaceRot = FRotator::ZeroRotator)',
        summary: 'Plays a UCameraShakeBase asset (Perlin noise, wave oscillator, or sequence shake) scaled by intensity.',
        params: [
          ['ShakeClass', 'Blueprint subclass of UCameraShakeBase.'],
          ['Scale', 'Intensity multiplier (e.g. scaled by distance from an explosion).'],
          ['PlaySpace', 'CameraLocal (default), World, or UserDefined.'],
        ],
        blueprint: 'Start Camera Shake',
        gotcha: 'Check PC->IsLocalController() and PlayerCameraManager != nullptr — dedicated servers have no local camera manager.',
        snippetTitle: 'Trigger a camera shake when firing a heavy shotgun',
        snippet: `if (APlayerController* PC = GetController<APlayerController>())
{
    if (PC->PlayerCameraManager && FireShakeClass)
    {
        PC->PlayerCameraManager->StartCameraShake(FireShakeClass, /*Scale=*/1.0f);
    }
}`,
      },
      {
        name: 'GetCameraLocation / GetCameraRotation',
        signature: 'virtual FVector GetCameraLocation() const',
        summary: 'Returns the exact final rendered camera world position and rotation (including spring-arm collision, shakes, and blends).',
        params: [],
        blueprint: 'Get Camera Location / Get Camera Rotation',
        gotcha: 'Use GetCameraLocation() + GetCameraRotation().Vector() as the start/direction for first- and third-person aiming line traces.',
        snippetTitle: 'Run a crosshair aim trace from the active camera POV',
        snippet: `const FVector Start = PC->PlayerCameraManager->GetCameraLocation();
const FVector End = Start + PC->PlayerCameraManager->GetCameraRotation().Vector() * 10000.f;
FHitResult Hit;
GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility);`,
      },
      {
        name: 'SetFOV / UnlockFOV',
        signature: 'virtual void SetFOV(float NewFOV)',
        summary: 'Locks the camera Field of View to a specific angle (for example, zooming in for ADS or sniper scopes) until UnlockFOV() restores the default.',
        params: [
          ['NewFOV', 'Horizontal Field of View in degrees (e.g. 55.f for ADS zoom).'],
        ],
        blueprint: 'Set FOV / Unlock FOV',
        gotcha: 'For smooth ADS zoom transitions, interpolate a float toward your target FOV each frame or adjust your UCameraComponent::FieldOfView.',
        snippetTitle: 'Zoom in FOV while aiming down sights',
        snippet: `PC->PlayerCameraManager->SetFOV(bAiming ? 60.f : 90.f);`,
      },
    ],
  },
];
