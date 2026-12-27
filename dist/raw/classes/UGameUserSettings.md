# UGameUserSettings — Unreal Engine 5.9 Class Reference

> Built-in persistent settings manager for display resolution, window mode, VSync, frame-rate cap, scalability presets, and custom INI-backed game options.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/GameUserSettings.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameUserSettings/

## Overview

UGameUserSettings reads and writes GameUserSettings.ini automatically, letting you wire up a full PC/console graphics and gameplay options menu without manual file I/O. You can subclass it (and point GameUserSettingsClassName in DefaultEngine.ini to your subclass) to persist mouse sensitivity, FOV, audio bus volumes, and accessibility toggles alongside engine video settings.

**When to use:** Use UGameUserSettings (or a project subclass) for every graphics settings screen, auto-detect hardware benchmark, and INI-persisted user preference.

## Key Properties

- `bUseVSync` (`bool`): Whether vertical synchronization is enabled.
- `ResolutionSizeX` (`uint32`): Configured horizontal screen resolution in pixels.
- `ResolutionSizeY` (`uint32`): Configured vertical screen resolution in pixels.
- `FrameRateLimit` (`float`): Maximum FPS cap (0.0 means uncapped).

## Key Lifecycle Events

- `LoadSettings(bool bForceReload)`: Reads saved values from GameUserSettings.ini on engine startup.
- `ApplySettings(bool bCheckForCommandLineOverrides)`: Applies pending video, scalability, and resolution changes live and saves them to disk.

## Core Functions

### GetGameUserSettings

```cpp
static UGameUserSettings* GetGameUserSettings()
```

Returns the global engine UGameUserSettings singleton (cast to your custom subclass if configured in DefaultEngine.ini).

**Blueprint node:** Get Game User Settings

**Gotcha:** Always null-check GEngine/GetGameUserSettings() in early startup or commandlet code.

```cpp
if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
{
    Settings->SetScreenResolution(FIntPoint(2560, 1440));
    Settings->SetFullscreenMode(EWindowMode::WindowedFullscreen);
    Settings->SetVSyncEnabled(true);
    Settings->ApplySettings(false);
}
```

### RunHardwareBenchmark

```cpp
virtual void RunHardwareBenchmark(int32 WorkScale = 10, float CPUMultiplier = 1.0f, float GPUMultiplier = 1.0f)
```

Benchmarks the player's CPU and GPU and computes recommended scalability tiers (Low/Medium/High/Epic) for shadows, textures, and post-processing.

- `WorkScale`: Workload intensity for the benchmark pass (default 10).
- `CPUMultiplier`: Bias multiplier applied to the measured CPU index.
- `GPUMultiplier`: Bias multiplier applied to the measured GPU index.

**Blueprint node:** Run Hardware Benchmark

**Gotcha:** RunHardwareBenchmark only computes results; call ApplyHardwareBenchmarkResults() afterwards to actually apply and save them.

```cpp
if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
{
    Settings->RunHardwareBenchmark();
    Settings->ApplyHardwareBenchmarkResults();
}
```

### SetOverallScalabilityLevel

```cpp
virtual void SetOverallScalabilityLevel(int32 Value)
```

Sets all engine scalability groups (ViewDistance, Shadows, GlobalIllumination, Reflections, Foliage, Textures, Shading) to one preset tier (0=Low to 4=Cinematic).

- `Value`: Quality tier from 0 (Low) to 3 (Epic) or 4 (Cinematic).

**Blueprint node:** Set Overall Scalability Level

**Gotcha:** Changes do not take effect visually until you call ApplyNonResolutionSettings() or ApplySettings(false).

```cpp
if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
{
    Settings->SetOverallScalabilityLevel(2); // High
    Settings->ApplyNonResolutionSettings();
    Settings->SaveSettings();
}
```

### ApplySettings

```cpp
virtual void ApplySettings(bool bCheckForCommandLineOverrides)
```

Applies pending resolution, window mode, VSync, frame rate, and scalability changes and writes GameUserSettings.ini to disk.

- `bCheckForCommandLineOverrides`: If true, respects -ResX/-ResY/-Windowed command-line flags.

**Blueprint node:** Apply Settings

**Gotcha:** For an 'Are you sure you want to keep this resolution?' countdown dialog, call ConfirmVideoMode() on accept or RevertVideoMode() if the timer expires.

```cpp
if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())
{
    Settings->RevertVideoMode();
    Settings->ApplyResolutionSettings(false);
}
```
