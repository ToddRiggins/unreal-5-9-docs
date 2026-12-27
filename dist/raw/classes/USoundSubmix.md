# USoundSubmix — Unreal Engine 5.9 Class Reference

> Real-time audio mixing bus for routing groups of sounds through shared DSP effects (reverb, EQ, compression, ducking) and envelope/spectrum analysis.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundSubmix.h"`
- **Category:** MetaSounds, Quartz & Media
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundSubmix/

## Overview

USoundSubmix is Unreal Audio Mixer's real-time bus architecture (analogous to buses in FMOD/Wwise or a DAW). Route SFX, Dialogue, Music, or Ambience into hierarchical submixes to apply shared reverb/compressor effect chains, duck music when voice-over plays, record audio output, or drive audio-reactive VFX from live FFT spectrum data.

**When to use:** Use USoundSubmix for global audio mixing buses (Master, Music, SFX, Dialogue), underwater/concussion low-pass filters, reverb sends, and audio-reactive spectrum analysis.

## Key Properties

- `SubmixEffectChain` (`TArray<TObjectPtr<USoundEffectSubmixPreset>>`): Ordered chain of DSP effects (EQ, Reverb, Compressor, Filter) applied to all audio routed through this bus.
- `OutputVolumeModulation` (`FSoundModulationDestinationSettings`): Modulation-capable output volume gain for this submix.

## Core Functions

### SetSubmixOutputVolume

```cpp
void SetSubmixOutputVolume(const UObject* WorldContextObject, float InOutputVolume)
```

Sets the linear output volume multiplier (0.0–1.0+) for all audio passing through this submix.

- `WorldContextObject`: World context object.
- `InOutputVolume`: Linear gain (0.0 = mute, 1.0 = unity).

**Blueprint node:** Set Submix Output Volume

**Gotcha:** For smooth player settings sliders without clicks, prefer Audio Modulation Control Buses or interpolate volume over 50–100 ms.

```cpp
if (MusicSubmix)
{
    MusicSubmix->SetSubmixOutputVolume(this, FMath::Clamp(SavedMusicVolume, 0.f, 1.f));
}
```

### StartSpectralAnalysis

```cpp
void StartSpectralAnalysis(const UObject* WorldContextObject, EFFTSize FFTSize = EFFTSize::DefaultSize, EFFTPeakInterpolationMethod InterpolationMethod = EFFTPeakInterpolationMethod::Linear, EFFTWindowType WindowType = EFFTWindowType::Hann, float HopSize = 0, EAudioSpectrumType SpectrumType = EAudioSpectrumType::MagnitudeSpectrum)
```

Begins real-time FFT frequency analysis on this submix so gameplay or Niagara VFX can react to bass, mid, and treble energy.

- `WorldContextObject`: World context object.
- `FFTSize`: Resolution of the FFT window (default 512).
- `InterpolationMethod`: Peak interpolation method.
- `WindowType`: FFT windowing function (Hann is standard).
- `HopSize`: Samples between FFT frames (0 = default).
- `SpectrumType`: MagnitudeSpectrum or PowerSpectrum.

**Blueprint node:** Start Spectral Analysis

**Gotcha:** Always pair with StopSpectralAnalysis() when leaving the scene so the audio thread does not run unused FFTs.

```cpp
MusicSubmix->StartSpectralAnalysis(this);
TArray<float> Frequencies = { 60.f, 250.f, 1000.f, 4000.f };
TArray<float> Magnitudes;
MusicSubmix->GetMagnitudeForFrequencies(this, Frequencies, Magnitudes);
```

### StartEnvelopeFollowing

```cpp
void StartEnvelopeFollowing(const UObject* WorldContextObject)
```

Starts tracking real-time amplitude (loudness) on this submix — great for lip-sync jaw movement or ducking triggers.

- `WorldContextObject`: World context object.

**Blueprint node:** Start Envelope Following

**Gotcha:** Bind OnSubmixEnvelope to receive envelope amplitude callbacks automatically.

```cpp
DialogueSubmix->StartEnvelopeFollowing(this);
DialogueSubmix->AddEnvelopeFollowerDelegate(this, OnDialogueEnvelopeBP);
```
