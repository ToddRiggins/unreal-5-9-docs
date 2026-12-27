// Wave 2 — Audio & VFX (6 classes)
export const AUDIO_VFX = [
  {
    name: 'UAudioComponent',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'indigo',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/AudioComponent.h',
    kind: 'USceneComponent class',
    inherits: ['USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Attachable 3D/2D audio emitter component for looping sounds, fade-ins/outs, and real-time MetaSounds parameter control.',
    overview: 'UAudioComponent plays any USoundBase asset (MetaSound Source, Sound Wave, or Sound Cue) attached to an Actor with full runtime control: start, stop, pause, smooth fade curves, live volume/pitch multipliers, and strongly-typed Audio Parameters (floats, bools, triggers) for MetaSounds.',
    whenToUse: 'Use UAudioComponent for looping or controllable sounds (vehicle engines, ambient torches, music beds, dynamic MetaSounds). For simple fire-and-forget one-shots (footsteps, impacts), use UGameplayStatics::PlaySoundAtLocation().',
    properties: [
      { name: 'Sound', type: 'TObjectPtr<USoundBase>', desc: 'The MetaSound Source, Sound Wave, or Sound Cue asset to play.' },
      { name: 'bAutoActivate', type: 'uint8', desc: 'When true, starts playing automatically as soon as the actor spawns.' },
      { name: 'OnAudioFinished', type: 'FOnAudioFinished', desc: 'Multicast delegate broadcast when the sound finishes playing.' },
    ],
    lifecycle: [
      { name: 'Play() / Stop() / FadeOut()', desc: 'Explicit playback lifecycle control.' },
    ],
    functions: [
      {
        name: 'Play / Stop',
        signature: 'virtual void Play(float StartTime = 0.f)',
        summary: 'Starts playback of the assigned Sound from StartTime seconds, or stops it immediately with Stop().',
        params: [
          ['StartTime', 'Playback offset in seconds (0.0 starts at the beginning).'],
        ],
        blueprint: 'Play / Stop',
        gotcha: 'Calling Play() on a component that has no Sound assigned does nothing — call SetSound(MySound) first if assigned dynamically.',
        snippetTitle: 'Start a looping engine MetaSound when the player boards a vehicle',
        snippet: `if (EngineAudioComp && EngineMetaSound)
{
    EngineAudioComp->SetSound(EngineMetaSound);
    EngineAudioComp->Play(0.f);
}`,
      },
      {
        name: 'FadeIn / FadeOut',
        signature: 'virtual void FadeOut(float FadeOutDuration, float FadeVolumeLevel, const EAudioFaderCurve FadeCurve = EAudioFaderCurve::Linear)',
        summary: 'Smoothly ramps volume up (FadeIn) or down (FadeOut) over FadeDuration seconds, automatically stopping the voice when FadeOut reaches 0.0.',
        params: [
          ['FadeOutDuration', 'Fade duration in seconds.'],
          ['FadeVolumeLevel', 'Target volume multiplier (0.0 stops playback at end of fade).'],
          ['FadeCurve', 'Linear, Logarithmic, SCurve, or Sin.'],
        ],
        blueprint: 'Fade In / Fade Out',
        gotcha: 'Use FadeOut(0.5f, 0.f) instead of Stop() for ambience and music so audio never clicks or pops.',
        snippetTitle: 'Crossfade out exploration music when combat starts',
        snippet: `ExplorationMusicComp->FadeOut(1.5f, 0.f, EAudioFaderCurve::Logarithmic);
CombatMusicComp->FadeIn(1.0f, 1.f, 0.f, EAudioFaderCurve::Logarithmic);`,
      },
      {
        name: 'SetFloatParameter / SetTriggerParameter',
        signature: 'void SetFloatParameter(FName InName, float InFloat)',
        summary: 'Pushes real-time float, int, bool, or trigger inputs directly into a playing MetaSound Source (or Sound Cue) by parameter name.',
        params: [
          ['InName', 'Exact input name exposed on your MetaSound Source graph (e.g. "RPM", "OnGearShift").'],
          ['InFloat', 'New float value to send to the audio render thread.'],
        ],
        blueprint: 'Set Float Parameter / Set Trigger Parameter',
        gotcha: 'Parameter names are case-insensitive FNames, but must match the MetaSound Input node name exactly.',
        snippetTitle: 'Drive a MetaSound car engine RPM and gear-shift trigger',
        snippet: `EngineAudioComp->SetFloatParameter(FName("RPM"), CurrentRPM);
if (bJustShiftedGear)
{
    EngineAudioComp->SetTriggerParameter(FName("OnGearShift"));
}`,
      },
      {
        name: 'SetVolumeMultiplier / SetPitchMultiplier',
        signature: 'void SetVolumeMultiplier(float NewVolumeMultiplier)',
        summary: 'Scales the component\'s output gain or playback pitch at runtime.',
        params: [
          ['NewVolumeMultiplier', 'Linear gain multiplier (1.0 = authored volume).'],
        ],
        blueprint: 'Set Volume Multiplier / Set Pitch Multiplier',
        gotcha: 'Use AdjustVolume() if you want a smooth interpolated volume change over time instead of an instant step.',
        snippetTitle: 'Modulate wind loop intensity by player fall speed',
        snippet: `const float FallAlpha = FMath::GetMappedRangeValueClamped(FVector2D(400.f, 2200.f), FVector2D(0.f, 1.f), FMath::Abs(GetVelocity().Z));
WindAudioComp->SetVolumeMultiplier(FallAlpha);
WindAudioComp->SetPitchMultiplier(FMath::Lerp(0.85f, 1.35f, FallAlpha));`,
      },
      {
        name: 'IsPlaying',
        signature: 'virtual bool IsPlaying() const',
        summary: 'Returns true while the audio component has an active sound playing (not stopped or paused).',
        params: [],
        blueprint: 'Is Playing',
        gotcha: 'Virtualized silent sounds may still report IsPlaying() == true depending on the asset\'s Virtualization Mode.',
        snippetTitle: 'Avoid restarting an already-playing alarm loop',
        snippet: `if (AlarmAudioComp && !AlarmAudioComp->IsPlaying())
{
    AlarmAudioComp->Play();
}`,
      },
    ],
  },
  {
    name: 'USoundBase',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'indigo',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Sound/SoundBase.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: ['USoundCue'],
    oneLiner: 'Abstract base class for every playable audio asset in Unreal — MetaSound Sources, Sound Waves, and Sound Cues.',
    overview: 'USoundBase is the polymorphic type you should use for almost every audio UPROPERTY in your gameplay classes. By declaring UPROPERTY(EditDefaultsOnly) TObjectPtr<USoundBase> FireSound, your sound designer can freely swap between a quick Sound Wave prototype, a Sound Cue, or a full UE 5.9 MetaSound Source without you ever changing a line of C++.',
    whenToUse: 'Always type your sound UPROPERTY fields and function parameters as USoundBase* (rather than USoundWave* or USoundCue*) so MetaSounds, Sound Waves, and Sound Cues all plug in seamlessly.',
    properties: [
      { name: 'AttenuationSettings', type: 'TObjectPtr<USoundAttenuation>', desc: '3D spatialization, falloff distance, and occlusion asset.' },
      { name: 'SoundClassObject', type: 'TObjectPtr<USoundClass>', desc: 'Routing category (SFX, Music, Voice, UI) for mix levels and sliders.' },
      { name: 'ConcurrencySet', type: 'TSet<TObjectPtr<USoundConcurrency>>', desc: 'Rules limiting how many simultaneous instances of this sound can play.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetDuration',
        signature: 'virtual float GetDuration() const',
        summary: 'Returns the sound\'s duration in seconds (returns INDEFINITELY_LOOPING_DURATION for looping sounds and procedural MetaSounds).',
        params: [],
        blueprint: 'Get Duration',
        gotcha: 'Check IsLooping() or compare against INDEFINITELY_LOOPING_DURATION before feeding GetDuration() into a gameplay timer.',
        snippetTitle: 'Schedule dialogue subtitle hide based on sound duration',
        snippet: `if (VoiceLine && !VoiceLine->IsLooping())
{
    UGameplayStatics::PlaySound2D(this, VoiceLine);
    const float HideDelay = FMath::Max(1.0f, VoiceLine->GetDuration());
    GetWorldTimerManager().SetTimer(SubtitleTimer, this, &AMyHUD::HideSubtitle, HideDelay, false);
}`,
      },
      {
        name: 'IsPlayable',
        signature: 'virtual bool IsPlayable() const',
        summary: 'Returns true if the asset has valid audio data ready to be played.',
        params: [],
        blueprint: 'Is Playable',
        gotcha: 'Useful in data validation to catch empty Sound Cues or unassigned MetaSound templates.',
        snippetTitle: 'Safely play a configured USoundBase asset',
        snippet: `if (ImpactSound && ImpactSound->IsPlayable())
{
    UGameplayStatics::PlaySoundAtLocation(this, ImpactSound, Hit.ImpactPoint);
}`,
      },
      {
        name: 'IsLooping',
        signature: 'virtual bool IsLooping() const',
        summary: 'Returns true if the sound asset is configured to loop indefinitely.',
        params: [],
        blueprint: 'Is Looping',
        gotcha: 'Avoid spawning looping sounds with PlaySoundAtLocation() — attach them to a UAudioComponent so you can stop or fade them later.',
        snippetTitle: 'Choose one-shot vs. component playback cleanly',
        snippet: `if (TargetSound && !TargetSound->IsLooping())
{
    UGameplayStatics::PlaySoundAtLocation(this, TargetSound, GetActorLocation());
}`,
      },
      {
        name: 'GetAttenuationSettingsToApply',
        signature: 'virtual const FSoundAttenuationSettings* GetAttenuationSettingsToApply() const',
        summary: 'Returns the active 3D attenuation settings (falloff distance, spatialization) configured on the asset.',
        params: [],
        blueprint: 'Sound Attenuation Settings',
        gotcha: 'Returns nullptr for 2D/unattenuated sounds — always null-check before reading FalloffDistance.',
        snippetTitle: 'Read a sound\'s max audible distance for AI hearing sync',
        snippet: `if (const FSoundAttenuationSettings* Atten = GunshotSound->GetAttenuationSettingsToApply())
{
    const float MaxRange = Atten->FalloffDistance;
}`,
      },
    ],
  },
  {
    name: 'USoundCue',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'indigo',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Sound/SoundCue.h',
    kind: 'UObject class',
    inherits: ['USoundBase', 'UObject'],
    children: [],
    oneLiner: 'Legacy node-based audio asset for randomizing variations, pitch/volume modulation, and simple mixing (superseded by MetaSounds for new UE 5.9 features).',
    overview: 'USoundCue chains simple audio nodes (Random, Modulator, Mixer, Switch) around Sound Waves. While still supported in UE 5.9 for existing projects and quick variation setups, Epic recommends MetaSounds for all new procedural, sample-accurate, and interactive audio.',
    whenToUse: 'Use USoundCue only when maintaining legacy projects or quick simple randomization. For new UE 5.9 work, build MetaSound Sources and reference them through USoundBase* pointers in C++.',
    properties: [
      { name: 'FirstNode', type: 'TObjectPtr<USoundNode>', desc: 'Root node of the Sound Cue graph.' },
      { name: 'VolumeMultiplier', type: 'float', desc: 'Master volume multiplier for the entire cue.' },
      { name: 'PitchMultiplier', type: 'float', desc: 'Master pitch multiplier for the entire cue.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'GetVolumeMultiplier / GetPitchMultiplier',
        signature: 'virtual float GetVolumeMultiplier() override',
        summary: 'Returns the master volume or pitch multiplier authored on the Sound Cue.',
        params: [],
        blueprint: 'Volume / Pitch Multiplier',
        gotcha: 'These return the base asset defaults, not per-instance overrides on a UAudioComponent.',
        snippetTitle: 'Inspect a Sound Cue\'s authored multipliers',
        snippet: `if (FootstepCue)
{
    const float BaseVol = FootstepCue->GetVolumeMultiplier();
    const float BasePitch = FootstepCue->GetPitchMultiplier();
}`,
      },
      {
        name: 'GetDuration',
        signature: 'virtual float GetDuration() const override',
        summary: 'Returns the longest branch duration across the Sound Cue node graph.',
        params: [],
        blueprint: 'Get Duration',
        gotcha: 'Because a Random node picks among multiple waves of different lengths, GetDuration() reports the maximum possible length.',
        snippetTitle: 'Check maximum possible length of a randomized bark cue',
        snippet: `const float MaxBarkTime = EnemyBarkCue ? EnemyBarkCue->GetDuration() : 0.f;`,
      },
      {
        name: 'IsPlayable',
        signature: 'virtual bool IsPlayable() const override',
        summary: 'Verifies the Sound Cue has a connected FirstNode and playable child waves.',
        params: [],
        blueprint: 'Is Playable',
        gotcha: 'An unconnected graph in the Sound Cue editor causes IsPlayable() to return false.',
        snippetTitle: 'Guard against an empty Sound Cue asset',
        snippet: `if (ExplosionCue && ExplosionCue->IsPlayable())
{
    UGameplayStatics::PlaySoundAtLocation(this, ExplosionCue, ExplosionPos);
}`,
      },
      {
        name: 'RecursiveFindNode',
        signature: 'template <class T> void RecursiveFindNode(USoundNode* Node, TArray<T*>& OutNodes)',
        summary: 'Walks the Sound Cue\'s node graph to collect all nodes of a given USoundNode subclass (commonly used in editor validation scripts).',
        params: [
          ['Node', 'Starting node (typically Cue->FirstNode).'],
          ['OutNodes', 'Array populated with every matching node.'],
        ],
        blueprint: 'C++ Only (Editor/Tooling)',
        gotcha: 'Intended for editor validation and migration tools (e.g. auditing Sound Cues before converting to MetaSounds), not per-frame gameplay.',
        snippetTitle: 'Find all SoundNodeWavePlayer nodes inside a Sound Cue',
        snippet: `TArray<USoundNodeWavePlayer*> WavePlayers;
Cue->RecursiveFindNode<USoundNodeWavePlayer>(Cue->FirstNode, WavePlayers);`,
      },
    ],
  },
  {
    name: 'UNiagaraComponent',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'pink',
    module: 'Niagara',
    buildCs: 'Niagara',
    include: 'NiagaraComponent.h',
    kind: 'UFXSystemComponent class',
    inherits: ['UFXSystemComponent', 'UPrimitiveComponent', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Live runtime component that simulates a UNiagaraSystem VFX asset and accepts real-time User Parameters from gameplay code.',
    overview: 'UNiagaraComponent is the component attached to an Actor (or returned by UNiagaraFunctionLibrary::SpawnSystemAtLocation) that actually runs a Niagara particle/ribbon/fluid simulation. You use it to activate/deactivate effects, swap assets, and push live gameplay values (beam end points, element colors, thrust intensity) into Niagara User Parameters.',
    whenToUse: 'Add a UNiagaraComponent directly to Actors with persistent or reusable VFX (thrusters, torches, aura shields, laser beams). For one-shot bursts (muzzle flashes, hit sparks), spawn via UNiagaraFunctionLibrary with pooling enabled.',
    properties: [
      { name: 'Asset', type: 'TObjectPtr<UNiagaraSystem>', desc: 'The UNiagaraSystem template being simulated.' },
      { name: 'bAutoActivate', type: 'uint8', desc: 'Starts simulating automatically on spawn when true.' },
      { name: 'OnSystemFinished', type: 'FOnNiagaraSystemFinished', desc: 'Delegate broadcast once all emitters finish and all particles die.' },
    ],
    lifecycle: [
      { name: 'Activate(bool bReset) / Deactivate()', desc: 'Starts/restarts emission or stops spawning new particles while letting existing ones fade out naturally.' },
    ],
    functions: [
      {
        name: 'Activate / Deactivate',
        signature: 'virtual void Activate(bool bReset = false) override',
        summary: 'Starts (or resets and restarts) particle emission. Deactivate() stops spawning new particles while letting live particles finish their lifetime naturally.',
        params: [
          ['bReset', 'When true, resets the simulation immediately before emitting again.'],
        ],
        blueprint: 'Activate / Deactivate',
        gotcha: 'Prefer Deactivate() over DeactivateImmediate() so smoke trails and sparks fade out cleanly instead of popping out of existence.',
        snippetTitle: 'Toggle a jetpack thruster VFX while boosting',
        snippet: `void AMyCharacter::SetJetpackActive(bool bBoosting)
{
    if (!ThrusterVFX) return;
    if (bBoosting) { ThrusterVFX->Activate(false); }
    else { ThrusterVFX->Deactivate(); }
}`,
      },
      {
        name: 'SetVariableFloat / SetVariableVec3',
        signature: 'void SetVariableVec3(FName InVariableName, FVector InValue)',
        summary: 'Writes a float, integer, bool, or 3D vector into a User Parameter exposed on the Niagara System (for example, updating a laser beam\'s end position every frame).',
        params: [
          ['InVariableName', 'Exact User Parameter name (e.g. "User.BeamEnd" or "BeamEnd").'],
          ['InValue', 'New FVector or float value pushed to the simulation.'],
        ],
        blueprint: 'Set Niagara Variable (Float / Vector3)',
        gotcha: 'In UE 5.9, UNiagaraComponent accepts both "BeamEnd" and "User.BeamEnd", but matching the exact exposed parameter name in the Niagara System keeps everything clear.',
        snippetTitle: 'Update a lightning beam\'s world end-point every frame',
        snippet: `if (BeamVFX && BeamVFX->IsActive())
{
    BeamVFX->SetVariableVec3(FName("User.BeamEnd"), HitResult.ImpactPoint);
    BeamVFX->SetVariableFloat(FName("User.Intensity"), ChargeAlpha);
}`,
      },
      {
        name: 'SetVariableLinearColor',
        signature: 'void SetVariableLinearColor(FName InVariableName, const FLinearColor& InValue)',
        summary: 'Updates a LinearColor User Parameter on the Niagara System at runtime (ideal for team colors or elemental damage tints).',
        params: [
          ['InVariableName', 'Name of the LinearColor User Parameter.'],
          ['InValue', 'Linear RGBA color (values > 1.0 drive HDR emissive bloom).'],
        ],
        blueprint: 'Set Niagara Variable (LinearColor)',
        gotcha: 'HDR colors (e.g. R=4.0, G=0.5, B=0.1) work great with Lumen and bloom for glowing magic or plasma effects.',
        snippetTitle: 'Tint a spell aura based on elemental type',
        snippet: `AuraVFX->SetVariableLinearColor(FName("User.AuraColor"), FLinearColor(0.2f, 2.5f, 4.0f, 1.f));`,
      },
      {
        name: 'SetAsset',
        signature: 'void SetAsset(UNiagaraSystem* InAsset, bool bResetExistingOverrideParameters = true)',
        summary: 'Swaps the UNiagaraSystem simulated by this component at runtime.',
        params: [
          ['InAsset', 'New UNiagaraSystem asset to assign.'],
          ['bResetExistingOverrideParameters', 'True to clear previous User Parameter overrides.'],
        ],
        blueprint: 'Set Asset',
        gotcha: 'Call Activate(true) after SetAsset() if the component had already finished or deactivated.',
        snippetTitle: 'Swap a weapon\'s elemental trail VFX when changing ammo type',
        snippet: `TrailVFX->SetAsset(FireTrailSystem, true);
TrailVFX->Activate(true);`,
      },
    ],
  },
  {
    name: 'UNiagaraSystem',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'pink',
    module: 'Niagara',
    buildCs: 'Niagara',
    include: 'NiagaraSystem.h',
    kind: 'UFXSystemAsset class',
    inherits: ['UFXSystemAsset', 'UObject'],
    children: [],
    oneLiner: 'Reusable Niagara VFX asset combining one or more particle/ribbon/mesh emitters, GPU compute scripts, and User Parameters.',
    overview: 'UNiagaraSystem is the data asset artists author in the Niagara Editor. Gameplay classes hold UPROPERTY references to UNiagaraSystem* (or TSoftObjectPtr<UNiagaraSystem> for async loading) and pass them to UNiagaraFunctionLibrary::SpawnSystemAtLocation() or assign them to a UNiagaraComponent.',
    whenToUse: 'Use UPROPERTY(EditDefaultsOnly) TObjectPtr<UNiagaraSystem> on weapons, abilities, and surface impact tables to let VFX artists plug in particle effects without touching C++.',
    properties: [
      { name: 'EffectType', type: 'TObjectPtr<UNiagaraEffectType>', desc: 'Scalability, culling distance, and performance budget profile for this VFX.' },
      { name: 'WarmupTime', type: 'float', desc: 'Seconds to pre-simulate the effect before its first visible frame (e.g. so waterfalls or smoke start full).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'IsValid / IsReadyToRun',
        signature: 'bool IsReadyToRun() const',
        summary: 'Checks whether the Niagara System\'s scripts and GPU shaders have finished compiling and are ready to simulate.',
        params: [],
        blueprint: 'Asset Validation',
        gotcha: 'Use IsValid() to check that the asset has compiled emitters before spawning in automated tests.',
        snippetTitle: 'Verify a Niagara asset is ready before spawning',
        snippet: `if (ExplosionVFX && ExplosionVFX->IsReadyToRun())
{
    UNiagaraFunctionLibrary::SpawnSystemAtLocation(this, ExplosionVFX, GetActorLocation());
}`,
      },
      {
        name: 'IsLooping',
        signature: 'bool IsLooping() const',
        summary: 'Returns true if any emitter inside the Niagara System loops indefinitely.',
        params: [],
        blueprint: 'Is Looping',
        gotcha: 'Never spawn a looping UNiagaraSystem with bAutoDestroy = true without saving the returned UNiagaraComponent* so you can Deactivate() it later.',
        snippetTitle: 'Warn if a one-shot impact table accidentally references a looping VFX',
        snippet: `ensureMsgf(!ImpactVFX->IsLooping(), TEXT("ImpactVFX %s should not loop infinitely!"), *ImpactVFX->GetName());`,
      },
      {
        name: 'GetWarmupTime',
        signature: 'float GetWarmupTime() const',
        summary: 'Returns the authored warmup duration in seconds.',
        params: [],
        blueprint: 'Warmup Time',
        gotcha: 'Large warmup times run synchronously on spawn — keep them short (under 1–2s) on frequently spawned gameplay effects.',
        snippetTitle: 'Audit warmup time on a spawned VFX asset',
        snippet: `const float Warmup = SmokeSystem->GetWarmupTime();`,
      },
      {
        name: 'GetEffectType',
        signature: 'UNiagaraEffectType* GetEffectType() const',
        summary: 'Returns the assigned UNiagaraEffectType controlling scalability budgets and distance culling.',
        params: [],
        blueprint: 'Get Effect Type',
        gotcha: 'Assigning an EffectType to every combat VFX is one of the easiest wins for keeping GPU frame times stable in busy scenes.',
        snippetTitle: 'Check whether a VFX has a scalability EffectType assigned',
        snippet: `if (ExplosionVFX && !ExplosionVFX->GetEffectType())
{
    UE_LOG(LogTemp, Warning, TEXT("%s has no UNiagaraEffectType assigned"), *ExplosionVFX->GetName());
}`,
      },
    ],
  },
  {
    name: 'UNiagaraFunctionLibrary',
    category: 'Audio & VFX',
    categoryId: 'audio-vfx',
    accent: 'pink',
    module: 'Niagara',
    buildCs: 'Niagara',
    include: 'NiagaraFunctionLibrary.h',
    kind: 'UBlueprintFunctionLibrary class',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Static helper library for spawning one-shot or attached Niagara VFX in the world with built-in component pooling.',
    overview: 'UNiagaraFunctionLibrary is the VFX counterpart to UGameplayStatics::PlaySoundAtLocation(). Instead of manually creating and registering UNiagaraComponents for every bullet impact, explosion, or muzzle flash, call SpawnSystemAtLocation() or SpawnSystemAttached() with ENCPoolMethod::AutoRelease for fast, zero-hitch pooling.',
    whenToUse: 'Use UNiagaraFunctionLibrary for all dynamic, event-driven VFX spawns (impacts, muzzle flashes, spell hits, footsteps).',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'SpawnSystemAtLocation',
        signature: 'static UNiagaraComponent* SpawnSystemAtLocation(const UObject* WorldContextObject, UNiagaraSystem* SystemTemplate, FVector Location, FRotator Rotation = FRotator::ZeroRotator, FVector Scale = FVector(1.f), bool bAutoDestroy = true, bool bAutoActivate = true, ENCPoolMethod PoolingMethod = ENCPoolMethod::None, bool bPreCullCheck = true)',
        summary: 'Spawns a Niagara System at a world position and orientation, returning the UNiagaraComponent* so you can set User Parameters immediately.',
        params: [
          ['WorldContextObject', 'Any UObject with a valid World (typically this).'],
          ['SystemTemplate', 'UNiagaraSystem asset to spawn.'],
          ['Location / Rotation / Scale', 'World-space transform for the effect.'],
          ['bAutoDestroy', 'Cleans up automatically once finished (ignored when pooled).'],
          ['PoolingMethod', 'Pass ENCPoolMethod::AutoRelease for high-frequency impacts/sparks to reuse components.'],
        ],
        blueprint: 'Spawn System at Location',
        gotcha: 'Pass ENCPoolMethod::AutoRelease for bullet hits, footsteps, and sparks so Unreal pools components instead of allocating and garbage-collecting them every shot.',
        snippetTitle: 'Spawn a pooled spark burst aligned to a surface hit normal',
        snippet: `if (ImpactVFX)
{
    UNiagaraComponent* FX = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
        this,
        ImpactVFX,
        Hit.ImpactPoint,
        Hit.ImpactNormal.Rotation(),
        FVector::OneVector,
        /*bAutoDestroy=*/true,
        /*bAutoActivate=*/true,
        ENCPoolMethod::AutoRelease);
}`,
      },
      {
        name: 'SpawnSystemAttached',
        signature: 'static UNiagaraComponent* SpawnSystemAttached(UNiagaraSystem* SystemTemplate, USceneComponent* AttachToComponent, FName AttachPointName, FVector Location, FRotator Rotation, EAttachLocation::Type LocationType, bool bAutoDestroy, bool bAutoActivate = true, ENCPoolMethod PoolingMethod = ENCPoolMethod::None, bool bPreCullCheck = true)',
        summary: 'Spawns a Niagara System attached to a USceneComponent or skeletal mesh socket (such as a weapon muzzle or character hand).',
        params: [
          ['SystemTemplate', 'UNiagaraSystem asset to spawn.'],
          ['AttachToComponent', 'Parent component (e.g. WeaponMesh).'],
          ['AttachPointName', 'Socket or bone name (e.g. "MuzzleSocket", or NAME_None).'],
          ['Location / Rotation', 'Relative or world offset based on LocationType.'],
          ['LocationType', 'Usually EAttachLocation::SnapToTarget or KeepRelativeOffset.'],
        ],
        blueprint: 'Spawn System Attached',
        gotcha: 'Use EAttachLocation::SnapToTarget for muzzle flashes and hand-cast spells so they lock cleanly onto the socket.',
        snippetTitle: 'Spawn a muzzle flash attached to a weapon socket',
        snippet: `UNiagaraFunctionLibrary::SpawnSystemAttached(
    MuzzleFlashVFX,
    WeaponMesh,
    FName("Muzzle"),
    FVector::ZeroVector,
    FRotator::ZeroRotator,
    EAttachLocation::SnapToTarget,
    /*bAutoDestroy=*/true,
    /*bAutoActivate=*/true,
    ENCPoolMethod::AutoRelease);`,
      },
      {
        name: 'OverrideSystemUserVariableStaticMesh',
        signature: 'static void OverrideSystemUserVariableStaticMesh(UNiagaraComponent* NiagaraSystem, const FString& OverrideName, UStaticMesh* StaticMesh)',
        summary: 'Binds a runtime UStaticMesh to a Niagara Static Mesh Data Interface User Parameter (e.g. shattering or dissolving an arbitrary prop mesh).',
        params: [
          ['NiagaraSystem', 'Live UNiagaraComponent instance.'],
          ['OverrideName', 'Name of the Static Mesh User Parameter.'],
          ['StaticMesh', 'Mesh asset to sample particles from.'],
        ],
        blueprint: 'Set Niagara Static Mesh Component / Override User Variable Static Mesh',
        gotcha: 'Make sure "Allow CPU Access" is enabled on the Static Mesh if your Niagara emitter samples it on the CPU.',
        snippetTitle: 'Emit dissolve particles directly from a destroyed prop\'s mesh',
        snippet: `UNiagaraFunctionLibrary::OverrideSystemUserVariableStaticMesh(DissolveFX, TEXT("User.SourceMesh"), PropMeshComp->GetStaticMesh());`,
      },
      {
        name: 'SetTextureObject',
        signature: 'static void SetTextureObject(UNiagaraComponent* NiagaraSystem, const FString& OverrideName, UTexture* Texture)',
        summary: 'Assigns a runtime UTexture (or UTextureRenderTarget2D) to a Niagara Texture User Parameter.',
        params: [
          ['NiagaraSystem', 'Live UNiagaraComponent instance.'],
          ['OverrideName', 'Texture User Parameter name.'],
          ['Texture', 'Texture or Render Target to bind.'],
        ],
        blueprint: 'Set Texture Object',
        gotcha: 'Great for feeding dynamic Render Targets (like snow footprints or shockwave masks) directly into GPU Niagara emitters.',
        snippetTitle: 'Feed a dynamic Render Target into a GPU Niagara effect',
        snippet: `UNiagaraFunctionLibrary::SetTextureObject(FluidFX, TEXT("User.HeightMask"), DynamicRenderTarget);`,
      },
    ],
  },
];
