---
title: "MetaSounds"
description: "Author sample-accurate procedural audio in UE 5.9 with MetaSounds: DSP graphs, Wave Players, triggers, Graph Inputs, presets, Builder API, and performance tips."
section: audio-ui
order: 2
level: Intermediate
tags: [metasounds, audio, dsp, sound-design, procedural-audio, python]
updated: "2026-12-17"
official:
  - title: "MetaSounds: The Next Generation Sound Sources in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-the-next-generation-sound-sources-in-unreal-engine?application_version=5.9"
  - title: "MetaSounds Reference Guide"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-reference-guide-in-unreal-engine?application_version=5.9"
  - title: "MetaSounds Quick Start"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/metasounds-quick-start?application_version=5.9"
  - title: "MetaSound Builder API"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/metasound-builder-api-in-unreal-engine?application_version=5.9"
---

**MetaSound** is Unreal Engine's high-performance sound-source system and the intended replacement for Sound Cues. You author a **Digital Signal Processing (DSP) graph** — oscillators, samples, filters, envelopes, delays, triggers, and math — that generates and shapes audio at runtime.

Every MetaSound renders its graph in parallel with other sounds, with sample-accurate timing and control at the audio buffer level. It supports both Wave playback and fully synthetic sound, and gameplay drives it through parameters and triggers. For mixer architecture, modulation, and playback details, see [Audio Mixer, Cues & Modulation](doc:audio-ui/audio).

## Why MetaSounds replaced Sound Cues

MetaSounds compile to an optimized static, non-virtual C++ operator graph, pass data between nodes by reference, and render asynchronously alongside audio decoding. Unlike Sound Cues, that gives arbitrary DSP, audio-rate parameter modulation, and sample-accurate triggers from gameplay, nodes, or the graph itself.

MetaSounds cover common Sound Cue features (random Waves, volume/pitch variation, attenuation, delays, branching) and add synthesis and effects inside the source, graph composition, sample-accurate Wave Player concatenation, presets, interfaces, and Audio Modulation bus reads.

## Asset types and reuse

| Asset | Purpose |
| --- | --- |
| **MetaSound Source** | Complete sound source playable from Blueprint, C++, Sequencer, or an Ambient Sound actor. **Source** details hold attenuation, volume, pitch, sound class, and modulation settings. |
| **MetaSound Patch** | Reusable graph behavior with no audio output of its own; referenced by Sources or other Patches. |
| **MetaSound Preset** | Inherits a parent graph read-only and overrides input defaults. Right-click a Source or Patch and choose **Create MetaSound Preset**. |
| **Interface** | Named set of inputs/outputs. New Sources enable `UE.Source.OneShot` (providing **On Play** and **On Finished**); remove it for persistent music/ambience. |
| **Page** | Graph/input-default variant; page-specific input defaults resolve against the active page at cook or runtime. |

Create a Source with **Add (+) → Audio → MetaSound Source**; create a Patch with **Audio → MetaSound Patch** (or **Audio → MetaSounds → MetaSound Patch**). **Output Format** on the MetaSound button selects Mono, Stereo, Quad 4.0, 5.1, or 7.1 and determines the output nodes: Mono gives `Out Mono`; Stereo gives `Out Left` and `Out Right`. MetaSounds support composition through Patches and nested graphs, templates, presets, and static or dynamic asset instancing.

## Editor anatomy and workflow

The editor is a flow graph, not Blueprint's execution graph.

| Area | Function |
| --- | --- |
| **Toolbar** | Play/Stop audition; **MetaSound** button (output format and document settings); **Source** button (attenuation, modulation, volume, pitch, sound class). |
| **Members / Interfaces** | Add Inputs, Outputs, Variables, and pages; add/remove interfaces such as `UE.Source.OneShot`. |
| **Graph / Details** | Right-click to add nodes, drag off a pin to create a connected node, double-click a wire for a reroute, add comments; Details edits defaults, ranges, and preview widgets. |

Pin types are **Trigger** (execution-like), **Audio** (signal buffer), **Time** (seconds), **String**, **UObject** (`USoundWave`, etc.), **Bool**, **Float**, **Int32**, and **Enum**; arrays use block connectors. During audition, trigger wires pulse, audio wires thicken with signal strength, and Float wires can color-shift when visualization is enabled (off by default; see **Editor Preferences → MetaSound Editor → Graph Animation**).

:::steps
1. Create a **MetaSound Source** named `MSS_Impact`. In **Source**, assign a Sound Attenuation asset if it should be spatialized; keep Output Format Mono.
2. Drag off **On Play** and create a **Wave Player (Mono)**. Choose a **Wave Asset**; leave **Loop** off for a one-shot.
3. Connect the Wave Player's **On Finished** to the **On Finished** node, and `Out Mono` to the output. Press **Play** to audition.
4. Add variation: drag off **Wave Asset** and create **Random Get (WaveAsset:Array)**. Promote `Next` to a Graph Input named `Next` and `In Array` to a Graph Variable named `ImpactArray`; fill the array default with several impacts. Connect **On Play** to the Wave Player's **Play** pin, and wire the `Next` trigger input to **Random Get** so gameplay can re-roll the selection.
5. For multiple layers, wire every Wave Player's On Finished to a **Trigger Accumulator**, then the accumulator to On Finished so playback ends when every layer does.
6. Select Float inputs to set **Range** or an in-editor dial/slider and tweak them while previewing; use the Execute arrow on Trigger inputs to fire them live.
7. Save, then trigger the asset from gameplay using the APIs below.
:::

```blueprint
{
  "id": "impact",
  "graph": "MetaSound Source",
  "gapX": 56,
  "rowGap": 30,
  "title": "MSS_Impact MetaSound Source: On Play triggers Wave Player (Mono) Play; Random Get (WaveAsset:Array) picks the Wave Asset from the ImpactArray graph variable and re-rolls on the Next graph input; Out Mono is multiplied by the Volume graph input into the Out Mono output; the player's On Finished drives the On Finished output",
  "caption": "The workflow steps above as a graph. Triggers (white arrows) are the execution-like pins, and audio wires (pink) carry the signal. Random Get (WaveAsset:Array) replaces the Sound Cue Random node. Wave Player has no volume pin, so gain is applied after it with a multiply. Wiring On Finished is required for a one-shot (UE.Source.OneShot) Source to stop.",
  "nodes": [
    {"id":"play","type":"msio","title":"On Play","col":0,"row":0,"outputs":["trigger:"]},
    {"id":"next","type":"variable","title":"Next","col":0,"row":0,"dy":30,"outputs":["trigger"]},
    {"id":"arr","type":"variable","title":"ImpactArray","col":0,"row":0,"dy":16,"outputs":["object[]"]},
    {"id":"rg","type":"ms","title":"Random Get (WaveAsset:Array)","col":1,"row":0,"dy":60,"inputs":["trigger:Next","trigger:Reset","object[]:In Array"],"outputs":["trigger:On Next","trigger:On Reset","object:Value"]},
    {"id":"wp","type":"ms","title":"Wave Player (Mono)","col":2,"row":0,"inputs":["trigger:Play","trigger:Stop","object:Wave Asset","time:Start Time=0.0","float:Pitch Shift=0.0","bool:Loop=false"],"outputs":["trigger:On Play","trigger:On Finished","trigger:On Nearly Finished","audio:Out Mono"]},
    {"id":"vol","type":"variable","title":"Volume","col":2,"row":0,"dy":50,"outputs":["float"]},
    {"id":"mul","type":"math","title":"×","col":3,"row":0,"dy":140,"inputs":["audio","float"],"outputs":["audio"]},
    {"id":"fin","type":"msio","title":"On Finished","col":4,"row":0,"dy":20,"inputs":["trigger:"]},
    {"id":"om","type":"msio","title":"Out Mono","col":4,"row":0,"dy":40,"inputs":["audio:"]}
  ],
  "links": [
    "play.out -> wp.play",
    "next.out -> rg.next",
    "arr.out -> rg.inarray",
    "rg.value -> wp.waveasset",
    "wp.onfinished -> fin.in",
    "wp.outmono -> mul.in",
    "vol.out -> mul.in2",
    "mul.out -> om.in"
  ]
}
```

```blueprint
{
  "id": "layers",
  "graph": "MetaSound Source",
  "gapX": 56,
  "rowGap": 30,
  "title": "Two Wave Player (Mono) layers start from On Play; a Mono Mixer (2) sums their audio into Out Mono, and a Trigger Accumulator waits for both On Finished triggers before firing the On Finished output",
  "caption": "Layering, from step 5: both players start on On Play. The Mono Mixer sums the layers, with a gain per input. The Trigger Accumulator fires only after it has received every one of its inputs. That way the Source reports On Finished when the longer layer ends, not the first one.",
  "nodes": [
    {"id":"play","type":"msio","title":"On Play","col":0,"row":0,"dy":80,"outputs":["trigger:"]},
    {"id":"w1","type":"ms","title":"Wave Player (Mono)","subtitle":"Wave Asset: SW_Impact_Body","col":1,"row":0,"inputs":["trigger:Play","trigger:Stop","object:Wave Asset=SW_Impact_Body"],"outputs":["trigger:On Play","trigger:On Finished","audio:Out Mono"]},
    {"id":"w2","type":"ms","title":"Wave Player (Mono)","subtitle":"Wave Asset: SW_Impact_Tail","col":1,"row":1,"inputs":["trigger:Play","trigger:Stop","object:Wave Asset=SW_Impact_Tail"],"outputs":["trigger:On Play","trigger:On Finished","audio:Out Mono"]},
    {"id":"acc","type":"ms","title":"Trigger Accumulator","col":2,"row":0,"inputs":["trigger:In 0","trigger:In 1","trigger:Auto Reset"],"outputs":["trigger:Out"]},
    {"id":"mix","type":"ms","title":"Mono Mixer (2)","col":2,"row":1,"inputs":["audio:In 0","float:Gain 0=1.0","audio:In 1","float:Gain 1=0.7"],"outputs":["audio:Out"]},
    {"id":"fin","type":"msio","title":"On Finished","col":3,"row":0,"dy":20,"inputs":["trigger:"]},
    {"id":"om","type":"msio","title":"Out Mono","col":3,"row":1,"dy":30,"inputs":["audio:"]}
  ],
  "links": [
    "play.out -> w1.play",
    "play.out -> w2.play",
    "w1.onfinished -> acc.in0",
    "w2.onfinished -> acc.in1",
    "w1.outmono -> mix.in0",
    "w2.outmono -> mix.in1",
    "acc.out -> fin.in",
    "mix.out -> om.in"
  ]
}
```

Use **Promote to Graph Input** for values gameplay must set, and **Promote to Graph Variable** for internal state such as arrays and counters. Graph Inputs can be Float, Int32, Bool, Trigger, Object (`USoundWave`), Enum, or array types; gameplay controls Graph Inputs, not Graph Variables.

## Node library essentials

| Family | Examples and use |
| --- | --- |
| **Events** | **On Play**, **On Finished**, Trigger inputs, **Trigger Repeat**, **Trigger Counter**, **Trigger Delay**, **Trigger Accumulator**. |
| **Wave playback** | **Wave Player (Mono/Stereo)**: Wave Asset, Loop, Loop Start/Duration, Start Time, Pitch Shift in semitones, sample-accurate concatenation, seeking, cue points. |
| **Generators / envelopes** | **Sine**, **Saw**, **Noise**, **LFO**, **AD Envelope (Audio)**. |
| **Audio math / effects** | **Multiply (Audio)**, **Add (Audio)**, **Mono/Stereo Mixer**, **Crossfade (Audio, 2)**, **One-Pole Low Pass Filter**, **Ladder Filter**, **Delay**, **Stereo Delay**, **InterpTo**. |
| **Music / utilities** | **BPM To Seconds**, **MIDI To Frequency**, **Scale to Note Array**, **Random (Float/Int)**, **Random Get (Array)**. |

Random selection is the main Sound Cue replacement pattern. `Random Get (WaveAsset:Array)` picks a Wave; `Random (Float)` can feed Pitch Shift or a `Multiply (Audio)` gain. Because Wave Player has no volume pin, apply volume after the player with Multiply or a Mixer.

## Triggering and controlling MetaSounds

A MetaSound Source is a `USoundBase`, so normal playback APIs accept it. Use **PlaySound** for uncontrolled one-shots and **SpawnSound/CreateSound** when you need an audio component for parameters and triggers.

:::tabs
:::tab C++
```cpp
#include "Kismet/GameplayStatics.h"
#include "Components/AudioComponent.h"

void AMyWindActor::BeginPlay()
{
    Super::BeginPlay();
    WindComponent = UGameplayStatics::SpawnSound2D(this, WindSound, 1.0f, 1.0f, 0.0f, nullptr, false, false);
}

void AMyWindActor::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    if (WindComponent)
    {
        // Names must match Graph Input names exactly.
        WindComponent->SetFloatParameter(TEXT("PawnSpeed"), GetVelocity().Size());
        WindComponent->SetTriggerParameter(TEXT("Gust"));
    }
}

void AMyProjectile::Explode()
{
    if (UAudioComponent* Comp = UGameplayStatics::SpawnSoundAttached(BombSound, GetRootComponent()))
    {
        Comp->SetTriggerParameter(TEXT("Explode"));
    }
}
```
:::
:::tab Blueprint
:::steps
1. Add **Spawn Sound 2D** (2D loops) or **Spawn Sound Attached** / **Spawn Sound at Location** (3D), and select the MetaSound Source in **Sound**.
2. On the returned Audio Component call **Set Float Parameter**, **Set Bool Parameter**, **Set Int Parameter**, or **Set Object Parameter** (for Wave assets), and **Execute Trigger Parameter** for Trigger inputs.
3. For a fire-and-forget one-shot with no follow-up control, use **Play Sound 2D** or **Play Sound at Location** directly.
4. For one-shots with a gameplay trigger, spawn the component, keep it referenced, then call the trigger when the event occurs.
:::
:::
:::

Audio Components also support `SetStringParameter`, array variants, and batch `SetParameters`. In C++ these come from `IAudioParameterControllerInterface`; Blueprint's **Execute Trigger Parameter** calls the trigger setter.

## Sound Cue vs MetaSound

| Aspect | Sound Cue | MetaSound |
| --- | --- | --- |
| Graph | Parameter/action graph evaluated at runtime | DSP flow graph compiled to a static C++ operator graph |
| Timing | Buffer-bound, not sample-accurate | Sample-accurate triggers and Wave concatenation |
| DSP | Fixed nodes; no arbitrary DSP | Full DSP node library and custom C++ nodes |
| Procedural audio | Limited | Native strength: synthesis, filters, envelopes, modulation |
| Reuse | Copy graphs per variation | Patches, nested graphs, presets, interfaces, pages |
| Runtime cost | Cue topology evaluated per play | Optimized operators, async rendering, by-reference data |
| Gameplay control | Cue nodes and parameters | Graph Inputs via Audio Component parameter interface |
| Modulation | Limited legacy support | Reads Audio Modulation parameter buses |
| Status in 5.9 | Legacy, supported for migration | Replacement and recommended default |

## 5.9 Builder API and Python automation

The **MetaSound Builder API** (Beta) lets Blueprint, C++, and Python author MetaSounds without the editor, for variants, data-driven graphs, and live auditioning with buffer crossfades.

- `UMetaSoundBuilderSubsystem` (engine subsystem): creates and tracks builders — `CreateSourceBuilder`, `CreatePatchBuilder`, `CreateSourcePresetBuilder`, `CreatePatchPresetBuilder`, `FindSourceBuilder`, `SetTargetPage`.
- `UMetaSoundSourceBuilder` / `UMetaSoundPatchBuilder`: `AddNode` (MetaSound assets), `AddNodeByClassName`, find inputs/outputs by name, connect/disconnect nodes, set input defaults, add Graph Inputs/outputs/variables, add/remove interfaces, and `Audition` with live updates.
- `UMetaSoundEditorSubsystem` (editor only): `BuildToAsset`, `FindOrBeginBuilding`, `SetNodeLocation`, asset inspection, and preview functions.
- Lower-level C++ uses `MetaSoundFrontendDocumentBuilder`; the asset's `MetaSoundFrontendDocument` holds graph data plus editor metadata.

5.9 scripting exposes MetaSound inspection and page data functions: `GetGraphInputs`, `GetGraphOutputs`, `GetGraphVariables`, `GetGraphPageNames`, `GetGraphInputPageDefaults`, `SetGraphInputPageDefault`, `RemoveGraphInputPageDefault`, `ResolveGraphInputDefaults`, and `PreviewMetaSoundInEditor`.

```python
import unreal

builder_subsystem = unreal.get_engine_subsystem(unreal.MetaSoundBuilderSubsystem)
builder, on_play, on_finished, audio_outs, result = builder_subsystem.create_source_builder(
    "BuildVariation", output_format=unreal.MetaSoundOutputAudioFormat.MONO, is_one_shot=True)
# Add nodes, connect pins, and set input defaults on builder here.

editor = unreal.get_editor_subsystem(unreal.MetaSoundEditorSubsystem)
meta_sound, build_result = editor.build_to_asset(builder, "Docs", "MSS_Variation", "/Game/Audio")
if meta_sound:
    inputs = editor.get_graph_inputs(meta_sound)
```

:::note Builder API limits
The Builder API does not currently support MetaSound variables. Paged inputs/graphs have limited support and are not authorable from Blueprint or outside edit time, and template nodes such as reroutes are unavailable through the Blueprint Builder API. Serialize assets in editor builds; runtime builders are transient.
:::

## Performance and pitfalls

- **Cost scales per instance.** Filters, delays, reverb, and synthesis run for every active voice; use Sound Concurrency and keep frequent one-shots (bullets, footsteps) lean.
- **Reuse and prune.** Share graphs through Patches, Presets, and interfaces, keep Wave arrays compact, and remove unused nodes.
- **Connect On Finished.** An unconnected one-shot Wave Player never completes, leaving a lingering source and component; wire the terminal path (or a Trigger Accumulator) to **On Finished**.
- **Match interfaces to intent.** Keep `UE.Source.OneShot` for one-shots; remove it for persistent ambience/music that stops through gameplay.
- **Check output format.** Mono sources cannot connect Stereo Mixer outputs; set Output Format before wiring outputs.
- **Inputs vs variables.** Only Graph Inputs are controllable from Audio Components; rename them to stable, descriptive names.
- **Trigger after playback begins.** Spawn/create the component, keep it referenced, then fire triggers; unknown parameter names do nothing.
- **Profile.** Use Audio Insights and `stat soundwave`/`stat soundcues`; a persistent MetaSound that never stops is a common hidden CPU cost.
- **Prefer `PlaySound`** for one-shots with no runtime control, and 2D output for music and ambience.

:::tip Choosing the timing tool
Use MetaSounds for synthesis, layered/randomized impacts, gameplay-driven ambience, music, and sample-accurate source events. Use Quartz when multiple sources must land on a shared musical clock, and Audio Modulation for mix-wide volume/filter control.
:::

## Where to go next

- [Audio Mixer, Cues & Modulation](doc:audio-ui/audio) — architecture, playback APIs, Audio Modulation, Quartz, and Audio Insights.
- [Editor Automation with Python](doc:editor/python-scripting) — script MetaSound assets with Builder and Editor subsystems.
- [Blueprints Overview & Editor](doc:blueprints/overview) — wire MetaSound parameters and triggers into Blueprint gameplay.
