// Wave 1 — Utility Libraries & Timers (4 classes)
export const UTILITIES = [
  {
    name: 'UGameplayStatics',
    category: 'Utility Libraries',
    categoryId: 'utility-libraries',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Kismet/GameplayStatics.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Unreal\'s Swiss-army-knife static helper library for sounds, damage, level loading, actors, save games, and time dilation.',
    overview: 'UGameplayStatics is a collection of static functions usable from both Blueprints and C++. Whenever you think "how do I quickly play a sound at a location, load another map, apply radial explosion damage, find all actors of a class, or slow down time?", the answer is almost always in UGameplayStatics.',
    whenToUse: 'Call UGameplayStatics static helpers from anywhere you have a WorldContextObject (usually "this" inside an Actor or Component). Avoid calling GetAllActorsOfClass inside Tick — cache the result or use a Subsystem registry instead.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'PlaySoundAtLocation / PlaySound2D',
        signature: 'static void PlaySoundAtLocation(const UObject* WorldContextObject, USoundBase* Sound, FVector Location, float VolumeMultiplier = 1.f, float PitchMultiplier = 1.f, float StartTime = 0.f, USoundAttenuation* AttenuationSettings = nullptr, USoundConcurrency* ConcurrencySettings = nullptr)',
        summary: 'Plays a one-shot 3D spatialized sound (PlaySoundAtLocation) or non-spatial UI/music sound (PlaySound2D).',
        params: [
          ['WorldContextObject', 'Usually this.'],
          ['Sound', 'USoundWave, USoundCue, or UMetaSoundSource asset.'],
          ['Location', 'World-space position where the sound originates.'],
        ],
        blueprint: 'Play Sound at Location / Play Sound 2D',
        snippetTitle: 'Play a 3D impact sound with slight random pitch variation',
        snippet: `const float Pitch = FMath::FRandRange(0.92f, 1.08f);
UGameplayStatics::PlaySoundAtLocation(this, ImpactSound, Hit.ImpactPoint, 1.0f, Pitch);`,
      },
      {
        name: 'ApplyRadialDamage / ApplyDamage',
        signature: 'static bool ApplyRadialDamage(const UObject* WorldContextObject, float BaseDamage, const FVector& Origin, float DamageRadius, TSubclassOf<UDamageType> DamageTypeClass, const TArray<AActor*>& IgnoreActors, AActor* DamageCauser = nullptr, AController* InstigatedByController = nullptr, bool bDoFullDamage = false, ECollisionChannel DamagePreventionChannel = ECC_Visibility)',
        summary: 'Deals area-of-effect explosion damage to all actors inside DamageRadius (checking line-of-sight against DamagePreventionChannel).',
        params: [
          ['BaseDamage', 'Damage amount at the center of the blast.'],
          ['Origin', 'Explosion center in world space.'],
          ['DamageRadius', 'Blast radius in centimeters.'],
          ['IgnoreActors', 'Actors immune to this explosion (e.g. the grenade itself).'],
        ],
        blueprint: 'Apply Radial Damage / Apply Damage',
        snippetTitle: 'Detonate a grenade with line-of-sight radial damage',
        snippet: `TArray<AActor*> Ignored = { this };
UGameplayStatics::ApplyRadialDamage(
    this, 120.f, GetActorLocation(), 450.f, nullptr, Ignored, this, GetInstigatorController(), false
);`,
      },
      {
        name: 'OpenLevel',
        signature: 'static void OpenLevel(const UObject* WorldContextObject, FName LevelName, bool bAbsolute = true, FString Options = FString())',
        summary: 'Unloads the current level and travels to a new map (great for main menus and single-player transitions).',
        params: [
          ['LevelName', 'Map asset name (e.g. TEXT("L_Dungeon01")).'],
          ['Options', 'Optional URL query string like TEXT("?Difficulty=Hard").'],
        ],
        blueprint: 'Open Level (by Name)',
        gotcha: 'In multiplayer listen/dedicated servers, use UWorld::ServerTravel() instead of OpenLevel() so connected clients travel with the server.',
        snippetTitle: 'Load the next level from a finish-line trigger',
        snippet: `UGameplayStatics::OpenLevel(this, TEXT("L_Level02"));`,
      },
      {
        name: 'GetAllActorsOfClass',
        signature: 'static void GetAllActorsOfClass(const UObject* WorldContextObject, TSubclassOf<AActor> ActorClass, TArray<AActor*>& OutActors)',
        summary: 'Finds every live Actor of ActorClass (or its subclasses) currently in the world.',
        params: [
          ['ActorClass', 'Class to search for (e.g. AEnemySpawner::StaticClass()).'],
          ['OutActors', 'Output array filled with matching actors.'],
        ],
        blueprint: 'Get All Actors Of Class',
        gotcha: 'Iterates the world actor list — fine in BeginPlay or on button clicks, never inside Tick.',
        snippetTitle: 'Trigger all enemy spawners in the arena at wave start',
        snippet: `TArray<AActor*> Spawners;
UGameplayStatics::GetAllActorsOfClass(this, AEnemySpawner::StaticClass(), Spawners);
for (AActor* A : Spawners)
{
    Cast<AEnemySpawner>(A)->SpawnWave(CurrentWave);
}`,
      },
      {
        name: 'GetPlayerCharacter / GetPlayerController',
        signature: 'static ACharacter* GetPlayerCharacter(const UObject* WorldContextObject, int32 PlayerIndex)',
        summary: 'Quickly fetches the local player\'s Character or PlayerController by index (0 for Player 1).',
        params: [
          ['PlayerIndex', '0 for the primary local player.'],
        ],
        blueprint: 'Get Player Character / Get Player Controller',
        snippetTitle: 'Make a turret aim at Player 1 in a single-player game',
        snippet: `if (ACharacter* Player = UGameplayStatics::GetPlayerCharacter(this, 0))
{
    AimAtLocation(Player->GetActorLocation());
}`,
      },
      {
        name: 'SetGlobalTimeDilation',
        signature: 'static void SetGlobalTimeDilation(const UObject* WorldContextObject, float TimeDilation)',
        summary: 'Scales world simulation speed (e.g. 0.2f for dramatic slow-motion kill cams, 1.0f for normal speed).',
        params: [
          ['TimeDilation', 'Speed multiplier (clamped by WorldSettings Min/MaxGlobalTimeDilation).'],
        ],
        blueprint: 'Set Global Time Dilation',
        snippetTitle: 'Trigger a brief slow-motion parry effect',
        snippet: `UGameplayStatics::SetGlobalTimeDilation(this, 0.25f);`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
      { title: 'Saving & Loading', slug: 'gameplay/save-load' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Kismet/UGameplayStatics?application_version=5.9',
  },
  {
    name: 'UKismetMathLibrary',
    category: 'Utility Libraries',
    categoryId: 'utility-libraries',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Kismet/KismetMathLibrary.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Blueprint-exposed math library packed with LookAt rotations, smooth interpolation, easing curves, and range mapping.',
    overview: 'While FMath covers low-level C++ math, UKismetMathLibrary adds high-level game math helpers like FindLookAtRotation, RInterpTo, MapRangeClamped, Ease, and random points in bounding boxes — all sharing the exact same names as their Blueprint nodes.',
    whenToUse: 'Use UKismetMathLibrary for FindLookAtRotation, MapRangeClamped, and Ease curves. For simple Clamp/Lerp/FInterpTo/Sin/Cos in C++, FMath is even lighter and already included via CoreMinimal.h.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'FindLookAtRotation',
        signature: 'static FRotator FindLookAtRotation(const FVector& Start, const FVector& Target)',
        summary: 'Returns the world rotation needed for an object at Start to look directly at Target.',
        params: [
          ['Start', 'Origin world position (e.g. turret or NPC).'],
          ['Target', 'Target world position to face.'],
        ],
        blueprint: 'Find Look at Rotation',
        snippetTitle: 'Smoothly rotate a security camera toward the player',
        snippet: `const FRotator Desired = UKismetMathLibrary::FindLookAtRotation(GetActorLocation(), Player->GetActorLocation());
const FRotator Smoothed = FMath::RInterpTo(GetActorRotation(), Desired, DeltaSeconds, 5.f);
SetActorRotation(Smoothed);`,
      },
      {
        name: 'MapRangeClamped',
        signature: 'static double MapRangeClamped(double Value, double InRangeA, double InRangeB, double OutRangeA, double OutRangeB)',
        summary: 'Remaps Value from [InRangeA, InRangeB] into [OutRangeA, OutRangeB], clamping the output so it never overshoots.',
        params: [
          ['Value', 'Input number (e.g. current speed or distance).'],
          ['InRangeA, InRangeB', 'Expected input range.'],
          ['OutRangeA, OutRangeB', 'Desired output range.'],
        ],
        blueprint: 'Map Range Clamped',
        snippetTitle: 'Map vehicle speed (0–1800 cm/s) to engine pitch (0.8–2.0)',
        snippet: `const float EnginePitch = UKismetMathLibrary::MapRangeClamped(Speed, 0.0, 1800.0, 0.8, 2.0);
EngineAudio->SetPitchMultiplier(EnginePitch);`,
      },
      {
        name: 'RandomPointInBoundingBox',
        signature: 'static FVector RandomPointInBoundingBox(const FVector& Center, const FVector& HalfSize)',
        summary: 'Generates a uniform random 3D point inside an axis-aligned box — ideal for loot drops, weather, or spawners.',
        params: [
          ['Center', 'World-space center of the box.'],
          ['HalfSize', 'Half-extents along X, Y, Z.'],
        ],
        blueprint: 'Random Point in Bounding Box',
        snippetTitle: 'Spawn collectible crystals at random spots inside an arena',
        snippet: `const FVector DropPos = UKismetMathLibrary::RandomPointInBoundingBox(ArenaCenter, FVector(800.0, 800.0, 0.0));`,
      },
      {
        name: 'Ease',
        signature: 'static double Ease(double A, double B, double Alpha, TEnumAsByte<EEasingFunc::Type> EasingFunc, double BlendExp = 2.0, int32 Steps = 2)',
        summary: 'Interpolates between A and B using smooth game-feel curves (EaseIn, EaseOut, EaseInOut, Circular, Expo) instead of robotic linear motion.',
        params: [
          ['A, B', 'Start and end values.'],
          ['Alpha', 'Normalized progress from 0.0 to 1.0.'],
          ['EasingFunc', 'Curve type such as EEasingFunc::EaseInOut.'],
        ],
        blueprint: 'Ease',
        snippetTitle: 'Animate a UI progress bar or sliding door with smooth EaseInOut',
        snippet: `const double DoorY = UKismetMathLibrary::Ease(0.0, 220.0, OpenAlpha, EEasingFunc::EaseInOut, 2.5);`,
      },
    ],
    relatedGuides: [
      { title: 'C++ Core Recipes', slug: 'cpp/cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Kismet/UKismetMathLibrary?application_version=5.9',
  },
  {
    name: 'UKismetSystemLibrary',
    category: 'Utility Libraries',
    categoryId: 'utility-libraries',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Kismet/KismetSystemLibrary.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'System utilities for debug drawing, sphere/box overlap queries, PrintString, console commands, and quitting the game.',
    overview: 'UKismetSystemLibrary provides the classic Blueprint system nodes in C++: debug shapes (DrawDebugSphere, DrawDebugLine), quick overlap queries (SphereOverlapActors), PrintString, ExecuteConsoleCommand, and QuitGame.',
    whenToUse: 'Use UKismetSystemLibrary for fast debug visualization, SphereOverlapActors area queries, executing console commands from settings menus, and clean game exit.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SphereOverlapActors',
        signature: 'static bool SphereOverlapActors(const UObject* WorldContextObject, const FVector SpherePos, float SphereRadius, const TArray<TEnumAsByte<EObjectTypeQuery>>& ObjectTypes, UClass* ActorClassFilter, const TArray<AActor*>& ActorsToIgnore, TArray<AActor*>& OutActors)',
        summary: 'Instantly finds all actors inside a 3D sphere without needing a permanent USphereComponent — perfect for AoE spells, shockwaves, and nearby-loot checks.',
        params: [
          ['SpherePos, SphereRadius', 'Center and radius in cm.'],
          ['ObjectTypes', 'Object channels to query (e.g. UEngineTypes::ConvertToObjectType(ECC_Pawn)).'],
          ['ActorClassFilter', 'Optional Actor subclass filter.'],
          ['OutActors', 'Output array of overlapping actors.'],
        ],
        blueprint: 'Sphere Overlap Actors',
        snippetTitle: 'Stun all enemies within 5 meters of a shockwave',
        snippet: `TArray<TEnumAsByte<EObjectTypeQuery>> Types = { UEngineTypes::ConvertToObjectType(ECC_Pawn) };
TArray<AActor*> Ignored = { this };
TArray<AActor*> HitEnemies;
if (UKismetSystemLibrary::SphereOverlapActors(this, GetActorLocation(), 500.f, Types, AEnemyCharacter::StaticClass(), Ignored, HitEnemies))
{
    for (AActor* Enemy : HitEnemies) ApplyStun(Enemy, 2.0f);
}`,
      },
      {
        name: 'DrawDebugSphere / DrawDebugLine',
        signature: 'static void DrawDebugSphere(const UObject* WorldContextObject, const FVector Center, float Radius = 100.f, int32 Segments = 12, FLinearColor LineColor = FLinearColor::White, float Duration = 0.f, float Thickness = 0.f)',
        summary: 'Draws temporary wireframe spheres, boxes, arrows, or lines in the viewport to visualize AI radii, traces, and hitboxes (stripped from Shipping builds).',
        params: [
          ['Center, Radius', 'Position and radius of the debug sphere.'],
          ['LineColor', 'Wireframe color (e.g. FLinearColor::Green).'],
          ['Duration', 'Seconds to stay visible (0 = one frame).'],
        ],
        blueprint: 'Draw Debug Sphere / Draw Debug Line',
        snippetTitle: 'Visualize an explosion radius for 2 seconds while testing',
        snippet: `UKismetSystemLibrary::DrawDebugSphere(this, ExplosionCenter, 450.f, 16, FLinearColor::Red, 2.0f, 2.0f);`,
      },
      {
        name: 'ExecuteConsoleCommand',
        signature: 'static void ExecuteConsoleCommand(const UObject* WorldContextObject, const FString& Command, APlayerController* SpecificPlayer = nullptr)',
        summary: 'Runs any Unreal console command or CVar from code (such as toggling stat fps or applying graphics presets).',
        params: [
          ['Command', 'Console command string, e.g. TEXT("stat fps") or TEXT("sg.ShadowQuality 2").'],
        ],
        blueprint: 'Execute Console Command',
        snippetTitle: 'Toggle the FPS overlay from a debug menu button',
        snippet: `UKismetSystemLibrary::ExecuteConsoleCommand(this, TEXT("stat fps"), GetOwningPlayer());`,
      },
      {
        name: 'QuitGame',
        signature: 'static void QuitGame(const UObject* WorldContextObject, APlayerController* SpecificPlayer, TEnumAsByte<EQuitPreference::Type> QuitPreference, bool bIgnorePlatformRestrictions)',
        summary: 'Cleanly exits the game (or stops Play-In-Editor when testing in Unreal Editor).',
        params: [
          ['QuitPreference', 'EQuitPreference::Quit (exit) or Background (mobile).'],
        ],
        blueprint: 'Quit Game',
        snippetTitle: 'Wire up a Main Menu Quit button in C++',
        snippet: `UKismetSystemLibrary::QuitGame(this, GetOwningPlayer(), EQuitPreference::Quit, false);`,
      },
    ],
    relatedGuides: [
      { title: 'CVar & Console Command Finder', slug: 'reference/cvar-console-finder' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Kismet/UKismetSystemLibrary?application_version=5.9',
  },
  {
    name: 'FTimerManager',
    category: 'Utility Libraries',
    categoryId: 'utility-libraries',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'TimerManager.h',
    kind: 'Class',
    inherits: [],
    children: [],
    oneLiner: 'Schedules one-shot or repeating callbacks without wasting CPU polling inside Tick().',
    overview: 'FTimerManager (accessed via GetWorldTimerManager() inside any Actor) is how you build cooldowns, damage-over-time ticks, respawn delays, burst fire, and periodic AI checks cleanly without ever enabling Tick(). Each active timer is tracked by an FTimerHandle.',
    whenToUse: 'Always prefer FTimerManager over accumulating a float in Tick() for delayed or periodic events — timers cost zero CPU between firings and pause automatically when the game is paused.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SetTimer',
        signature: 'void SetTimer(FTimerHandle& InOutHandle, UserClass* InObj, FTimerDelegate::TMethodPtr<UserClass> InTimerMethod, float InRate, bool InbLoop = false, float InFirstDelay = -1.f)',
        summary: 'Starts (or resets) a one-shot or looping timer bound to a UObject member function or lambda.',
        params: [
          ['InOutHandle', 'Member FTimerHandle used later to pause, query, or clear this timer.'],
          ['InObj, InTimerMethod', 'Target object (this) and method pointer (&AMyActor::OnTimer).'],
          ['InRate', 'Delay or repeat interval in seconds.'],
          ['InbLoop', 'True to repeat every InRate seconds; false for a one-shot delay.'],
        ],
        blueprint: 'Set Timer by Event / Set Timer by Function Name',
        gotcha: 'If you pass a lambda instead of a UObject member pointer, capture TWeakObjectPtr<AMyActor> (not raw this) so destroying the actor before the timer fires cannot crash!',
        snippetTitle: 'Apply poison damage every 1.0 second until cleared',
        snippet: `GetWorldTimerManager().SetTimer(
    PoisonTimerHandle, this, &AHeroCharacter::TickPoisonDamage, /*InRate=*/1.0f, /*InbLoop=*/true
);`,
      },
      {
        name: 'ClearTimer',
        signature: 'void ClearTimer(FTimerHandle& InHandle)',
        summary: 'Cancels a running timer and invalidates its FTimerHandle.',
        params: [
          ['InHandle', 'The FTimerHandle to cancel.'],
        ],
        blueprint: 'Clear and Invalidate Timer by Handle',
        snippetTitle: 'Cure poison and stop the repeating timer',
        snippet: `GetWorldTimerManager().ClearTimer(PoisonTimerHandle);`,
      },
      {
        name: 'GetTimerRemaining / IsTimerActive',
        signature: 'float GetTimerRemaining(FTimerHandle InHandle) const',
        summary: 'Checks whether a timer is currently running (IsTimerActive) and how many seconds remain — ideal for UI cooldown radial bars.',
        params: [
          ['InHandle', 'The FTimerHandle to inspect.'],
        ],
        blueprint: 'Get Timer Remaining by Handle / Is Timer Active by Handle',
        snippetTitle: 'Display remaining ability cooldown seconds on the HUD',
        snippet: `const float CooldownLeft = GetWorldTimerManager().GetTimerRemaining(DashCooldownHandle);
if (CooldownLeft > 0.f) UpdateCooldownUI(CooldownLeft);`,
      },
      {
        name: 'PauseTimer / UnPauseTimer',
        signature: 'void PauseTimer(FTimerHandle InHandle)',
        summary: 'Freezes a timer in place without losing its remaining time, and resumes it later.',
        params: [
          ['InHandle', 'The FTimerHandle to pause or resume.'],
        ],
        blueprint: 'Pause Timer by Handle / Un Pause Timer by Handle',
        snippetTitle: 'Freeze a bomb fuse timer while a player is defusing it',
        snippet: `GetWorldTimerManager().PauseTimer(BombFuseHandle);`,
      },
    ],
    relatedGuides: [
      { title: 'Blueprint ↔ C++ Pattern Cookbook', slug: 'gameplay/blueprint-cpp-cookbook' },
    ],
    officialUrl: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/FTimerManager?application_version=5.9',
  },
];
