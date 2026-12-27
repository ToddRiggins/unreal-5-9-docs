# UMediaPlayer — Unreal Engine 5.9 Class Reference

> Video and audio stream controller for cutscenes, in-world TV screens, animated loading backgrounds, and live streams.

- **Module:** `MediaAssets` (`PublicDependencyModuleNames.Add("MediaAssets");`)
- **Include:** `#include "MediaPlayer.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMediaPlayer/

## Overview

UMediaPlayer opens and controls media sources (MP4/H.264/VP9 files via UFileMediaSource, playlists via UMediaPlaylist, or network streams via UStreamMediaSource) and outputs video frames to a linked UMediaTexture and audio to a UMediaSoundComponent. Add "MediaAssets" to Build.cs.

**When to use:** Use UMediaPlayer for pre-rendered cinematics, animated UI/menu backdrops, security camera monitors, or in-world billboard videos.

## Key Properties

- `PlayOnOpen` (`bool`): Automatically starts playback as soon as OpenSource() finishes buffering.
- `OnMediaOpened` (`FOnMediaPlayerMediaOpened`): Delegate broadcast when the media source finishes opening asynchronously.
- `OnEndReached` (`FOnMediaPlayerMediaEvent`): Delegate broadcast when playback reaches the end of the video.

## Key Lifecycle Events

- `OpenSource() → OnMediaOpened → Play() → Close()`: Asynchronous lifecycle for opening, playing, and releasing media decoders.

## Core Functions

### OpenSource

```cpp
bool OpenSource(UMediaSource* MediaSource)
```

Asynchronously opens a UMediaSource asset (such as a UFileMediaSource pointing to Content/Movies/Intro.mp4).

- `MediaSource`: The UMediaSource asset to open.

**Blueprint node:** Open Source

**Gotcha:** Put video files inside Content/Movies/ so Unreal's packaging pipeline copies them into the staged build automatically!

```cpp
if (MediaPlayer && IntroMediaSource)
{
    MediaPlayer->OnEndReached.AddDynamic(this, &AMyIntroController::OnCutsceneEnded);
    MediaPlayer->PlayOnOpen = true;
    MediaPlayer->OpenSource(IntroMediaSource);
}
```

### Play

```cpp
bool Play()
```

Starts or resumes playback at 1.0x speed.

**Blueprint node:** Play

**Gotcha:** Calling Play() before OnMediaOpened fires returns false; either set PlayOnOpen = true or call Play() inside your OnMediaOpened handler.

```cpp
if (TVMediaPlayer && TVMediaPlayer->IsPaused())
{
    TVMediaPlayer->Play();
}
```

### Seek

```cpp
bool Seek(const FTimespan& Time)
```

Jumps playback to a specific timestamp inside the video.

- `Time`: Target timestamp as FTimespan (e.g. FTimespan::FromSeconds(15.0)).

**Blueprint node:** Seek

**Gotcha:** Not all streaming formats support arbitrary seeking; check SupportsSeeking() first.

```cpp
if (MediaPlayer->SupportsSeeking())
{
    MediaPlayer->Seek(MediaPlayer->GetTime() + FTimespan::FromSeconds(10.0));
}
```

### Close

```cpp
void Close()
```

Stops playback and releases the underlying hardware/software video decoder.

**Blueprint node:** Close

**Gotcha:** Always call Close() when a cutscene or TV screen is no longer needed to free GPU video decoder slots and RAM.

```cpp
if (MenuBgPlayer)
{
    MenuBgPlayer->Close();
}
```
