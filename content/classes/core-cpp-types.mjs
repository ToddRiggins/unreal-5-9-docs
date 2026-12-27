// Wave 4 — Core C++ Containers, Strings & Smart Pointers (6 types)
export const CORE_CPP_TYPES = [
  {
    name: 'TArray',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Containers/Array.h',
    kind: 'Template class',
    inherits: [],
    children: [],
    oneLiner: 'Unreal\'s primary dynamic contiguous array (like std::vector or C# List<T>), fully supported by UPROPERTY reflection, GC, and network replication.',
    overview: 'TArray<ElementType> is the workhorse container of Unreal C++. Elements live contiguously in memory for fast cache-friendly iteration, and UPROPERTY() TArray<TObjectPtr<UMyObject>> arrays automatically keep UObjects alive during Garbage Collection. Supports Reserve(), Emplace(), FindByPredicate(), Sort(), and O(1) RemoveAtSwap() when order doesn\'t matter.',
    whenToUse: 'Use TArray as your default ordered collection for actors, inventory items, waypoints, mesh vertices, and replicated lists.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Reserve',
        signature: 'void Reserve(SizeType Number)',
        summary: 'Pre-allocates heap capacity for at least Number elements without constructing them, avoiding repeated reallocations in loops.',
        params: [
          ['Number', 'Expected number of elements.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Reserve() does NOT change Num() — you still call Add() or Emplace() to insert elements. Use SetNum() if you want default-constructed elements immediately.',
        snippetTitle: 'Pre-allocate a TArray before collecting nearby enemy actors',
        snippet: `TArray<AActor*> NearbyEnemies;
NearbyEnemies.Reserve(32);
for (AActor* Candidate : AllEnemies)
{
    if (FVector::DistSquared(Candidate->GetActorLocation(), Origin) <= RadiusSq)
    {
        NearbyEnemies.Add(Candidate);
    }
}`,
      },
      {
        name: 'Emplace',
        signature: 'SizeType Emplace(ArgsType&&... Args)',
        summary: 'Constructs a new element directly in-place at the end of the array, avoiding temporary copies.',
        params: [
          ['Args', 'Constructor arguments forwarded to ElementType.'],
        ],
        blueprint: 'Add (Array)',
        gotcha: 'For trivial types (int32, float, pointers), Add() and Emplace() compile to identical code; Emplace() shines for FString and larger structs.',
        snippetTitle: 'Construct struct entries in-place without temporary copies',
        snippet: `TArray<FInventorySlot> Slots;
Slots.Emplace(ItemId, Quantity, bIsEquipped);`,
      },
      {
        name: 'RemoveAtSwap',
        signature: 'void RemoveAtSwap(SizeType Index, EAllowShrinking AllowShrinking = EAllowShrinking::Default)',
        summary: 'Removes the element at Index in O(1) time by moving the last element into its slot.',
        params: [
          ['Index', 'Zero-based index to remove.'],
          ['AllowShrinking', 'Whether the array may shrink its backing allocation (pass EAllowShrinking::No in hot loops).'],
        ],
        blueprint: 'Remove Index',
        gotcha: 'Changes element order! Never use RemoveAtSwap() on sorted arrays or UI lists where visual order matters; iterate backwards when removing inside a loop.',
        snippetTitle: 'Remove expired projectiles in O(1) while iterating backwards',
        snippet: `for (int32 i = ActiveProjectiles.Num() - 1; i >= 0; --i)
{
    if (!IsValid(ActiveProjectiles[i]))
    {
        ActiveProjectiles.RemoveAtSwap(i, EAllowShrinking::No);
    }
}`,
      },
      {
        name: 'FindByPredicate',
        signature: 'ElementType* FindByPredicate(Predicate Pred)',
        summary: 'Returns a pointer to the first element matching a lambda predicate, or nullptr if none matched.',
        params: [
          ['Pred', 'Lambda returning bool for a matching element.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'The returned pointer becomes invalid if you later Add/Emplace/Remove elements on the TArray and trigger a reallocation.',
        snippetTitle: 'Find an inventory item by its FName ID using a lambda',
        snippet: `if (FInventorySlot* Found = Slots.FindByPredicate([TargetId](const FInventorySlot& S)
{
    return S.ItemId == TargetId;
}))
{
    Found->Quantity += 1;
}`,
      },
    ],
    related: ['FName', 'FText', 'TSharedPtr', 'TSoftObjectPtr'],
  },
  {
    name: 'FName',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'UObject/NameTypes.h',
    kind: 'Core C++ struct/class',
    inherits: [],
    children: [],
    oneLiner: 'Case-insensitive, globally pooled string identifier with O(1) integer comparison — used for bone names, socket names, material parameters, and DataTable row keys.',
    overview: 'FName stores a compact 8-byte index into Unreal\'s global FName table rather than duplicating characters on the heap. Comparing two FNames (A == B) is a single integer comparison instead of a character-by-character scan. Use FName for internal identifiers, FString for dynamic string manipulation, and FText for player-facing localized UI text.',
    whenToUse: 'Use FName for socket/bone names, material parameter names, DataTable row names, actor tags, and lookup keys in TMaps.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'IsNone',
        signature: 'bool IsNone() const',
        summary: 'Returns true if this FName is NAME_None (the empty/unset sentinel value).',
        params: [],
        blueprint: 'Equal (Name) == None',
        gotcha: 'Always check !SocketName.IsNone() instead of comparing against FName("") — IsNone() is faster and clearer.',
        snippetTitle: 'Attach a weapon only if a valid socket FName is configured',
        snippet: `static const FName HandSocketName(TEXT("WeaponSocket_R"));
if (!HandSocketName.IsNone() && GetMesh()->DoesSocketExist(HandSocketName))
{
    Weapon->AttachToComponent(GetMesh(), FAttachmentTransformRules::SnapToTargetNotIncludingScale, HandSocketName);
}`,
      },
      {
        name: 'ToString',
        signature: 'FString ToString() const',
        summary: 'Converts the FName to an FString for logging, debug display, or string formatting.',
        params: [],
        blueprint: 'Name to String',
        gotcha: 'Avoid calling ToString() inside tight per-frame loops — it allocates an FString every call. Compare FNames directly with ==.',
        snippetTitle: 'Log a DataTable row key cleanly',
        snippet: `UE_LOG(LogTemp, Log, TEXT("Loaded item row: %s"), *RowName.ToString());`,
      },
      {
        name: 'FastLess',
        signature: 'bool FastLess(const FName& Other) const',
        summary: 'Compares two FNames by their internal integer index for ultra-fast deterministic sorting/map ordering (not alphabetical).',
        params: [
          ['Other', 'Another FName to compare against.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'FastLess() is NOT alphabetical — use LexicalLess() if sorting names for human-readable UI.',
        snippetTitle: 'Use FNameFastLess for fast binary search over internal keys',
        snippet: `SortedKeys.Sort(FNameFastLess());`,
      },
    ],
    related: ['FText', 'TArray', 'UDataTable', 'FGameplayTag'],
  },
  {
    name: 'FText',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Internationalization/Text.h',
    kind: 'Core C++ class',
    inherits: [],
    children: [],
    oneLiner: 'Localization-ready player-facing text type supporting translation tables, pluralization, gender rules, and culture-aware number/date formatting.',
    overview: 'FText is the standard type for every string shown to players in UMG widgets, HUDs, item tooltips, subtitles, and error messages. Unlike FString, FText tracks localization namespaces/keys (via LOCTEXT / NSLOCTEXT or String Tables) and supports rich named-argument formatting (FText::Format) so translators can reorder words naturally in any language.',
    whenToUse: 'Use FText for ALL player-visible UI copy, tooltips, item names, quest descriptions, and localized notifications.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Format',
        signature: 'static FText Format(FTextFormat Fmt, const FFormatNamedArguments& InArguments)',
        summary: 'Formats a localized text pattern using named placeholders like {PlayerName} or {Damage} so translators can reorder clauses safely.',
        params: [
          ['Fmt', 'Localized FText pattern containing {ArgName} placeholders.'],
          ['InArguments', 'Map of named FFormatArgumentValue entries.'],
        ],
        blueprint: 'Format Text',
        gotcha: 'Prefer named placeholders ({Count} {Item}) over positional ({0} {1}) so localization teams understand each token\'s meaning.',
        snippetTitle: 'Format a localized damage-dealt combat log message',
        snippet: `FFormatNamedArguments Args;
Args.Add(TEXT("Target"), EnemyDisplayName);
Args.Add(TEXT("Damage"), FText::AsNumber(FMath::RoundToInt(DamageDealt)));

const FText Msg = FText::Format(
    NSLOCTEXT("Combat", "HitLog", "Hit {Target} for {Damage} damage!"), Args);
CombatLogTextBlock->SetText(Msg);`,
      },
      {
        name: 'AsNumber',
        signature: 'static FText AsNumber(int32 Val, const FNumberFormattingOptions* const Options = nullptr, const FInternationalization::FCulturePtr& TargetCulture = nullptr)',
        summary: 'Formats an integer or float with culture-appropriate thousand separators and decimal precision.',
        params: [
          ['Val', 'Numeric value to format.'],
          ['Options', 'Optional FNumberFormattingOptions controlling min/max fractional digits.'],
          ['TargetCulture', 'Optional culture override (defaults to active user culture).'],
        ],
        blueprint: 'To Text (Integer / Float)',
        gotcha: 'Set MaximumFractionalDigits = 1 on FNumberFormattingOptions for clean cooldown timers like "2.4s" without trailing zeros.',
        snippetTitle: 'Format a currency counter with automatic thousand separators',
        snippet: `GoldText->SetText(FText::AsNumber(PlayerGold));`,
      },
      {
        name: 'FromString',
        signature: 'static FText FromString(FString&& String)',
        summary: 'Wraps a dynamic non-localized FString (such as a player\'s gamer tag or server IP) into an FText for UI display.',
        params: [
          ['String', 'Runtime FString value.'],
        ],
        blueprint: 'To Text (String)',
        gotcha: 'FText::FromString() creates culture-invariant text that will NEVER be gathered for translation — only use it for dynamic user/runtime strings, never hardcoded UI labels.',
        snippetTitle: 'Display a player\'s custom username in a lobby widget',
        snippet: `PlayerNameLabel->SetText(FText::FromString(PlayerState->GetPlayerName()));`,
      },
      {
        name: 'IsEmpty',
        signature: 'bool IsEmpty() const',
        summary: 'Returns true if the text contains zero characters.',
        params: [],
        blueprint: 'Text Is Empty',
        gotcha: 'Use IsEmptyOrWhitespace() when validating user chat or character-name input fields.',
        snippetTitle: 'Hide a tooltip subtitle block when no flavor text is authored',
        snippet: `SubtitleBlock->SetVisibility(FlavorText.IsEmpty() ? ESlateVisibility::Collapsed : ESlateVisibility::Visible);`,
      },
    ],
    related: ['FName', 'UUserWidget', 'TArray'],
  },
  {
    name: 'TSharedPtr',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'Core',
    buildCs: 'Core',
    include: 'Templates/SharedPointer.h',
    kind: 'Template class',
    inherits: [],
    children: [],
    oneLiner: 'Reference-counted smart pointer for non-UObject C++ classes (Slate widgets, async tasks, FStreamableHandle, custom data models).',
    overview: 'TSharedPtr<ObjectType, Mode> automatically frees a heap-allocated plain C++ object when the last TSharedPtr referencing it is destroyed. It is the foundation of Slate UI (SWidget), FStreamableHandle, FEnvQueryResult, and custom C++ systems that do not inherit from UObject. NEVER wrap a UObject in TSharedPtr — UObjects are managed by Unreal\'s Garbage Collector (use TObjectPtr / TWeakObjectPtr instead).',
    whenToUse: 'Use TSharedPtr (constructed via MakeShared<T>()) for shared ownership of plain C++ structs/classes, Slate widgets, and async handles.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'MakeShared',
        signature: 'template<typename InObjectType, ESPMode InMode = ESPMode::ThreadSafe, typename... InArgTypes> TSharedRef<InObjectType, InMode> MakeShared(InArgTypes&&... Args)',
        summary: 'Allocates the object and its reference counter in a single contiguous heap allocation and returns a non-null TSharedRef (implicitly convertible to TSharedPtr).',
        params: [
          ['Args', 'Constructor arguments forwarded to InObjectType.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Always prefer MakeShared<FMyData>(...) over MakeShareable(new FMyData(...)) — it halves heap allocations and improves cache locality.',
        snippetTitle: 'Create a shared non-UObject dialogue state with MakeShared',
        snippet: `TSharedPtr<FDialogueSession> Session = MakeShared<FDialogueSession>(QuestId);
if (Session.IsValid())
{
    Session->AdvanceLine();
}`,
      },
      {
        name: 'IsValid',
        signature: 'bool IsValid() const',
        summary: 'Returns true if the TSharedPtr currently points to a valid object (non-null).',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Prefer IsValid() (or bool check) before dereferencing -> or * to avoid null-pointer crashes.',
        snippetTitle: 'Safely inspect a TSharedPtr<FStreamableHandle> before cancelling',
        snippet: `if (LoadHandle.IsValid() && LoadHandle->IsActive())
{
    LoadHandle->CancelHandle();
}`,
      },
      {
        name: 'Reset',
        signature: 'void Reset()',
        summary: 'Releases this pointer\'s reference, decrementing the ref count and destroying the object if it was the last owner.',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Watch out for circular TSharedPtr references (A owns B, B owns A) — break cycles by making back-references TWeakPtr<T>.',
        snippetTitle: 'Release a cached async load handle cleanly',
        snippet: `LoadHandle.Reset();`,
      },
    ],
    related: ['TSoftObjectPtr', 'TArray', 'FStreamableManager'],
  },
  {
    name: 'TSoftObjectPtr',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'UObject/SoftObjectPtr.h',
    kind: 'Template struct',
    inherits: [],
    children: [],
    oneLiner: 'Lazy asset reference that stores an asset path instead of hard-loading the mesh, texture, or sound into RAM until you explicitly load it.',
    overview: 'TSoftObjectPtr<T> is the #1 memory-optimization tool in Unreal Engine. A regular UPROPERTY() TObjectPtr<UStaticMesh> forces Unreal to load that mesh into memory the instant its owning Blueprint or DataTable loads. A TSoftObjectPtr<UStaticMesh> stores only the lightweight FSoftObjectPath until you stream it in asynchronously via UAssetManager / FStreamableManager (or synchronously via LoadSynchronous()).',
    whenToUse: 'Use TSoftObjectPtr in DataTables, PrimaryDataAssets, item catalogs, character skins, and quest rewards so your game does not load every asset in the project on boot.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Get',
        signature: 'T* Get() const',
        summary: 'Returns the UObject pointer ONLY if the asset is already loaded in memory, or nullptr if it is not loaded yet (never triggers disk I/O).',
        params: [],
        blueprint: 'Resolve Soft Reference',
        gotcha: 'Get() returning nullptr does NOT mean the reference is empty — check !IsNull() to see if an asset path is assigned and simply not loaded yet.',
        snippetTitle: 'Stream a soft-referenced weapon mesh asynchronously with FStreamableManager',
        snippet: `UPROPERTY(EditDefaultsOnly, Category = "Item")
TSoftObjectPtr<UStaticMesh> WeaponMeshAsset;

void AMyPickup::LoadWeaponMeshAsync()
{
    if (UStaticMesh* AlreadyLoaded = WeaponMeshAsset.Get())
    {
        MeshComp->SetStaticMesh(AlreadyLoaded);
        return;
    }
    if (!WeaponMeshAsset.IsNull())
    {
        FStreamableManager& Streamable = UAssetManager::GetStreamableManager();
        Streamable.RequestAsyncLoad(WeaponMeshAsset.ToSoftObjectPath(),
            FStreamableDelegate::CreateWeakLambda(this, [this]()
            {
                if (UStaticMesh* Loaded = WeaponMeshAsset.Get())
                {
                    MeshComp->SetStaticMesh(Loaded);
                }
            }));
    }
}`,
      },
      {
        name: 'LoadSynchronous',
        signature: 'T* LoadSynchronous() const',
        summary: 'Blocks the Game Thread until the asset is loaded from disk and returns the valid UObject pointer.',
        params: [],
        blueprint: 'Load Asset Blocking',
        gotcha: 'Avoid LoadSynchronous() during active gameplay — it causes frame hitches! Prefer RequestAsyncLoad() except in editor tools or loading screens.',
        snippetTitle: 'Load a small fallback icon synchronously during a loading screen',
        snippet: `UTexture2D* Icon = DefaultIconAsset.LoadSynchronous();`,
      },
      {
        name: 'ToSoftObjectPath',
        signature: 'const FSoftObjectPath& ToSoftObjectPath() const',
        summary: 'Returns the underlying FSoftObjectPath needed by FStreamableManager::RequestAsyncLoad().',
        params: [],
        blueprint: 'Conv_SoftObjectReferenceToSoftObjectPath',
        gotcha: 'Check !SoftPtr.IsNull() before passing ToSoftObjectPath() to RequestAsyncLoad().',
        snippetTitle: 'Batch-load an array of soft icon references',
        snippet: `TArray<FSoftObjectPath> Paths;
for (const TSoftObjectPtr<UTexture2D>& SoftTex : SkillIcons)
{
    if (!SoftTex.IsNull()) Paths.Add(SoftTex.ToSoftObjectPath());
}
UAssetManager::GetStreamableManager().RequestAsyncLoad(Paths, OnIconsReady);`,
      },
      {
        name: 'IsNull',
        signature: 'bool IsNull() const',
        summary: 'Returns true if no asset path has been assigned to this soft pointer.',
        params: [],
        blueprint: 'Is Valid Soft Object Reference',
        gotcha: 'Use !IsNull() to check whether a designer assigned an asset in the Details panel, and IsValid() to check whether it is currently loaded in RAM.',
        snippetTitle: 'Distinguish between unassigned vs unloaded soft assets',
        snippet: `if (!IconSoftPtr.IsNull() && !IconSoftPtr.IsValid())
{
    // Assigned in editor, not yet loaded in RAM
}`,
      },
    ],
    related: ['FStreamableManager', 'UAssetManager', 'TSubclassOf', 'TSharedPtr'],
  },
  {
    name: 'TSubclassOf',
    category: 'Core C++ Types & Smart Pointers',
    categoryId: 'core-cpp-types',
    accent: 'cyan',
    module: 'CoreUObject',
    buildCs: 'CoreUObject',
    include: 'Templates/SubclassOf.h',
    kind: 'Template class',
    inherits: [],
    children: [],
    oneLiner: 'Type-safe UClass* wrapper that restricts Details-panel dropdowns and C++ assignments to subclasses of a specific base class (e.g. TSubclassOf<AProjectile>).',
    overview: 'TSubclassOf<TClass> wraps a UClass* with compile-time and editor-time type safety. When exposed as a UPROPERTY(EditDefaultsOnly), the Unreal Editor Details panel automatically filters the class picker to show only TClass and its Blueprint/C++ subclasses — preventing designers from accidentally assigning a GameMode where a Projectile class is expected.',
    whenToUse: 'Use TSubclassOf<T> for every spawnable Actor class, Widget class, GameplayAbility class, DamageType class, or GameplayEffect class property.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Get',
        signature: 'UClass* Get() const',
        summary: 'Returns the stored UClass* (guaranteed to be a subclass of TClass, or nullptr if unset).',
        params: [],
        blueprint: 'Class Reference pin',
        gotcha: 'Always null-check a TSubclassOf property before passing it to SpawnActor() or CreateWidget() — an unassigned dropdown is nullptr!',
        snippetTitle: 'Spawn a designer-selected projectile Blueprint safely from C++',
        snippet: `UPROPERTY(EditDefaultsOnly, Category = "Combat")
TSubclassOf<AMyProjectile> ProjectileClass;

void AMyWeapon::Fire()
{
    if (!ProjectileClass) return;
    GetWorld()->SpawnActor<AMyProjectile>(ProjectileClass, MuzzleLoc, MuzzleRot);
}`,
      },
      {
        name: 'GetDefaultObject',
        signature: 'TClass* GetDefaultObject() const',
        summary: 'Returns the Class Default Object (CDO) typed as TClass* so you can read default stats (cost, icon, max health) without spawning an instance!',
        params: [],
        blueprint: 'Get Class Defaults',
        gotcha: 'NEVER mutate properties on a Class Default Object at runtime — treat the returned CDO as read-only!',
        snippetTitle: 'Read an enemy\'s default bounty reward from its CDO before spawning it',
        snippet: `if (const AMyEnemy* EnemyCDO = EnemyClass.GetDefaultObject())
{
    const int32 Bounty = EnemyCDO->DefaultBountyGold;
}`,
      },
    ],
    related: ['UClass', 'TSoftObjectPtr', 'UWorld', 'UUserWidget'],
  },
];
