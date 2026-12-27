# UDemoNetDriver — Unreal Engine 5.9 Class Reference

> Specialized network driver that records and plays back Unreal Engine replays by capturing replicated actor state and RPCs over time.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/DemoNetDriver.h"`
- **Category:** Replays, Game Features & Streaming
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDemoNetDriver/

## Overview

UDemoNetDriver powers Unreal's built-in kill-cam, spectator replay, and match-review recording system. Because it hooks directly into Unreal's replication pipeline, any actor or property that replicates cleanly in multiplayer automatically records and scrubs in replays with minimal extra work.

**When to use:** Use UDemoNetDriver when you need fine-grained replay control beyond UReplaySubsystem, such as custom checkpoint scrubbing, playback speed curves, or reading replay time and total duration.

## Key Lifecycle Events

- `InitListen / InitConnect`: Initializes the driver for recording a new replay stream or opening an existing replay for playback.
- `GotoTimeInSeconds(float Time)`: Jumps to a timestamp using the nearest saved checkpoint and fast-forwards replicated deltas.

## Core Functions

### GotoTimeInSeconds

```cpp
void GotoTimeInSeconds(const float TimeInSeconds, const FOnGotoTimeDelegate& InOnGotoTimeDelegate = FOnGotoTimeDelegate())
```

Scrubs an active replay to a target timestamp in seconds and fires a callback when the checkpoint seek completes.

- `TimeInSeconds`: Target playback time in seconds from the start of the replay.
- `InOnGotoTimeDelegate`: Optional delegate invoked once the seek finishes.

**Blueprint node:** C++ only (wrap in a BlueprintFunctionLibrary for replay UI timelines)

**Gotcha:** Scrubbing triggers a checkpoint reload that destroys and recreates dynamic actors; rebind HUD or camera references inside the completion delegate.

```cpp
if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())
{
    DemoDriver->GotoTimeInSeconds(42.5f, FOnGotoTimeDelegate::CreateWeakLambda(this, [this](bool bWasSuccessful)
    {
        if (bWasSuccessful)
        {
            RefreshReplayTimelineHUD();
        }
    }));
}
```

### GetDemoCurrentTime

```cpp
float GetDemoCurrentTime() const
```

Returns the current playback or recording timestamp of the replay stream in seconds.

**Blueprint node:** C++ only (or UReplaySubsystem::GetReplayCurrentTime)

**Gotcha:** Check IsPlaying() before driving a scrub bar so you do not display live recording time as a playback position.

```cpp
if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())
{
    const float Current = DemoDriver->GetDemoCurrentTime();
    const float Total = DemoDriver->GetDemoTotalTime();
    const float Alpha = (Total > 0.f) ? (Current / Total) : 0.f;
    TimelineSlider->SetValue(Alpha);
}
```

### GetDemoTotalTime

```cpp
float GetDemoTotalTime() const
```

Returns the total recorded length of the currently loaded replay in seconds.

**Blueprint node:** C++ only (or UReplaySubsystem::GetReplayTotalTime)

**Gotcha:** During live streaming replays, total time grows continuously as new packets arrive.

```cpp
if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver())
{
    const FTimespan Cur = FTimespan::FromSeconds(DemoDriver->GetDemoCurrentTime());
    const FTimespan Tot = FTimespan::FromSeconds(DemoDriver->GetDemoTotalTime());
    TimeLabel->SetText(FText::FromString(FString::Printf(TEXT("%02d:%02d / %02d:%02d"), Cur.GetMinutes(), Cur.GetSeconds(), Tot.GetMinutes(), Tot.GetSeconds())));
}
```

### AddEvent

```cpp
void AddEvent(const FString& Group, const FString& Meta, const TArray<uint8>& Data)
```

Embeds a searchable bookmark event (such as a kill, goal, or boss phase) into the active replay stream.

- `Group`: Logical event category such as Eliminations or Goals.
- `Meta`: Short metadata string describing the event.
- `Data`: Optional binary payload serialized alongside the timestamp.

**Blueprint node:** C++ only

**Gotcha:** Only call AddEvent while IsRecording() is true; calls during playback are ignored.

```cpp
if (UDemoNetDriver* DemoDriver = GetWorld()->GetDemoNetDriver(); DemoDriver && DemoDriver->IsRecording())
{
    TArray<uint8> Payload;
    DemoDriver->AddEvent(TEXT("Highlights"), TEXT("BossDefeated"), Payload);
}
```
