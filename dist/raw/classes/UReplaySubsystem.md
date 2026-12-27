# UReplaySubsystem — Unreal Engine 5.9 Class Reference

> High-level GameInstance subsystem for starting, stopping, playing, and inspecting match replays without manually wiring DemoNetDriver.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "ReplaySubsystem.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UReplaySubsystem/

## Overview

UReplaySubsystem is the recommended entry point in UE 5.9 for recording and playing back game replays. It lives on UGameInstance so replay state cleanly survives level transitions, and it exposes simple methods for recording matches, requesting checkpoints, and querying playback state.

**When to use:** Use UReplaySubsystem whenever you want kill-cams, match theaters, or QA bug-repro recordings with clean C++ lifecycle management.

## Key Lifecycle Events

- `RecordReplay(...)`: Begins writing the current world's replicated network stream to disk or a replay streamer.
- `StopReplay()`: Ends active recording or playback and flushes the replay archive.

## Core Functions

### RecordReplay

```cpp
void RecordReplay(const FString& Name, const FString& FriendlyName, const TArray<FString>& AdditionalOptions, TSharedPtr<IAnalyticsProvider> AnalyticsProvider = nullptr)
```

Starts recording a new replay using the active game world.

- `Name`: Unique storage identifier or filename for the replay.
- `FriendlyName`: Human-readable title shown in a replay browser UI.
- `AdditionalOptions`: Optional URL-style options such as ReplayStreamerOverride.
- `AnalyticsProvider`: Optional analytics provider for replay telemetry.

**Blueprint node:** C++ only

**Gotcha:** Set bLoadDefaultMapOnStop to true if you want StopReplay() to return players cleanly to the main menu.

```cpp
if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())
{
    const FString SlotName = FString::Printf(TEXT("Match_%s"), *FDateTime::Now().ToString());
    Replays->RecordReplay(SlotName, TEXT("Ranked Arena Match"), {});
}
```

### PlayReplay

```cpp
void PlayReplay(const FString& Name, UWorld* WorldOverride = nullptr, const TArray<FString>& AdditionalOptions = TArray<FString>())
```

Loads and begins playing a previously recorded replay by name.

- `Name`: Identifier of the recorded replay to play back.
- `WorldOverride`: Optional target world; defaults to the GameInstance world.
- `AdditionalOptions`: Optional playback options such as DemoSkipTime.

**Blueprint node:** C++ only

**Gotcha:** PlayReplay triggers a map load for the recorded level, so clear any transient UI widgets before calling it.

```cpp
if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())
{
    Replays->PlayReplay(SelectedReplayId);
}
```

### StopReplay

```cpp
void StopReplay()
```

Stops the active replay recording or exits replay playback.

**Blueprint node:** C++ only

**Gotcha:** Always call StopReplay() before shutting down a match cleanly so the final replay header and index are flushed to disk.

```cpp
if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())
{
    if (Replays->IsRecording() || Replays->IsPlaying())
    {
        Replays->StopReplay();
    }
}
```

### RequestCheckpoint

```cpp
void RequestCheckpoint()
```

Requests an immediate full-state replay checkpoint so future scrubbing to this moment is fast.

**Blueprint node:** C++ only

**Gotcha:** Avoid spamming RequestCheckpoint every frame; trigger it at round starts or major combat milestones.

```cpp
if (UReplaySubsystem* Replays = GetGameInstance()->GetSubsystem<UReplaySubsystem>())
{
    if (Replays->IsRecording())
    {
        Replays->RequestCheckpoint();
    }
}
```
