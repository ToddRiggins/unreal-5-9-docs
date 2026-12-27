// Wave 1 — Input & Data (5 classes)
export const INPUT_DATA = [
  {
    name: 'UEnhancedInputComponent',
    category: 'Input & Data',
    categoryId: 'input-data',
    accent: 'pink',
    module: 'EnhancedInput',
    buildCs: 'EnhancedInput',
    include: 'EnhancedInputComponent.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UActorComponent'],
    children: [],
    oneLiner: 'Binds UInputAction assets to your C++ handler functions inside SetupPlayerInputComponent().',
    overview: 'UEnhancedInputComponent replaces the legacy Action/Axis input bindings. In your Pawn or PlayerController, cast the provided UInputComponent to UEnhancedInputComponent and call BindAction() to receive strongly typed FInputActionValue callbacks for Started, Triggered, Ongoing, Canceled, and Completed events.',
    whenToUse: 'Use UEnhancedInputComponent in SetupPlayerInputComponent() on every player-controlled Pawn/Character or PlayerController. Remember to add "EnhancedInput" to PublicDependencyModuleNames in your Build.cs.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'BindAction',
        signature: 'template<class UserClass, typename FuncType> FEnhancedInputActionEventBinding& BindAction(const UInputAction* Action, ETriggerEvent TriggerEvent, UserClass* Object, FuncType Func)',
        summary: 'Connects a UInputAction asset and trigger state (Started, Triggered, Completed) to a C++ member function.',
        params: [
          ['Action', 'Pointer to your UInputAction asset (usually a UPROPERTY assigned in Blueprint).'],
          ['TriggerEvent', 'Started (pressed), Triggered (held/axis), Completed (released), or Canceled.'],
          ['Object, Func', 'this and your handler method taking (const FInputActionValue& Value) or ().'],
        ],
        blueprint: 'EnhancedInputAction <ActionName> event node',
        snippetTitle: 'Bind Move, Look, and Jump in SetupPlayerInputComponent',
        snippet: `void AHeroCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        EIC->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AHeroCharacter::Move);
        EIC->BindAction(LookAction, ETriggerEvent::Triggered, this, &AHeroCharacter::Look);
        EIC->BindAction(JumpAction, ETriggerEvent::Started, this, &ACharacter::Jump);
        EIC->BindAction(JumpAction, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
    }
}`,
      },
      {
        name: 'BindActionValue',
        signature: 'FEnhancedInputActionValueBinding& BindActionValue(const UInputAction* Action)',
        summary: 'Lets you poll an Input Action\'s current value on demand without registering a callback function.',
        params: [
          ['Action', 'The UInputAction to track.'],
        ],
        blueprint: 'Get <ActionName> Action Value',
        snippetTitle: 'Bind an action for on-demand polling',
        snippet: `const FEnhancedInputActionValueBinding& ThrottleVal = EIC->BindActionValue(ThrottleAction);`,
      },
      {
        name: 'RemoveBindingByHandle',
        signature: 'bool RemoveBindingByHandle(const uint32 Handle)',
        summary: 'Unbinds a single action binding cleanly using the handle returned by BindAction().GetHandle().',
        params: [
          ['Handle', 'uint32 handle saved when calling BindAction().GetHandle().'],
        ],
        blueprint: 'N/A (C++ dynamic binding cleanup)',
        snippetTitle: 'Dynamically unbind a temporary minigame input',
        snippet: `EIC->RemoveBindingByHandle(LockpickBindingHandle);`,
      },
      {
        name: 'ClearActionBindings',
        signature: 'void ClearActionBindings()',
        summary: 'Removes all Enhanced Input action bindings from this component (useful before re-binding for a different control scheme).',
        params: [],
        blueprint: 'N/A (C++ runtime reset)',
        snippetTitle: 'Reset all bindings before applying a custom control layout',
        snippet: `EIC->ClearActionBindings();`,
      },
    ],
    relatedGuides: [
      { title: 'Enhanced Input', slug: 'gameplay/enhanced-input' },
      { title: 'Blueprint ↔ C++ Pattern Cookbook', slug: 'gameplay/blueprint-cpp-cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UEnhancedInputComponent?application_version=5.9',
  },
  {
    name: 'UEnhancedInputLocalPlayerSubsystem',
    category: 'Input & Data',
    categoryId: 'input-data',
    accent: 'pink',
    module: 'EnhancedInput',
    buildCs: 'EnhancedInput',
    include: 'EnhancedInputSubsystems.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Per-local-player subsystem that adds, removes, and prioritizes Input Mapping Contexts (OnFoot, Vehicle, UI).',
    overview: 'UEnhancedInputLocalPlayerSubsystem is where you activate UInputMappingContext assets for a player. Because contexts have integer priorities, you can stack a "Vehicle" context (priority 1) on top of "Default" (priority 0) when the player enters a car, then remove it when they step out.',
    whenToUse: 'Call ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()) in BeginPlay or AcknowledgePossession to register your Input Mapping Contexts.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AddMappingContext',
        signature: 'virtual void AddMappingContext(const UInputMappingContext* MappingContext, int32 Priority, const FModifyContextOptions& Options = FModifyContextOptions())',
        summary: 'Activates an Input Mapping Context for this local player. Higher Priority values win when two contexts bind the same key.',
        params: [
          ['MappingContext', 'The UInputMappingContext asset to enable.'],
          ['Priority', 'Integer priority (0 = base gameplay, 1 = vehicle/combat override, 2 = menu).'],
        ],
        blueprint: 'Add Mapping Context',
        gotcha: 'Always check GetLocalPlayer() — on dedicated servers or remote proxies, LocalPlayer is null.',
        snippetTitle: 'Activate the default gameplay Input Mapping Context on BeginPlay',
        snippet: `if (APlayerController* PC = Cast<APlayerController>(GetController()))
{
    if (auto* Subsystem = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
    {
        Subsystem->AddMappingContext(DefaultMappingContext, /*Priority=*/0);
    }
}`,
      },
      {
        name: 'RemoveMappingContext',
        signature: 'virtual void RemoveMappingContext(const UInputMappingContext* MappingContext, const FModifyContextOptions& Options = FModifyContextOptions())',
        summary: 'Deactivates a previously added Input Mapping Context (e.g. exiting a vehicle or closing an inventory screen).',
        params: [
          ['MappingContext', 'The UInputMappingContext asset to remove.'],
        ],
        blueprint: 'Remove Mapping Context',
        snippetTitle: 'Remove the Driving context when stepping out of a car',
        snippet: `Subsystem->RemoveMappingContext(DrivingMappingContext);`,
      },
      {
        name: 'ClearAllMappings',
        signature: 'virtual void ClearAllMappings()',
        summary: 'Removes every active mapping context for this player before switching to a totally different mode (like a main menu or cutscene).',
        params: [],
        blueprint: 'Clear All Mappings',
        snippetTitle: 'Clear gameplay contexts when entering a full-screen cutscene',
        snippet: `Subsystem->ClearAllMappings();
Subsystem->AddMappingContext(CutsceneSkipContext, 0);`,
      },
      {
        name: 'HasMappingContext',
        signature: 'bool HasMappingContext(const UInputMappingContext* MappingContext) const',
        summary: 'Returns true if the given Input Mapping Context is currently active on this local player.',
        params: [
          ['MappingContext', 'Context asset to check.'],
        ],
        blueprint: 'Has Mapping Context',
        snippetTitle: 'Avoid duplicate work by checking if a context is active',
        snippet: `if (!Subsystem->HasMappingContext(AimingContext))
{
    Subsystem->AddMappingContext(AimingContext, 1);
}`,
      },
    ],
    relatedGuides: [
      { title: 'Enhanced Input', slug: 'gameplay/enhanced-input' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UEnhancedInputLocalPlayerSubsystem?application_version=5.9',
  },
  {
    name: 'UInputAction',
    category: 'Input & Data',
    categoryId: 'input-data',
    accent: 'pink',
    module: 'EnhancedInput',
    buildCs: 'EnhancedInput',
    include: 'InputAction.h',
    kind: 'UObject class',
    inherits: ['UObject', 'UDataAsset'],
    children: [],
    oneLiner: 'Data asset representing an abstract player intent (Jump, Move, Fire, Interact) independent of physical keys.',
    overview: 'A UInputAction defines WHAT the player is trying to do and what value type it produces (Digital bool, 1D Axis float, 2D Axis FVector2D, or 3D Axis FVector) — never which physical button triggers it. Physical key bindings live in UInputMappingContext so keyboard, gamepad, and rebinding all work seamlessly.',
    whenToUse: 'Create one UInputAction asset per player intent (IA_Move, IA_Look, IA_Jump, IA_Fire, IA_Interact) and expose UPROPERTY(EditDefaultsOnly) TObjectPtr<UInputAction> references on your Character or Controller.',
    properties: [
      { name: 'ValueType', type: 'EInputActionValueType', desc: 'Boolean (button), Axis1D (trigger), Axis2D (WASD/stick), or Axis3D (6-DOF flight).' },
      { name: 'Triggers', type: 'TArray<TObjectPtr<UInputTrigger>>', desc: 'Default triggers such as Pressed, Hold, Tap, or Pulse.' },
      { name: 'Modifiers', type: 'TArray<TObjectPtr<UInputModifier>>', desc: 'Default modifiers such as DeadZone, Scalar, or Smooth.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'FInputActionValue::Get<T>',
        signature: 'template<typename T> T Get() const',
        summary: 'Extracts the typed value inside your Bound Action callback (bool, float, FVector2D, or FVector matching ValueType).',
        params: [
          ['T', 'bool, float, FVector2D, or FVector matching the UInputAction\'s ValueType.'],
        ],
        blueprint: 'Action Value pin on EnhancedInputAction node',
        snippetTitle: 'Read a 2D Move vector from FInputActionValue',
        snippet: `void AHeroCharacter::Move(const FInputActionValue& Value)
{
    const FVector2D MoveVec = Value.Get<FVector2D>();
    const FRotator YawRot(0.f, GetControlRotation().Yaw, 0.f);
    AddMovementInput(FRotationMatrix(YawRot).GetUnitAxis(EAxis::X), MoveVec.Y);
    AddMovementInput(FRotationMatrix(YawRot).GetUnitAxis(EAxis::Y), MoveVec.X);
}`,
      },
      {
        name: 'ValueType inspection',
        signature: 'EInputActionValueType ValueType',
        summary: 'Configured in the Input Action asset editor; controls how FInputActionValue interprets raw hardware input.',
        params: [],
        blueprint: 'Value Type dropdown in Input Action asset',
        snippetTitle: 'Expose UInputAction slots cleanly in your Character header',
        snippet: `UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Input")
TObjectPtr<UInputAction> MoveAction;

UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Input")
TObjectPtr<UInputAction> JumpAction;`,
      },
      {
        name: 'bConsumeInput',
        signature: 'bool bConsumeInput',
        summary: 'When true (default), blocks lower-priority mapping contexts from also receiving the same key press.',
        params: [],
        blueprint: 'Consume Input checkbox',
        snippetTitle: 'Allow a shared debug action without eating gameplay input',
        snippet: `// Set bConsumeInput = false in the IA_DebugOverlay asset so gameplay keys pass through.`,
      },
      {
        name: 'bTriggerWhenPaused',
        signature: 'bool bTriggerWhenPaused',
        summary: 'Enable this on your IA_Pause / IA_MenuBack Input Action so players can unpause while the game is paused!',
        params: [],
        blueprint: 'Trigger When Paused checkbox',
        gotcha: 'Forgetting to enable Trigger When Paused on IA_Pause is the #1 reason players get stuck on a pause screen!',
        snippetTitle: 'Unpause cleanly from an IA_Pause action with bTriggerWhenPaused = true',
        snippet: `void AMyPlayerController::TogglePause()
{
    SetPause(!IsPaused());
}`,
      },
    ],
    relatedGuides: [
      { title: 'Enhanced Input', slug: 'gameplay/enhanced-input' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UInputAction?application_version=5.9',
  },
  {
    name: 'UDataAsset',
    category: 'Input & Data',
    categoryId: 'input-data',
    accent: 'pink',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/DataAsset.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: ['UInputAction'],
    oneLiner: 'Reusable content-browser asset holding read-only game configuration (weapon stats, item definitions, enemy profiles).',
    overview: 'UDataAsset (and its Asset-Manager-friendly sibling UPrimaryDataAsset) is Unreal\'s equivalent of Unity\'s ScriptableObject or Godot\'s custom Resource. Define a C++ subclass with UPROPERTY fields once, and designers can create dozens of weapon, spell, or character config assets right in the Content Browser — zero code duplication and tiny memory footprint.',
    whenToUse: 'Use UDataAsset / UPrimaryDataAsset when each item/weapon/enemy benefits from being its own Content Browser asset with soft references, custom sub-objects, or inheritance. Use UDataTable when you want hundreds of flat spreadsheet-style rows imported from CSV or JSON.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Subclassing UPrimaryDataAsset',
        signature: 'UCLASS(BlueprintType) class UWeaponDataAsset : public UPrimaryDataAsset',
        summary: 'Inherit from UPrimaryDataAsset (a UDataAsset subclass) so your data assets also work with the Asset Manager for async loading.',
        params: [],
        blueprint: 'Miscellaneous → Data Asset in Content Browser',
        snippetTitle: 'Define a clean WeaponDataAsset in C++',
        snippet: `UCLASS(BlueprintType)
class UWeaponDataAsset : public UPrimaryDataAsset
{
    GENERATED_BODY()
public:
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) FText DisplayName;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float BaseDamage = 25.f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float FireRate = 0.15f;
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) TSoftObjectPtr<USoundBase> FireSound;
};`,
      },
      {
        name: 'GetPrimaryAssetId',
        signature: 'virtual FPrimaryAssetId GetPrimaryAssetId() const override',
        summary: 'Returns the unique (AssetType, AssetName) pair used by UAssetManager to asynchronously load/unload data assets by ID.',
        params: [],
        blueprint: 'Get Primary Asset Id',
        snippetTitle: 'Identify a weapon asset cleanly for the Asset Manager',
        snippet: `FPrimaryAssetId UWeaponDataAsset::GetPrimaryAssetId() const
{
    return FPrimaryAssetId(TEXT("Weapon"), GetFName());
}`,
      },
      {
        name: 'Referencing a DataAsset on an Actor',
        signature: 'UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) TObjectPtr<UWeaponDataAsset> WeaponData;',
        summary: 'Share one immutable UDataAsset across 100 spawned actors instead of duplicating stats on every instance.',
        params: [],
        blueprint: 'Data Asset variable on Blueprint Actor',
        snippetTitle: 'Read shared weapon stats directly from a UDataAsset',
        snippet: `if (WeaponData)
{
    ApplyDamage(Target, WeaponData->BaseDamage);
}`,
      },
      {
        name: 'LoadSynchronous (on TSoftObjectPtr fields)',
        signature: 'T* TSoftObjectPtr<T>::LoadSynchronous() const',
        summary: 'Use TSoftObjectPtr inside DataAssets for heavy meshes/sounds so referencing a DataAsset does not force-load every texture at startup.',
        params: [],
        blueprint: 'Resolve Soft Reference / Async Load Asset',
        snippetTitle: 'Load a soft-referenced sound from a DataAsset when needed',
        snippet: `if (USoundBase* Sound = WeaponData->FireSound.LoadSynchronous())
{
    UGameplayStatics::PlaySoundAtLocation(this, Sound, GetActorLocation());
}`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UDataAsset?application_version=5.9',
  },
  {
    name: 'UDataTable',
    category: 'Input & Data',
    categoryId: 'input-data',
    accent: 'pink',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Engine/DataTable.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Spreadsheet-style lookup table of FTableRowBase structs, importable from CSV or JSON.',
    overview: 'UDataTable stores a keyed dictionary of rows (FName → FTableRowBase struct). Designers can edit rows inside Unreal\'s table editor or re-import directly from Excel/Google Sheets CSV and JSON files — making it ideal for RPG XP curves, loot drop tables, crafting recipes, and localization/balance sheets.',
    whenToUse: 'Use UDataTable for large flat tables of numbers and strings you want to balance in a spreadsheet (XP per level, item prices, crafting recipes). Use UDataAsset when each entry is a rich standalone asset with custom logic or nested sub-objects.',
    properties: [
      { name: 'RowStruct', type: 'TObjectPtr<const UScriptStruct>', desc: 'The FTableRowBase-derived USTRUCT defining the columns of every row.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'FindRow<T>',
        signature: 'template <class T> T* FindRow(FName RowName, const TCHAR* ContextString, bool bWarnIfRowMissing = true) const',
        summary: 'Looks up a single row by its FName key and returns a typed pointer to your FTableRowBase struct (or nullptr if not found).',
        params: [
          ['RowName', 'Exact row key (e.g. TEXT("Sword_Iron")).'],
          ['ContextString', 'Short label logged if the row is missing (e.g. TEXT("ItemLookup")).'],
          ['bWarnIfRowMissing', 'Log a warning when RowName does not exist.'],
        ],
        blueprint: 'Get Data Table Row',
        snippetTitle: 'Look up an item\'s price and icon from a DataTable',
        snippet: `if (const FItemRow* Row = ItemTable->FindRow<FItemRow>(TEXT("Potion_Health"), TEXT("ShopLookup")))
{
    UE_LOG(LogTemp, Log, TEXT("%s costs %d gold"), *Row->DisplayName.ToString(), Row->GoldCost);
}`,
      },
      {
        name: 'GetAllRows<T>',
        signature: 'template <class T> void GetAllRows(const TCHAR* ContextString, TArray<T*>& OutRowArray) const',
        summary: 'Fills an array with pointers to every row in the table (great for populating a crafting list or rolling weighted random loot).',
        params: [
          ['ContextString', 'Debug context string.'],
          ['OutRowArray', 'Output array of row pointers.'],
        ],
        blueprint: 'Get Data Table Row Names + Loop',
        snippetTitle: 'Collect all recipes the player can currently afford',
        snippet: `TArray<FRecipeRow*> AllRecipes;
RecipeTable->GetAllRows<FRecipeRow>(TEXT("CraftingUI"), AllRecipes);
for (const FRecipeRow* Recipe : AllRecipes)
{
    if (PlayerGold >= Recipe->Cost) UnlockableRecipes.Add(Recipe);
}`,
      },
      {
        name: 'GetRowNames',
        signature: 'TArray<FName> GetRowNames() const',
        summary: 'Returns every row key in the DataTable — handy for picking a random row or building dropdowns.',
        params: [],
        blueprint: 'Get Data Table Row Names',
        snippetTitle: 'Pick a random enemy row from an encounter table',
        snippet: `const TArray<FName> Names = EnemyTable->GetRowNames();
if (!Names.IsEmpty())
{
    const FName RandomKey = Names[FMath::RandRange(0, Names.Num() - 1)];
    const FEnemyRow* Chosen = EnemyTable->FindRow<FEnemyRow>(RandomKey, TEXT("RandomEncounter"));
}`,
      },
      {
        name: 'FTableRowBase struct definition',
        signature: 'USTRUCT(BlueprintType) struct FItemRow : public FTableRowBase',
        summary: 'Every DataTable row struct must inherit from FTableRowBase (defined in Engine/DataTable.h).',
        params: [],
        blueprint: 'Struct asset in Content Browser',
        snippetTitle: 'Declare a CSV-importable DataTable row struct in C++',
        snippet: `USTRUCT(BlueprintType)
struct FItemRow : public FTableRowBase
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadOnly) FText DisplayName;
    UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 GoldCost = 10;
    UPROPERTY(EditAnywhere, BlueprintReadOnly) float Weight = 1.0f;
};`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UDataTable?application_version=5.9',
  },
];
