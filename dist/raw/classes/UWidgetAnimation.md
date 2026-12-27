# UWidgetAnimation — Unreal Engine 5.9 Class Reference

> Sequencer-backed UI timeline authored in the UMG Designer for menu transitions, damage flashes, hitmarkers, and quest toast pop-ins.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Animation/WidgetAnimation.h"`
- **Category:** Inventory, Drag-and-Drop & Interactive UI
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetAnimation/

## Overview

UWidgetAnimation stores keyframed transforms, opacity, color tint, and material parameter tracks created inside the UMG Animations panel. In C++, bind directly to a Blueprint-authored animation using UPROPERTY(Transient, meta = (BindWidgetAnim)) and drive playback cleanly with UUserWidget::PlayAnimation(), PlayAnimationReverse(), and completion delegates.

**When to use:** Use UWidgetAnimation for polished UI transitions, hitmarkers, level-up banners, health-bar pulse warnings, and modal fade-ins.

## Key Properties

- `MovieScene` (`TObjectPtr<UMovieScene>`): Underlying MovieScene asset holding keyframed widget property tracks.
- `bLegacyFinishOnStop` (`bool`): Whether stopping the animation jumps to its end state.

## Key Lifecycle Events

- `PlayAnimation(UWidgetAnimation* InAnimation, ...)`: Starts playback via UUserWidget and returns a UUMGSequencePlayer.

## Core Functions

### GetEndTime

```cpp
float GetEndTime() const
```

Returns the total duration of the widget animation in seconds.

**Blueprint node:** Get End Time

**Gotcha:** Mark C++ bound animation pointers with UPROPERTY(Transient, meta = (BindWidgetAnim))—omitting Transient causes serialization warnings!

```cpp
// In header:
// UPROPERTY(Transient, meta = (BindWidgetAnim))
// TObjectPtr<UWidgetAnimation> FadeInAnim;

if (FadeInAnim)
{
    PlayAnimation(FadeInAnim, 0.0f, 1, EUMGSequencePlayMode::Forward, 1.0f);
}
```

### GetStartTime

```cpp
float GetStartTime() const
```

Returns the start timestamp of the animation timeline in seconds (typically 0.0).

**Blueprint node:** Get Start Time

**Gotcha:** Passing StartAtTime = 0.0f with NumLoopsToPlay = 0 loops the animation infinitely (great for low-health red pulses).

```cpp
if (LowHealthPulseAnim && !IsAnimationPlaying(LowHealthPulseAnim))
{
    PlayAnimation(LowHealthPulseAnim, 0.0f, 0, EUMGSequencePlayMode::PingPong, 1.0f);
}
```

### BindToAnimationFinished

```cpp
void UUserWidget::BindToAnimationFinished(UWidgetAnimation* Animation, FWidgetAnimationDynamicEvent Delegate)
```

Registers a callback that fires when the widget animation reaches its end (ideal for removing a toast widget after its fade-out).

- `Animation`: The UWidgetAnimation to watch.
- `Delegate`: Dynamic delegate executed when playback finishes.

**Blueprint node:** Bind Event to Animation Finished

**Gotcha:** Unbind or guard against re-binding if the same widget plays an animation repeatedly.

```cpp
FWidgetAnimationDynamicEvent OnFinished;
OnFinished.BindDynamic(this, &UMyToastWidget::RemoveFromParent);
BindToAnimationFinished(FadeOutAnim, OnFinished);
PlayAnimation(FadeOutAnim);
```

### PlayAnimationReverse

```cpp
UUMGSequencePlayer* UUserWidget::PlayAnimationReverse(UWidgetAnimation* InAnimation, float PlaybackSpeed = 1.0f, bool bRestoreState = false)
```

Plays a single open/hover animation smoothly in reverse so you do not need separate Open and Close timelines.

- `InAnimation`: Animation to play backward.
- `PlaybackSpeed`: Speed multiplier (default 1.0).
- `bRestoreState`: Whether to reset animated properties when playback ends.

**Blueprint node:** Play Animation Reverse

**Gotcha:** If the animation is already partway through playing forward, PlayAnimationReverse() smoothly reverses from the current timestamp without snapping.

```cpp
void UMyMenuButton::NativeOnUnhovered()
{
    if (HoverExpandAnim) { PlayAnimationReverse(HoverExpandAnim, 1.2f); }
}
```
