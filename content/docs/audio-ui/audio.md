---
title: "Audio Mixer, Cues & Modulation"
description: "Understand UE 5.9 audio: the Audio Mixer architecture, legacy Sound Cues, Classes and Mixes, Attenuation, Concurrency, Audio Modulation, Quartz, analysis, and playback."
section: audio-ui
order: 1
level: Intermediate
tags: [audio, audio-mixer, sound-cue, audio-modulation, quartz, audio-analysis, cpp]
updated: "2026-12-17"
official:
  - title: "Audio in Unreal Engine 5"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-in-unreal-engine-5?application_version=5.9"
  - title: "Audio Mixer Overview"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-mixer-overview-in-unreal-engine?application_version=5.9"
  - title: "Audio Modulation Quick Start Guide"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-modulation-quick-start-guide?application_version=5.9"
  - title: "Quartz Quick Start"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/quartz-quick-start?application_version=5.9"
  - title: "Audio Insights in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-insights-in-unreal-engine?application_version=5.9"
  - title: "Audio Synesthesia in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-synesthesia-in-unreal-engine?application_version=5.9"
---

UE 5.9 plays audio through the **Audio Mixer**, a multi-platform renderer that replaced per-platform audio backends. On it sit legacy **Sound Cues, Sound Classes, and Sound Mixes**, still supported for migration, and the newer **MetaSound**, **Audio Modulation**, **Quartz**, and **Audio Analysis** stack. For new projects, default to MetaSounds as the sound source and Audio Modulation for mixes; keep Sound Classes as routing buckets and Sound Cues only for existing content. Graph authoring is covered in [MetaSounds](doc:audio-ui/metasounds).

## The Audio Mixer architecture

The mixer is one shared engine module with a thin platform layer that opens devices and adapts hardware callbacks, so DSP and mixing features behave the same across platforms.

| Stage | Role |
| --- | --- |
| **Audio thread** | Chooses sounds and parameters: cues, classes, mixes, attenuation, concurrency. |
| **Audio render thread** | Runs source generation, filters, spatialization, submixing, and final mixing. |
| **Async tasks** | Decode compressed audio and run procedural sources such as synthesis or MetaSounds. |

Sources render as 32-bit float buffers. Compressed files decode asynchronously and sample-rate convert once to the mixer rate, including pitch scale; procedural sources callback per buffer. **Source buses** mix existing sources and can be spatialized like any source.

Each source passes built-in high/low-pass filters (for distance filtering and occlusion) plus an optional **Source Effect Chain**, then routes to a base submix at full volume and optionally to send submixes. The master submix is the root; its reverb and EQ children mainly serve legacy compatibility. Audio renders ahead in buffers: a missed deadline causes an **underrun** (pop, stutter, dropout), while rendering too far ahead adds latency.

## Sound assets and legacy features

| Asset | Role |
| --- | --- |
| **Sound Wave** | Imported audio (16-bit uncompressed WAV internally) with volume, pitch, looping, quality, and loading settings. |
| **Sound Cue** | Legacy runtime graph: wave players, modulators, random, delay, attenuation, branching. |
| **Sound Class** | Static parameter bucket (volume, pitch, filters) for groups like `SFX`, `Music`, `Voice`. |
| **Sound Mix** | Runtime adjusters on Sound Classes, including passive ducking modifiers. |
| **Sound Attenuation** | Distance falloff, spatialization, filters, occlusion, listener focus, reverb sends. |
| **Sound Concurrency** | Voice limits per group and the rule used when full. |
| **Sound Submix** | Routing and DSP node in the submix graph, with recording and analysis hooks. |
| **Audio Bus** | Named mono/stereo tap for real-time analysis or plugin routing. |

**Sound Cues** are parameter/action graphs, not DSP graphs: no sample-accurate scheduling, no arbitrary DSP, and one cue per variation in practice. **Sound Classes** are static, so projects accumulate duplicates and inheritance precedence is easy to misread. **Sound Mixes** add adjusters and ducking, but stacking mix instances with classes is hard to debug.

**Sound Attenuation** handles distance/shape falloff, spatialization, separate low/high-pass curves, async-trace occlusion, listener focus, and reverb sends. Multichannel assets (quad, 5.1, 7.1) are 2D-only; stereo can spatialize with stereo spread.

**Sound Concurrency** limits voices with a rule: `PreventNew`, `StopOldest`, `StopFarthestThenPreventNew`, `StopFarthestThenOldest`, `StopLowestPriority`, `StopQuietest`, or `StopLowestPriorityThenPreventNew`. Groups can chain (footsteps inside Foley inside SFX). Global polyphony is a separate per-platform limit; when reached, sounds are kept by final volume and priority.

## Playing sounds from C++ and Blueprint

Use **PlaySound** for fire-and-forget one-shots and **SpawnSound/CreateSound** when you need an audio component for parameters, stopping, or attachment.

:::tabs
:::tab C++
```cpp
// MyCharacter.h: UPROPERTY(EditAnywhere) TObjectPtr<USoundBase> FireSound, WindLoop;
//                   UPROPERTY(Transient) TObjectPtr<UAudioComponent> WindComponent;

void AMyCharacter::BeginPlay()
{
    Super::BeginPlay();

    // Fire-and-forget 2D one-shot.
    UGameplayStatics::PlaySound2D(this, FireSound, 0.8f, 1.0f, 0.0f, nullptr, this, true);

    // Looping MetaSound: keep the component to drive its Graph Inputs.
    WindComponent = UGameplayStatics::SpawnSound2D(this, WindLoop, 1.0f, 1.0f, 0.0f, nullptr, false, false);
    if (WindComponent)
    {
        WindComponent->SetFloatParameter(TEXT("PawnSpeed"), 300.0f);
    }

    // Spatialized one-shot.
    UGameplayStatics::PlaySoundAtLocation(this, FireSound, GetActorLocation(), GetActorRotation());
}
```
Include `Kismet/GameplayStatics.h` and `Components/AudioComponent.h`. These calls need only the `Engine` module; add `"AudioMixer"` when including Quartz headers.
:::
:::tab Blueprint
:::steps
1. On **Event Begin Play**, add **Spawn Sound 2D** (or **Spawn Sound Attached** for 3D loops). Set **Sound** to your asset.
2. For an uncontrolled one-shot, use **Play Sound 2D** or **Play Sound at Location** instead.
3. Drag off the returned **Return Value** and add **Set Float Parameter (Audio)** with the Graph Input name, or **Execute Trigger Parameter** for a Trigger input.
4. Store the component in a variable if other Blueprints must adjust it later.
:::
:::
:::

```blueprint
{
  "id": "one-shot",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 60,
  "title": "The IA_Fire Enhanced Input Started event plays a spatialized one-shot with Play Sound at Location at the actor's location and rotation",
  "caption": "Play Sound at Location is fire-and-forget. No component comes back, so you can't stop it or set parameters on it later. Use Spawn Sound at Location or Spawn Sound Attached when you need that handle.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Fire","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Completed"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":0,"row":0,"dy":30,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"rot","type":"pure","title":"Get Actor Rotation","subtitle":"Target is Actor","col":0,"row":0,"dy":10,"inputs":["object:Target=self"],"outputs":["rotator:Return Value"]},
    {"id":"ps","type":"function","title":"Play Sound at Location","subtitle":"Target is Gameplay Statics","col":1,"row":0,"inputs":["exec","object:Sound=SFX_RifleFire","vector:Location","rotator:Rotation","float:Volume Multiplier=0.8","float:Pitch Multiplier=1.0"],"outputs":["exec"]}
  ],
  "links": ["ia.started -> ps","loc.returnvalue -> ps.location","rot.returnvalue -> ps.rotation"],
  "comments": [
    {"title":"Spatialized one-shot","nodes":["ia","loc","rot","ps"],"color":"#3d86c6"}
  ]
}
```

```blueprint
{
  "id": "metasound-param",
  "graph": "Event Graph",
  "gapX": 50,
  "rowGap": 70,
  "title": "Top: Event BeginPlay spawns a looping wind MetaSound with Spawn Sound 2D and stores the returned Audio Component. Bottom: Event Tick checks the component with Is Valid and sets the MetaSound PawnSpeed float parameter from the length of the character's velocity",
  "caption": "Spawn Sound 2D returns an Audio Component, so store it to keep driving the MetaSound. On Tick, the Is Valid guard skips frames after the sound ends. Set Float Parameter then pushes PawnSpeed into the Graph Input with that exact name; a misspelled name does nothing. Use Execute Trigger Parameter the same way for Trigger inputs.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"ss","type":"function","title":"Spawn Sound 2D","subtitle":"Target is Gameplay Statics","col":1,"row":0,"inputs":["exec","object:Sound=MS_WindLoop","float:Volume Multiplier=1.0","float:Pitch Multiplier=1.0","bool:Auto Destroy=false"],"outputs":["exec","object:Return Value"]},
    {"id":"set","type":"set","col":2,"row":0,"inputs":["exec","object:Wind Component"],"outputs":["exec","object"]},
    {"id":"tick","type":"event","title":"Event Tick","col":0,"row":1,"outputs":["exec","float:Delta Seconds"]},
    {"id":"wc","type":"variable","title":"Wind Component","col":0,"row":1,"dy":30,"outputs":["object"]},
    {"id":"iv","type":"macro","title":"Is Valid","col":1,"row":1,"inputs":["exec","object:Input Object"],"outputs":["exec:Is Valid","exec:Is Not Valid"]},
    {"id":"vel","type":"pure","title":"Get Velocity","subtitle":"Target is Actor","col":1,"row":1,"dy":30,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"sfp","type":"function","title":"Set Float Parameter","subtitle":"Target is Audio Parameter Controller Interface","col":3,"row":1,"inputs":["exec","object:Target","name:In Name=PawnSpeed","float:In Float"],"outputs":["exec"]},
    {"id":"wc2","type":"variable","title":"Wind Component","col":2,"row":1,"dy":0,"align":"right","outputs":["object"]},
    {"id":"len","type":"pure","title":"Vector Length","col":2,"row":1,"dy":30,"inputs":["vector:A"],"outputs":["float:Return Value"]}
  ],
  "links": ["bp -> ss","ss -> set","ss.returnvalue -> set.windcomponent","tick -> iv","wc.out -> iv.inputobject","iv.isvalid -> sfp","wc2.out -> sfp.target","vel.returnvalue -> len.a","len.returnvalue -> sfp.infloat"],
  "comments": [
    {"title":"BeginPlay · keep the Audio Component","nodes":["bp","ss","set"],"color":"#3d86c6"},
    {"title":"Tick · drive the MetaSound Graph Input","nodes":["tick","wc","iv","vel","len","sfp","wc2"],"color":"#3fa35f"}
  ]
}
```

Audio components inherit `IAudioParameterControllerInterface`: `SetFloatParameter`, `SetBoolParameter`, `SetIntParameter`, `SetObjectParameter`, array variants, and `SetTriggerParameter`. Names must match MetaSound Graph Inputs; unknown names do nothing.

## Audio Modulation

Audio Modulation generalizes classes and mixes into **parameter buses**, each carrying one parameter type such as Volume, Pitch, LPF, or HPF frequency. Sources include Control Bus Mixes, Blueprint calls, gameplay code, and generators (LFO, AD Envelope, Envelope Follower). Sound Classes, MetaSound Sources, and Audio Components are destinations. Create a **Control Bus** (`Audio > Modulation > Control Bus`) for a named parameter, and a **Control Bus Mix** for stages that drive buses.

:::steps
1. Enable the **Audio Modulation** plugin and create `CB_Main` plus category buses (`CB_Music`, `CB_SFX`, `CB_Dialogue`).
2. In **Project Settings → Engine → Audio**, edit **Master Default Sound Class**: enable **Modulate** on Volume and add `CB_Main` to Volume Modulators. Add category buses on child classes.
3. For a MetaSound, open **Source** details, expand **Modulation**, set **Volume Routing** (for example **Union**), enable **Modulate**, and add the bus.
4. Create a Control Bus Mix with buses as Mix Stages. At runtime call **Activate Control Bus Mix**, then adjust with **Set Control Bus Mix** or **Set Control Bus Mix By Filter**.
5. Debug in PIE with `au.Debug.Modulation.Enable.Matrix 1`; filter with `au.Debug.Modulation.Filter.Buses` or `au.Debug.Modulation.Filter.Mixes` plus a substring.
:::

Put buses on Sound Classes for grouped routing rather than on every asset. Modulation does not walk the Sound Class parent hierarchy: every class that should respond must list its buses. In C++, `AudioModulationStatics` exposes the Blueprint functions for buses, mixes, values, and activation.

## Quartz: sample-accurate scheduling

Gameplay ticks are irregular and audio renders in buffers. A game-thread trigger may wait for the next buffer: 2048 samples at 48 kHz is about 43 ms, and 13 ms of thread latency pushes worst-case delay near 56 ms. **Quartz** schedules commands ahead to execute on a computed sample inside a future buffer.

| Quartz term | Meaning |
| --- | --- |
| **Quartz Subsystem** | Creates clocks, finds handles, queries latency; `UQuartzSubsystem::Get(World)`. |
| **Quartz Clock / Metronome** | Schedules events on the audio render thread and tracks bars, beats, and transport from BPM and time signature. |
| **Clock Handle** | Game-thread proxy (`UQuartzClockHandle`) used to control a clock. |
| **Quantization boundary** | Bar, beat, `1/32` through whole notes (including dotted/triplet), or tick; with multiplier and reference point (`Bar Relative`, `Transport Relative`, `Current Time Relative`). |

Create a clock, start it, and call `PlayQuantized` on an audio component. Subscribe to quantization events for beat-synced gameplay, or the command delegate for lifecycle events (`Queued`, `Canceled`, `Started`).

```cpp
#include "Quartz/QuartzSubsystem.h"
#include "Quartz/AudioMixerClockHandle.h"
#include "Kismet/GameplayStatics.h"
#include "Components/AudioComponent.h"

void AMyMusicActor::StartMetronome(USoundBase* TickSound)
{
    UQuartzSubsystem* Quartz = UQuartzSubsystem::Get(GetWorld());
    if (!Quartz || !TickSound) { return; }

    UQuartzClockHandle* Handle = Quartz->CreateNewClock(this, TEXT("MusicClock"), FQuartzClockSettings());
    if (!Handle) { return; }
    ClockHandle = Handle; // UPROPERTY(Transient) TObjectPtr<UQuartzClockHandle> keeps it alive

    // The clock handle parameter is passed by reference; set tempo to 120 BPM.
    Handle->SetBeatsPerMinute(this, FQuartzQuantizationBoundary(),
        FOnQuartzCommandEventBP(), Handle, 120.0f);

    if (UAudioComponent* TickComp = UGameplayStatics::CreateSound2D(this, TickSound))
    {
        FQuartzQuantizationBoundary Boundary;
        Boundary.Quantization = EQuartzCommandQuantization::Beat;
        TickComp->PlayQuantized(this, Handle, Boundary, FOnQuartzCommandEventBP());
    }
}
```

Quartz supports unusual meters through pulse overrides (for example 7/8 counted quarter, quarter, dotted quarter). Keep the `UQuartzClockHandle` referenced so it is not garbage-collected. Blueprint nodes include **Create New Clock**, **Get Handle for Clock**, **Start Clock**, **Set Beats Per Minute**, **Play Quantized**, and **Subscribe to All Quantization Events**.

## Audio Analysis

**Audio Synesthesia** (Beta) produces **non-real-time** assets. Enable the plugin and create `Audio Synesthesia NRT` assets under `Audio > Analysis > AudioSynesthesiaNRT`. Analysis runs in the editor when settings or the wave change; gameplay reads stored results at no runtime cost.

| Analyzer | Output |
| --- | --- |
| **LoudnessNRT** | Perceptual loudness over time, with analysis period, frequency range, curve type, and noise floor. |
| **ConstantQNRT** | Strength of perceptually spaced frequency bands, like a piano or multiband EQ. |
| **OnsetNRT** | Transient onsets with timestamps and strength, useful for beat-synced effects. |

In Blueprint, track the component with **Audio Playback Percent**, sample the analyzer at the current playback time, and drive scale, materials, or visuals.

**Real-time analysis** taps audio as it renders. `UAudioAnalyzer::StartAnalyzing(WorldContext, AudioBus)` analyzes an Audio Bus; submix delegates (`AddEnvelopeFollowerDelegate`, `AddSpectralAnalysisDelegate`) deliver envelopes or band magnitudes to Blueprint. In Niagara, **Play Audio** triggers particle sounds cheaply, **Play Persistent Audio** keeps a reference so volume, pitch, or location can change, and analysis data can drive effects through Blueprint or exported particle data. See [Niagara](doc:rendering/niagara).

## Audio Insights and profiling

**Audio Insights** (`Tools > Audio Insights`) profiles live PIE or standalone sessions, enabled by default through the **Audio Insights**, **Audio Insights Runtime**, and **Audio Modulation Insights** plugins. **Start Monitoring** inspects a session; **Start Recording** saves a trace.

Its tabs cover sounds and virtualized loops with live parameter plots, routing and metering, submix and bus levels, analyzers and output loudness against industry standards, modulation data, logs, and a Details inspector. For quick checks use `stat soundwave`, `stat soundcues`, and `Audio3DVisualize`; use Unreal Insights for audio CPU sampling and memory attribution. In 5.9, `UAudioInsightsQuerySubsystem` exposes trace queries to Blueprint and Python for devices, sounds, virtual loops, submixes, buses, loudness, events, signal flow, and history.

## 5.9 Python automation

The expanded 5.9 Python APIs cover audio editing, auditioning, and trace inspection.

- `unreal.AudioAssetEditorSubsystem` — set submix parents and endpoint types, edit graph comments, save `AudioSettings`, import/reimport Sound Waves, and query attenuation gain or max distance. Edits stay in memory until saved.
- `unreal.AudioPreviewSubsystem` — audition a sound or loop region, set float/int/bool/trigger parameters on a playing MetaSound, and stop or await completion.
- `unreal.AudioInsightsQuerySubsystem` — query the running Audio Insights trace analysis.

For example, `unreal.get_editor_subsystem(unreal.AudioPreviewSubsystem)` followed by `preview_sound(sound)` and `set_preview_float_parameter("PawnSpeed", 500.0)` auditions a MetaSound and changes an input. See [Editor Automation with Python](doc:editor/python-scripting) and [Console Commands & CVars](doc:reference/console-commands-cvars).

## Performance checklist

- Limit voices with **Sound Concurrency** before raising global polyphony; use priority and volume scaling to protect important sounds.
- Use **PlaySound** for short one-shots; spawn components only when control is needed.
- Prefer 2D playback for UI, music, and ambience; multichannel assets are 2D-only anyway.
- Budget submix effects and source effect chains; they cost CPU per active voice or submix.
- Set Sound Wave compression quality per platform and profile with Audio Insights and `stat` commands — underruns usually mean render-thread CPU saturation, not decoding.

:::warning Sound Cues are legacy
Sound Cues still work but lack sample-accurate timing and arbitrary DSP. Use MetaSounds for new procedural or responsive designs. See [MetaSounds](doc:audio-ui/metasounds).
:::

## Where to go next

- [MetaSounds](doc:audio-ui/metasounds) — DSP graphs, nodes, inputs, presets, Builder API, and performance.
- [UMG, Slate & Common UI](doc:audio-ui/umg-slate) — HUDs and menus for volume controls and subtitles.
- [Profiling with Unreal Insights](doc:build/profiling-insights) — capture CPU, memory, and audio traces.
