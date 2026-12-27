// Wave 4 — MetaSounds, Quartz, Submixes & Media (7 classes)
export const AUDIO_MEDIA = [
  {
    name: 'UMetaSoundSource',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'MetasoundEngine',
    buildCs: 'MetasoundEngine',
    include: 'MetasoundSource.h',
    kind: 'USoundBase class',
    inherits: ['USoundBase', 'UObject'],
    children: [],
    oneLiner: 'Procedural, node-graph audio asset in Unreal Engine 5 — plays like any USoundBase while accepting live C++/Blueprint float, bool, and trigger parameters at sample-accurate speed.',
    overview: 'UMetaSoundSource is Unreal Engine 5\'s modern audio-synthesis and interactive sound-design asset. Unlike static USoundWaves, a MetaSound runs a DSP graph on the audio thread — synthesizing footsteps, engine RPM loops, dynamic music layers, and procedural impacts driven by live gameplay parameters via UAudioComponent (SetFloatParameter, SetTriggerParameter). Add "MetasoundEngine" to Build.cs.',
    whenToUse: 'Use UMetaSoundSource for interactive vehicle engines, layered combat music, procedural weapon audio, or any sound that responds dynamically to gameplay parameters.',
    properties: [
      { name: 'OutputFormat', type: 'EMetaSoundOutputAudioFormat', desc: 'Channel configuration of the MetaSound output (Mono, Stereo, Quad, 5.1, 7.1).' },
      { name: 'bLooping', type: 'bool', desc: 'Indicates whether the MetaSound graph loops indefinitely until stopped or triggered off.' },
    ],
    lifecycle: [
      { name: 'Play() on UAudioComponent', desc: 'Spawns an audio-thread MetaSound instance and fires its OnPlay input trigger.' },
    ],
    functions: [
      {
        name: 'IsPlayable',
        signature: 'virtual bool IsPlayable() const override',
        summary: 'Returns true if the MetaSound graph compiled cleanly and is ready to play at runtime.',
        params: [],
        blueprint: 'Is Playable',
        gotcha: 'Check IsPlayable() in automated tests or asset validation tools to catch broken MetaSound graph inputs early.',
        snippetTitle: 'Play a MetaSound engine loop and drive its RPM parameter from C++',
        snippet: `if (EngineMetaSound && EngineMetaSound->IsPlayable())
{
    EngineAudioComp->SetSound(EngineMetaSound);
    EngineAudioComp->Play();
    EngineAudioComp->SetFloatParameter(TEXT("RPM"), CurrentRPM);
    EngineAudioComp->SetTriggerParameter(TEXT("GearShift"));
}`,
      },
      {
        name: 'GetDuration',
        signature: 'virtual float GetDuration() const override',
        summary: 'Returns the sound\'s duration in seconds (or INDEFINITELY_LOOPING_DURATION for looping/one-shot procedural graphs).',
        params: [],
        blueprint: 'Get Duration',
        gotcha: 'Procedural MetaSounds without a fixed duration return INDEFINITELY_LOOPING_DURATION — bind UAudioComponent::OnAudioFinished instead of relying on GetDuration() timers.',
        snippetTitle: 'Bind OnAudioFinished rather than assuming a fixed MetaSound length',
        snippet: `AudioComp->OnAudioFinished.AddDynamic(this, &AMyWeapon::OnShotSoundFinished);
AudioComp->SetSound(WeaponMetaSound);
AudioComp->Play();`,
      },
      {
        name: 'InitParameters',
        signature: 'virtual void InitParameters(TArray<FAudioParameter>& ParamsToInit, FName InFeatureName) override',
        summary: 'Populates default MetaSound input parameter values before playback starts.',
        params: [
          ['ParamsToInit', 'Array of FAudioParameter structs to initialize.'],
          ['InFeatureName', 'Optional feature context name.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'You can pass initial parameters before Play() via AudioComp->SetFloatParameter() so the very first audio buffer already uses the right value.',
        snippetTitle: 'Set initial MetaSound parameters before calling Play()',
        snippet: `AudioComp->SetSound(FootstepMetaSound);
AudioComp->SetIntParameter(TEXT("SurfaceIndex"), static_cast<int32>(SurfaceType));
AudioComp->SetFloatParameter(TEXT("SpeedAlpha"), SpeedRatio);
AudioComp->Play();`,
      },
    ],
    related: ['UAudioComponent', 'UQuartzSubsystem', 'USoundSubmix', 'USoundAttenuation'],
  },
  {
    name: 'UQuartzSubsystem',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'AudioMixer',
    buildCs: 'AudioMixer',
    include: 'Quartz/QuartzSubsystem.h',
    kind: 'UTickableWorldSubsystem class',
    inherits: ['UTickableWorldSubsystem', 'UWorldSubsystem', 'USubsystem', 'UObject'],
    children: [],
    oneLiner: 'Sample-accurate musical clock subsystem for rhythm games, beat-synced VFX, quantized music transitions, and tempo-locked gameplay events.',
    overview: 'UQuartzSubsystem bridges the Game Thread and Audio Render Thread so sounds and gameplay callbacks fire on exact musical subdivisions (bars, beats, eighth/sixteenth notes) with zero frame-rate jitter. Create named UQuartzClockHandle clocks through this subsystem, set BPM and time signature, and schedule quantized sound playback. Add "AudioMixer" to Build.cs.',
    whenToUse: 'Use UQuartzSubsystem for rhythm mechanics, beat-synced combat music transitions, musical stingers, or synchronizing Niagara VFX and animations to audio tempo.',
    properties: [],
    lifecycle: [
      { name: 'CreateNewClock()', desc: 'Creates and registers a named musical clock on the audio thread.' },
    ],
    functions: [
      {
        name: 'CreateNewClock',
        signature: 'UQuartzClockHandle* CreateNewClock(const UObject* WorldContextObject, FName ClockName, FQuartzClockSettings InSettings, bool bOverrideSettingsIfClockExists = false, bool bUseAudioEngineClockManager = true)',
        summary: 'Creates (or retrieves) a named sample-accurate musical clock with a given time signature.',
        params: [
          ['WorldContextObject', 'World context object (e.g. this).'],
          ['ClockName', 'Unique FName identifying this clock (e.g. "CombatMusicClock").'],
          ['InSettings', 'FQuartzClockSettings defining TimeSignature (NumBeats, BeatType).'],
          ['bOverrideSettingsIfClockExists', 'If true, overwrites settings if ClockName already exists.'],
          ['bUseAudioEngineClockManager', 'True to bind to the world\'s active AudioDevice clock manager.'],
        ],
        blueprint: 'Create New Clock',
        gotcha: 'Creating a clock does NOT start it automatically — call ClockHandle->SetBeatsPerMinute() and ClockHandle->StartClock()!',
        snippetTitle: 'Create and start a 128 BPM 4/4 Quartz musical clock',
        snippet: `UQuartzSubsystem* Quartz = GetWorld()->GetSubsystem<UQuartzSubsystem>();
FQuartzClockSettings Settings;
Settings.TimeSignature.NumBeats = 4;
Settings.TimeSignature.BeatType = EQuartzTimeSignatureQuantization::QuarterNote;

UQuartzClockHandle* Clock = Quartz->CreateNewClock(this, TEXT("MainBeat"), Settings, true);
FQuartzQuantizationBoundary Immediate;
Clock->SetBeatsPerMinute(this, Immediate, FOnQuartzCommandEventBP(), Clock, 128.f);
Clock->StartClock(this, Clock);`,
      },
      {
        name: 'GetHandleForClock',
        signature: 'UQuartzClockHandle* GetHandleForClock(const UObject* WorldContextObject, FName ClockName)',
        summary: 'Retrieves an existing UQuartzClockHandle by name so any actor or subsystem can sync to the same beat.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['ClockName', 'Name of the previously created clock.'],
        ],
        blueprint: 'Get Handle for Clock',
        gotcha: 'Returns nullptr if the clock has not been created yet — check DoesClockExist() first if order of BeginPlay is uncertain.',
        snippetTitle: 'Look up the active music clock from a rhythm-reactive light actor',
        snippet: `if (UQuartzSubsystem* Quartz = GetWorld()->GetSubsystem<UQuartzSubsystem>())
{
    if (UQuartzClockHandle* Clock = Quartz->GetHandleForClock(this, TEXT("MainBeat")))
    {
        Clock->SubscribeToQuantizationEvent(this, EQuartzCommandQuantization::Beat, OnBeatDelegate, Clock);
    }
}`,
      },
      {
        name: 'DoesClockExist',
        signature: 'bool DoesClockExist(const UObject* WorldContextObject, FName ClockName)',
        summary: 'Checks whether a Quartz clock with ClockName is currently active in this world.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['ClockName', 'Clock name to test.'],
        ],
        blueprint: 'Does Clock Exist',
        gotcha: 'Clocks live per-world by default and are cleaned up on map travel.',
        snippetTitle: 'Guard against creating duplicate Quartz clocks',
        snippet: `if (!Quartz->DoesClockExist(this, TEXT("MainBeat")))
{
    MainClock = Quartz->CreateNewClock(this, TEXT("MainBeat"), Settings);
}`,
      },
      {
        name: 'DeleteClockByName',
        signature: 'void DeleteClockByName(const UObject* WorldContextObject, FName ClockName)',
        summary: 'Stops and removes a Quartz clock when a musical sequence or rhythm minigame ends.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['ClockName', 'Name of the clock to remove.'],
        ],
        blueprint: 'Delete Clock by Name',
        gotcha: 'Any cached UQuartzClockHandle pointing to a deleted clock becomes inert; clear your UPROPERTY pointer after deleting.',
        snippetTitle: 'Clean up the boss-fight Quartz clock after victory',
        snippet: `Quartz->DeleteClockByName(this, TEXT("BossPhaseClock"));`,
      },
    ],
    related: ['UQuartzClockHandle', 'UMetaSoundSource', 'UAudioComponent'],
  },
  {
    name: 'UQuartzClockHandle',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'AudioMixer',
    buildCs: 'AudioMixer',
    include: 'Quartz/AudioMixerClockHandle.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Controller handle for a running Quartz musical clock — starts/stops tempo, changes BPM, subscribes to beat events, and schedules beat-synced audio.',
    overview: 'UQuartzClockHandle is the object returned by UQuartzSubsystem::CreateNewClock(). Use it to start/pause/resume the clock, change BPM on a musical boundary, subscribe Gameplay/VFX delegates to exact beats or bars, and pass into UAudioComponent::PlayQuantized() so audio tracks start in perfect phase lock. Add "AudioMixer" to Build.cs.',
    whenToUse: 'Keep a UPROPERTY pointer to UQuartzClockHandle on your Music Manager or Rhythm Controller to drive tempo changes, beat callbacks, and quantized sound playback.',
    properties: [],
    lifecycle: [
      { name: 'StartClock() / StopClock()', desc: 'Starts or stops the sample-accurate audio-thread metronome.' },
    ],
    functions: [
      {
        name: 'StartClock',
        signature: 'void StartClock(const UObject* WorldContextObject, UQuartzClockHandle*& ClockHandle)',
        summary: 'Starts the musical clock ticking on the audio thread.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['ClockHandle', 'Reference to this handle (for Blueprint chaining).'],
        ],
        blueprint: 'Start Clock',
        gotcha: 'Subscribe to beat events and schedule initial quantized sounds right before or right after StartClock() so you don\'t miss Beat 1.',
        snippetTitle: 'Start the Quartz clock and launch a quantized music stem on the next bar',
        snippet: `FQuartzQuantizationBoundary NextBar;
NextBar.Quantization = EQuartzCommandQuantization::Bar;
NextBar.Multiplier = 1.f;
NextBar.CountingReferencePoint = EQuartzCommandCountingReference::CurrentTimeRelative;

MusicAudioComp->PlayQuantized(this, MusicClock, NextBar, OnQuantizedDelegate);
MusicClock->StartClock(this, MusicClock);`,
      },
      {
        name: 'SetBeatsPerMinute',
        signature: 'void SetBeatsPerMinute(const UObject* WorldContextObject, const FQuartzQuantizationBoundary& QuantizationBoundary, const FOnQuartzCommandEventBP& Delegate, UQuartzClockHandle*& ClockHandle, float BeatsPerMinute = 60.f)',
        summary: 'Changes the clock\'s tempo (BPM) either immediately or quantized to the next beat/bar boundary.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['QuantizationBoundary', 'When the tempo change should take effect.'],
          ['Delegate', 'Callback notified when the command is queued/started.'],
          ['ClockHandle', 'Handle reference.'],
          ['BeatsPerMinute', 'New tempo in BPM (e.g. 140.0f).'],
        ],
        blueprint: 'Set Beats Per Minute',
        gotcha: 'Passing 0 or negative BPM is clamped/ignored; use PauseClock() to halt playback instead of setting BPM to 0.',
        snippetTitle: 'Ramp music tempo up to 150 BPM on the next bar during a boss enrage',
        snippet: `FQuartzQuantizationBoundary OnNextBar;
OnNextBar.Quantization = EQuartzCommandQuantization::Bar;
MusicClock->SetBeatsPerMinute(this, OnNextBar, FOnQuartzCommandEventBP(), MusicClock, 150.f);`,
      },
      {
        name: 'SubscribeToQuantizationEvent',
        signature: 'void SubscribeToQuantizationEvent(const UObject* WorldContextObject, EQuartzCommandQuantization InQuantizationBoundary, const FOnQuartzMetronomeEventBP& OnQuantizationEvent, UQuartzClockHandle*& ClockHandle)',
        summary: 'Subscribes a callback that fires on the Game Thread every time the specified musical division (Beat, Bar, EighthNote, etc.) occurs.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['InQuantizationBoundary', 'Subdivision to listen for (Beat, Bar, SixteenthNote, etc.).'],
          ['OnQuantizationEvent', 'Delegate receiving (ClockName, QuantizationType, NumBars, Beat, BeatFraction).'],
          ['ClockHandle', 'Handle reference.'],
        ],
        blueprint: 'Subscribe to Quantization Event',
        gotcha: 'Unsubscribe when your actor is destroyed or paused so old callbacks don\'t keep firing.',
        snippetTitle: 'Pulse emissive club lights on every quarter-note beat',
        snippet: `FOnQuartzMetronomeEventBP BeatEvent;
BeatEvent.BindUFunction(this, TEXT("OnBeatPulse"));
MusicClock->SubscribeToQuantizationEvent(this, EQuartzCommandQuantization::Beat, BeatEvent, MusicClock);`,
      },
      {
        name: 'GetCurrentTimestamp',
        signature: 'FQuartzTransportTimeStamp GetCurrentTimestamp(const UObject* WorldContextObject)',
        summary: 'Returns the clock\'s current Bar, Beat, BeatFraction, and elapsed Seconds for rhythm-window accuracy checks.',
        params: [
          ['WorldContextObject', 'World context object.'],
        ],
        blueprint: 'Get Current Timestamp',
        gotcha: 'Ideal for rhythm-game input grading: compare BeatFraction against 0.0 / 1.0 to score Perfect vs Good hits.',
        snippetTitle: 'Grade a player\'s parry input against the nearest musical beat',
        snippet: `const FQuartzTransportTimeStamp Stamp = MusicClock->GetCurrentTimestamp(this);
const float DistFromBeat = FMath::Min(Stamp.BeatFraction, 1.f - Stamp.BeatFraction);
const bool bPerfectTiming = (DistFromBeat <= 0.12f);`,
      },
    ],
    related: ['UQuartzSubsystem', 'UMetaSoundSource', 'UAudioComponent'],
  },
  {
    name: 'USoundSubmix',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Sound/SoundSubmix.h',
    kind: 'USoundSubmixWithParentBase class',
    inherits: ['USoundSubmixWithParentBase', 'USoundSubmixBase', 'UObject'],
    children: [],
    oneLiner: 'Real-time audio mixing bus for routing groups of sounds through shared DSP effects (reverb, EQ, compression, ducking) and envelope/spectrum analysis.',
    overview: 'USoundSubmix is Unreal Audio Mixer\'s real-time bus architecture (analogous to buses in FMOD/Wwise or a DAW). Route SFX, Dialogue, Music, or Ambience into hierarchical submixes to apply shared reverb/compressor effect chains, duck music when voice-over plays, record audio output, or drive audio-reactive VFX from live FFT spectrum data.',
    whenToUse: 'Use USoundSubmix for global audio mixing buses (Master, Music, SFX, Dialogue), underwater/concussion low-pass filters, reverb sends, and audio-reactive spectrum analysis.',
    properties: [
      { name: 'SubmixEffectChain', type: 'TArray<TObjectPtr<USoundEffectSubmixPreset>>', desc: 'Ordered chain of DSP effects (EQ, Reverb, Compressor, Filter) applied to all audio routed through this bus.' },
      { name: 'OutputVolumeModulation', type: 'FSoundModulationDestinationSettings', desc: 'Modulation-capable output volume gain for this submix.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetSubmixOutputVolume',
        signature: 'void SetSubmixOutputVolume(const UObject* WorldContextObject, float InOutputVolume)',
        summary: 'Sets the linear output volume multiplier (0.0–1.0+) for all audio passing through this submix.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['InOutputVolume', 'Linear gain (0.0 = mute, 1.0 = unity).'],
        ],
        blueprint: 'Set Submix Output Volume',
        gotcha: 'For smooth player settings sliders without clicks, prefer Audio Modulation Control Buses or interpolate volume over 50–100 ms.',
        snippetTitle: 'Apply a player\'s Music volume slider to the Music submix',
        snippet: `if (MusicSubmix)
{
    MusicSubmix->SetSubmixOutputVolume(this, FMath::Clamp(SavedMusicVolume, 0.f, 1.f));
}`,
      },
      {
        name: 'StartSpectralAnalysis',
        signature: 'void StartSpectralAnalysis(const UObject* WorldContextObject, EFFTSize FFTSize = EFFTSize::DefaultSize, EFFTPeakInterpolationMethod InterpolationMethod = EFFTPeakInterpolationMethod::Linear, EFFTWindowType WindowType = EFFTWindowType::Hann, float HopSize = 0, EAudioSpectrumType SpectrumType = EAudioSpectrumType::MagnitudeSpectrum)',
        summary: 'Begins real-time FFT frequency analysis on this submix so gameplay or Niagara VFX can react to bass, mid, and treble energy.',
        params: [
          ['WorldContextObject', 'World context object.'],
          ['FFTSize', 'Resolution of the FFT window (default 512).'],
          ['InterpolationMethod', 'Peak interpolation method.'],
          ['WindowType', 'FFT windowing function (Hann is standard).'],
          ['HopSize', 'Samples between FFT frames (0 = default).'],
          ['SpectrumType', 'MagnitudeSpectrum or PowerSpectrum.'],
        ],
        blueprint: 'Start Spectral Analysis',
        gotcha: 'Always pair with StopSpectralAnalysis() when leaving the scene so the audio thread does not run unused FFTs.',
        snippetTitle: 'Start FFT spectrum analysis on the Music submix to drive an audio-reactive shader',
        snippet: `MusicSubmix->StartSpectralAnalysis(this);
TArray<float> Frequencies = { 60.f, 250.f, 1000.f, 4000.f };
TArray<float> Magnitudes;
MusicSubmix->GetMagnitudeForFrequencies(this, Frequencies, Magnitudes);`,
      },
      {
        name: 'StartEnvelopeFollowing',
        signature: 'void StartEnvelopeFollowing(const UObject* WorldContextObject)',
        summary: 'Starts tracking real-time amplitude (loudness) on this submix — great for lip-sync jaw movement or ducking triggers.',
        params: [
          ['WorldContextObject', 'World context object.'],
        ],
        blueprint: 'Start Envelope Following',
        gotcha: 'Bind OnSubmixEnvelope to receive envelope amplitude callbacks automatically.',
        snippetTitle: 'Track Dialogue submix loudness to drive simple NPC lip-flap',
        snippet: `DialogueSubmix->StartEnvelopeFollowing(this);
DialogueSubmix->AddEnvelopeFollowerDelegate(this, OnDialogueEnvelopeBP);`,
      },
    ],
    related: ['UAudioComponent', 'UMetaSoundSource', 'USoundAttenuation'],
  },
  {
    name: 'USoundAttenuation',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Sound/SoundAttenuation.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Reusable 3D spatialization asset controlling how sound volume, low-pass filtering, occlusion, and reverb fall off over distance.',
    overview: 'USoundAttenuation encapsulates FSoundAttenuationSettings — distance falloff shape (Sphere, Capsule, Box, Cone), inner radius and falloff distance, binaural/HRTF spatialization, air absorption high-frequency rolloff, line-of-sight occlusion traces, and submix reverb sends. Share a small set of Attenuation assets (Footsteps, Gunshots, Dialogue, Ambient) across hundreds of sounds.',
    whenToUse: 'Assign USoundAttenuation assets to 3D world sounds (or pass them to UGameplayStatics::PlaySoundAtLocation) so audio feels grounded in 3D space.',
    properties: [
      { name: 'Attenuation', type: 'FSoundAttenuationSettings', desc: 'Complete struct of distance falloff, spatialization, air absorption, occlusion, and reverb send settings.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'Attenuation (FSoundAttenuationSettings)',
        signature: 'FSoundAttenuationSettings Attenuation',
        summary: 'Configures FalloffDistance, AttenuationShapeExtents, bSpatialize, bEnableOcclusion, and ReverbSendLevelRange.',
        params: [],
        blueprint: 'Make Sound Attenuation Settings',
        gotcha: 'Enabling bEnableOcclusion runs async line traces per active sound — reserve it for important sounds (gunfire, voices, alarms) rather than 50 tiny crickets.',
        snippetTitle: 'Play a 3D explosion with a shared USoundAttenuation asset',
        snippet: `UGameplayStatics::PlaySoundAtLocation(
    this, ExplosionSound, ImpactLocation, 1.0f, 1.0f, 0.0f, ExplosionAttenuation);`,
      },
      {
        name: 'AdjustAttenuation (via UAudioComponent)',
        signature: 'void UAudioComponent::AdjustAttenuation(const FSoundAttenuationSettings& InAttenuationSettings)',
        summary: 'Overrides attenuation settings dynamically on a playing UAudioComponent without mutating the shared USoundAttenuation asset.',
        params: [
          ['InAttenuationSettings', 'Modified copy of FSoundAttenuationSettings applied to this component only.'],
        ],
        blueprint: 'Adjust Attenuation',
        gotcha: 'Never mutate a shared USoundAttenuation asset\'s properties at runtime — copy its Attenuation struct and call AdjustAttenuation() on the component.',
        snippetTitle: 'Extend an alarm\'s audible falloff distance when a bulkhead door opens',
        snippet: `if (AlarmAttenuation)
{
    FSoundAttenuationSettings Custom = AlarmAttenuation->Attenuation;
    Custom.FalloffDistance = bDoorOpen ? 4500.f : 1200.f;
    AlarmAudioComp->AdjustAttenuation(Custom);
}`,
      },
    ],
    related: ['UAudioComponent', 'USoundSubmix', 'UMetaSoundSource'],
  },
  {
    name: 'UMediaPlayer',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'MediaAssets',
    buildCs: 'MediaAssets',
    include: 'MediaPlayer.h',
    kind: 'UObject class',
    inherits: ['UObject'],
    children: [],
    oneLiner: 'Video and audio stream controller for cutscenes, in-world TV screens, animated loading backgrounds, and live streams.',
    overview: 'UMediaPlayer opens and controls media sources (MP4/H.264/VP9 files via UFileMediaSource, playlists via UMediaPlaylist, or network streams via UStreamMediaSource) and outputs video frames to a linked UMediaTexture and audio to a UMediaSoundComponent. Add "MediaAssets" to Build.cs.',
    whenToUse: 'Use UMediaPlayer for pre-rendered cinematics, animated UI/menu backdrops, security camera monitors, or in-world billboard videos.',
    properties: [
      { name: 'PlayOnOpen', type: 'bool', desc: 'Automatically starts playback as soon as OpenSource() finishes buffering.' },
      { name: 'OnMediaOpened', type: 'FOnMediaPlayerMediaOpened', desc: 'Delegate broadcast when the media source finishes opening asynchronously.' },
      { name: 'OnEndReached', type: 'FOnMediaPlayerMediaEvent', desc: 'Delegate broadcast when playback reaches the end of the video.' },
    ],
    lifecycle: [
      { name: 'OpenSource() → OnMediaOpened → Play() → Close()', desc: 'Asynchronous lifecycle for opening, playing, and releasing media decoders.' },
    ],
    functions: [
      {
        name: 'OpenSource',
        signature: 'bool OpenSource(UMediaSource* MediaSource)',
        summary: 'Asynchronously opens a UMediaSource asset (such as a UFileMediaSource pointing to Content/Movies/Intro.mp4).',
        params: [
          ['MediaSource', 'The UMediaSource asset to open.'],
        ],
        blueprint: 'Open Source',
        gotcha: 'Put video files inside Content/Movies/ so Unreal\'s packaging pipeline copies them into the staged build automatically!',
        snippetTitle: 'Open and play an intro cutscene video with an end-of-video callback',
        snippet: `if (MediaPlayer && IntroMediaSource)
{
    MediaPlayer->OnEndReached.AddDynamic(this, &AMyIntroController::OnCutsceneEnded);
    MediaPlayer->PlayOnOpen = true;
    MediaPlayer->OpenSource(IntroMediaSource);
}`,
      },
      {
        name: 'Play',
        signature: 'bool Play()',
        summary: 'Starts or resumes playback at 1.0x speed.',
        params: [],
        blueprint: 'Play',
        gotcha: 'Calling Play() before OnMediaOpened fires returns false; either set PlayOnOpen = true or call Play() inside your OnMediaOpened handler.',
        snippetTitle: 'Resume a paused in-world TV monitor',
        snippet: `if (TVMediaPlayer && TVMediaPlayer->IsPaused())
{
    TVMediaPlayer->Play();
}`,
      },
      {
        name: 'Seek',
        signature: 'bool Seek(const FTimespan& Time)',
        summary: 'Jumps playback to a specific timestamp inside the video.',
        params: [
          ['Time', 'Target timestamp as FTimespan (e.g. FTimespan::FromSeconds(15.0)).'],
        ],
        blueprint: 'Seek',
        gotcha: 'Not all streaming formats support arbitrary seeking; check SupportsSeeking() first.',
        snippetTitle: 'Skip forward 10 seconds in a briefing video',
        snippet: `if (MediaPlayer->SupportsSeeking())
{
    MediaPlayer->Seek(MediaPlayer->GetTime() + FTimespan::FromSeconds(10.0));
}`,
      },
      {
        name: 'Close',
        signature: 'void Close()',
        summary: 'Stops playback and releases the underlying hardware/software video decoder.',
        params: [],
        blueprint: 'Close',
        gotcha: 'Always call Close() when a cutscene or TV screen is no longer needed to free GPU video decoder slots and RAM.',
        snippetTitle: 'Release the video decoder when leaving the main menu',
        snippet: `if (MenuBgPlayer)
{
    MenuBgPlayer->Close();
}`,
      },
    ],
    related: ['UMediaTexture', 'UUserWidget', 'UMaterialInstanceDynamic'],
  },
  {
    name: 'UMediaTexture',
    category: 'MetaSounds, Quartz & Media',
    categoryId: 'audio-media',
    accent: 'indigo',
    module: 'MediaAssets',
    buildCs: 'MediaAssets',
    include: 'MediaTexture.h',
    kind: 'UTexture class',
    inherits: ['UTexture', 'UStreamableRenderAsset', 'UObject'],
    children: [],
    oneLiner: 'Live GPU texture updated every frame by a UMediaPlayer — plug it into any Material or UMG Image widget to display video.',
    overview: 'UMediaTexture receives decoded video frames from an assigned UMediaPlayer and exposes them as a standard UTexture you can sample in world Materials (TVs, holograms, billboards) or UI Materials (fullscreen cutscenes, animated menus). Add "MediaAssets" to Build.cs.',
    whenToUse: 'Pair UMediaTexture with UMediaPlayer whenever you need to display video playback on a 3D mesh material or inside a UMG UUserWidget.',
    properties: [
      { name: 'MediaPlayer', type: 'TObjectPtr<UMediaPlayer>', desc: 'The UMediaPlayer feeding decoded video frames into this texture.' },
      { name: 'AutoClear', type: 'bool', desc: 'Clears the texture to ClearColor when playback stops instead of freezing on the last frame.' },
      { name: 'ClearColor', type: 'FLinearColor', desc: 'Fallback color shown when AutoClear is enabled and no video is playing.' },
    ],
    lifecycle: [
      { name: 'UpdateResource()', desc: 'Reinitializes the GPU texture resource after changing the linked MediaPlayer.' },
    ],
    functions: [
      {
        name: 'SetMediaPlayer',
        signature: 'void SetMediaPlayer(UMediaPlayer* NewMediaPlayer)',
        summary: 'Binds this texture to pull video frames from NewMediaPlayer (or nullptr to unbind).',
        params: [
          ['NewMediaPlayer', 'The UMediaPlayer that will drive this texture.'],
        ],
        blueprint: 'Set Media Player',
        gotcha: 'Remember to set Sampler Type = External (or Color depending on platform/material) in the Material\'s TextureSample node if needed, and call UpdateResource() if creating a UMediaTexture dynamically in C++.',
        snippetTitle: 'Create a runtime MediaTexture and bind it to a TV screen material',
        snippet: `UMediaTexture* TVTex = NewObject<UMediaTexture>(this);
TVTex->SetMediaPlayer(TVMediaPlayer);
TVTex->AutoClear = true;
TVTex->UpdateResource();

UMaterialInstanceDynamic* ScreenDMI = TVMesh->CreateAndSetMaterialInstanceDynamic(0);
ScreenDMI->SetTextureParameterValue(TEXT("VideoFeed"), TVTex);`,
      },
      {
        name: 'GetWidth',
        signature: 'int32 GetWidth() const',
        summary: 'Returns the current decoded video frame width in pixels.',
        params: [],
        blueprint: 'Get Width',
        gotcha: 'Returns 0 until the MediaPlayer has opened the source and decoded its first frame; query inside OnMediaOpened or after first frame.',
        snippetTitle: 'Match a UI AspectRatioBox to the playing video\'s resolution',
        snippet: `const int32 W = VideoTexture->GetWidth();
const int32 H = VideoTexture->GetHeight();
if (W > 0 && H > 0)
{
    const float Aspect = static_cast<float>(W) / static_cast<float>(H);
}`,
      },
      {
        name: 'GetAspectRatio',
        signature: 'float GetAspectRatio() const',
        summary: 'Returns the video\'s aspect ratio (Width / Height), or 0.0f if no frame is available yet.',
        params: [],
        blueprint: 'Get Aspect Ratio',
        gotcha: 'Guard against 0.0f before dividing or applying to a UI layout slot.',
        snippetTitle: 'Query the video aspect ratio safely',
        snippet: `const float Ratio = VideoTexture->GetAspectRatio();`,
      },
    ],
    related: ['UMediaPlayer', 'UMaterialInstanceDynamic', 'UUserWidget'],
  },
];
