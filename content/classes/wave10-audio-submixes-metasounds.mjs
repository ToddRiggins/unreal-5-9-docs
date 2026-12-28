// Wave 10 — Audio Assets, Submixes & MetaSounds (10 classes)
export const WAVE10_AUDIO_SUBMIXES_METASOUNDS = [
  {
    "name": "USoundWave",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundWave.h",
    "kind": "USoundBase imported audio asset",
    "inherits": [
      "USoundBase",
      "UObject"
    ],
    "children": [
      "USoundWaveProcedural",
      "USoundSourceBus"
    ],
    "oneLiner": "An imported audio asset that stores waveform data, duration, channels, looping, and subtitles.",
    "overview": "USoundWave is the asset that holds imported sound data, such as a WAV file. It derives from USoundBase, so it can be played directly or through a USoundCue. It stores duration, channel count, looping, volume, pitch, and subtitles. USoundCue, USoundClass, USoundMix, USoundSubmix, USoundAttenuation, and UMetaSoundSource already have pages, so this wave documents USoundWave and other audio types that were missing.",
    "whenToUse": "Use USoundWave for imported clips. Use USoundCue to layer or randomize waves, UMetaSoundSource for procedural graphs, and USoundWaveProcedural when you generate PCM at runtime.",
    "properties": [
      {
        "name": "Duration",
        "type": "float",
        "desc": "Length of the sound in seconds."
      },
      {
        "name": "NumChannels",
        "type": "int32",
        "desc": "Number of channels. 1 is mono and 2 is stereo."
      },
      {
        "name": "bLooping",
        "type": "uint8",
        "desc": "If set, the wave loops when played directly, not through a sound cue."
      },
      {
        "name": "Volume",
        "type": "float",
        "desc": "Volume multiplier for this wave."
      },
      {
        "name": "Pitch",
        "type": "float",
        "desc": "Pitch multiplier for this wave."
      },
      {
        "name": "Subtitles",
        "type": "TArray<FSubtitleCue>",
        "desc": "Subtitle cues shown while the wave plays."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetDuration",
        "signature": "virtual float GetDuration()",
        "summary": "Returns the duration in seconds, or an indefinitely looping duration when the sound has no fixed length.",
        "params": [],
        "blueprint": "C++ / Blueprint",
        "gotcha": "Looping or procedural sounds may not report a finite duration.",
        "snippetTitle": "Read clip length",
        "snippet": "#include \"Sound/SoundWave.h\"\n\nconst float Seconds = SoundWave->GetDuration();"
      },
      {
        "name": "GetImportedSoundWaveData",
        "signature": "bool GetImportedSoundWaveData(TArray<uint8>& OutRawPCMData, uint32& OutSampleRate, uint16& OutNumChannels) const",
        "summary": "Copies the imported PCM data, sample rate, and channel count.",
        "params": [
          [
            "OutRawPCMData (TArray<uint8>&)",
            "Raw PCM bytes."
          ],
          [
            "OutSampleRate (uint32&)",
            "Sample rate."
          ],
          [
            "OutNumChannels (uint16&)",
            "Channel count."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "This can load a large buffer. Do not call it every frame.",
        "snippetTitle": "Read imported PCM",
        "snippet": "TArray<uint8> PCM;\nuint32 SampleRate = 0;\nuint16 Channels = 0;\nSoundWave->GetImportedSoundWaveData(PCM, SampleRate, Channels);"
      },
      {
        "name": "GetNumFrames",
        "signature": "uint32 GetNumFrames()",
        "summary": "Returns the number of sample frames in the wave.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Frame count is per channel, not the byte size.",
        "snippetTitle": "Read frame count",
        "snippet": "const uint32 Frames = SoundWave->GetNumFrames();"
      }
    ],
    "related": [
      "USoundBase",
      "USoundCue",
      "USoundWaveProcedural",
      "UAudioComponent",
      "UMetaSoundSource"
    ]
  },
  {
    "name": "USoundConcurrency",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundConcurrency.h",
    "kind": "UObject concurrency settings asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Settings asset that limits how many instances of a sound can play at once and what happens when the limit is reached.",
    "overview": "USoundConcurrency defines a concurrency group. Sounds can reference it so repeated effects, such as footsteps or gunshots, do not pile up without limit. The rules live in the Concurrency struct, including the maximum count and the resolution rule used when the limit is exceeded.",
    "whenToUse": "Assign a concurrency asset when many copies of the same sound can start together. It does not change volume mixing; that is USoundClass and USoundMix.",
    "properties": [
      {
        "name": "Concurrency",
        "type": "FSoundConcurrencySettings",
        "desc": "Concurrency rules, including the maximum number of voices and the stop policy."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetMaxCount",
        "signature": "bool SetMaxCount(int32 InMaxCount)",
        "summary": "Sets the group's MaxCount when the value is greater than 0 and MaxCount platform scaling is enabled.",
        "params": [
          [
            "InMaxCount (int32)",
            "New maximum voice count."
          ]
        ],
        "blueprint": "BlueprintCallable",
        "gotcha": "Returns false if the value is invalid or platform scaling is not enabled.",
        "snippetTitle": "Limit overlapping voices",
        "snippet": "#include \"Sound/SoundConcurrency.h\"\n\nif (!Concurrency->SetMaxCount(4))\n{\n    UE_LOG(LogAudio, Warning, TEXT(\"Could not change concurrency MaxCount.\"));\n}"
      }
    ],
    "related": [
      "USoundWave",
      "USoundBase",
      "USoundClass",
      "UAudioComponent"
    ]
  },
  {
    "name": "USoundEffectSubmixPreset",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundEffectSubmix.h",
    "kind": "USoundEffectPreset for submix effects",
    "inherits": [
      "USoundEffectPreset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base asset class for submix effect presets, such as effects applied to a whole submix.",
    "overview": "USoundEffectSubmixPreset is the preset asset for effects that process a submix rather than a single source. Submixes reference these presets. Custom submix effects derive from this class and supply a DSP instance. It is the submix counterpart of USoundEffectSourcePreset.",
    "whenToUse": "Use submix effect presets for processing shared buses. Use source effect presets for effects on individual sounds.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetPresetColor",
        "signature": "virtual FColor GetPresetColor()",
        "summary": "Returns the color used to display this preset in the editor.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This is editor presentation only and does not change the audio.",
        "snippetTitle": "Read the preset editor color",
        "snippet": "#include \"Sound/SoundEffectSubmix.h\"\n\nconst FColor Color = SubmixPreset->GetPresetColor();"
      }
    ],
    "related": [
      "USoundSubmix",
      "USoundEffectSourcePreset",
      "USoundMix",
      "UReverbEffect"
    ]
  },
  {
    "name": "USoundEffectSourcePreset",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundEffectSource.h",
    "kind": "USoundEffectPreset for source effects",
    "inherits": [
      "USoundEffectPreset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base asset class for source effect presets applied to individual sound sources.",
    "overview": "USoundEffectSourcePreset is the preset asset for DSP effects that run on a single sound source. Source effect chains group these presets and can be assigned to sounds. It is the per-source counterpart of USoundEffectSubmixPreset. The preset stores settings; the runtime DSP object is created from it.",
    "whenToUse": "Use source effect presets when one sound needs its own source DSP. Use submix presets when the effect should apply to many sounds mixed together.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Preset role",
        "signature": "class USoundEffectSourcePreset : public USoundEffectPreset",
        "summary": "Base class for source effect preset assets. Custom source effects subclass it and provide settings plus a source effect implementation.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Do not treat the preset as the live DSP processor. The processor is a separate effect instance.",
        "snippetTitle": "Subclass a source effect preset",
        "snippet": "#include \"Sound/SoundEffectSource.h\"\n\n// Custom presets derive from USoundEffectSourcePreset\n// and pair with a source effect implementation."
      }
    ],
    "related": [
      "USoundEffectSubmixPreset",
      "USoundWave",
      "UAudioComponent",
      "USoundBase"
    ]
  },
  {
    "name": "UAudioBus",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/AudioBus.h",
    "kind": "UObject audio bus asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "An audio bus asset that carries a mixed audio signal so sources can send to it and other systems can read it.",
    "overview": "UAudioBus is a named audio channel with a channel layout such as mono or stereo. Sounds can send audio to a bus, and MetaSounds or source buses can read from it. It is a routing object, not a playable sound by itself. USoundSourceBus is the playable sound that outputs an audio bus.",
    "whenToUse": "Use UAudioBus to route audio between sources and MetaSound graphs. Use USoundSubmix for the main mix hierarchy and output.",
    "properties": [
      {
        "name": "AudioBusChannels",
        "type": "EAudioBusChannels",
        "desc": "Channel layout of the bus, such as mono or stereo."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetNumChannels",
        "signature": "int32 GetNumChannels()",
        "summary": "Returns the number of channels on this bus.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The channel count comes from AudioBusChannels.",
        "snippetTitle": "Read bus channel count",
        "snippet": "#include \"Sound/AudioBus.h\"\n\nconst int32 Channels = AudioBus->GetNumChannels();"
      }
    ],
    "related": [
      "USoundSourceBus",
      "USoundSubmix",
      "UMetaSoundSource",
      "UAudioComponent"
    ]
  },
  {
    "name": "UReverbEffect",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/ReverbEffect.h",
    "kind": "UObject reverb settings asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asset that stores reverb parameters such as decay time, density, and diffusion.",
    "overview": "UReverbEffect is a data asset of reverb parameters. Audio volumes reference it to change how a space sounds. Parameters include decay time, gain, reflections, and late reverb. It does not play audio itself.",
    "whenToUse": "Use UReverbEffect to define room reverb for audio volumes. Use submix effect presets for submix DSP effect chains.",
    "properties": [
      {
        "name": "DecayTime",
        "type": "float",
        "desc": "Reverb decay time in seconds."
      },
      {
        "name": "Density",
        "type": "float",
        "desc": "Density of the reverb."
      },
      {
        "name": "Diffusion",
        "type": "float",
        "desc": "Diffusion of the reverb."
      },
      {
        "name": "Gain",
        "type": "float",
        "desc": "Overall reverb gain."
      },
      {
        "name": "ReflectionsGain",
        "type": "float",
        "desc": "Gain of early reflections."
      },
      {
        "name": "LateGain",
        "type": "float",
        "desc": "Gain of the late reverb."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "DecayTime",
        "signature": "float DecayTime",
        "summary": "Decay time stored on the reverb asset.",
        "params": [],
        "blueprint": "Asset property",
        "gotcha": "Very long decay times can muddy the mix.",
        "snippetTitle": "Read reverb decay",
        "snippet": "#include \"Sound/ReverbEffect.h\"\n\nconst float Decay = ReverbEffect->DecayTime;"
      }
    ],
    "related": [
      "AAudioVolume",
      "USoundSubmix",
      "USoundEffectSubmixPreset",
      "USoundMix"
    ]
  },
  {
    "name": "USoundNode",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundNode.h",
    "kind": "UObject sound cue graph node",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class of nodes inside a Sound Cue graph, such as wave players, mixers, and random nodes.",
    "overview": "USoundNode is the base of the nodes that make up a USoundCue. Each node can have child nodes. At playback, the cue parses the node tree and produces wave instances. Gameplay code usually plays the cue rather than individual nodes.",
    "whenToUse": "Work with USoundNode when inspecting or extending Sound Cue graphs. For runtime playback, use USoundCue or UAudioComponent.",
    "properties": [
      {
        "name": "ChildNodes",
        "type": "TArray<TObjectPtr<USoundNode>>",
        "desc": "Child nodes connected under this node."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetMaxChildNodes",
        "signature": "virtual int32 GetMaxChildNodes()",
        "summary": "Returns the maximum number of child nodes this node can have.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Leaf nodes such as wave players return 0.",
        "snippetTitle": "Check whether a node can have children",
        "snippet": "#include \"Sound/SoundNode.h\"\n\nif (Node->GetMaxChildNodes() > 0)\n{\n    // This node can own child nodes.\n}"
      },
      {
        "name": "GetDuration",
        "signature": "virtual float GetDuration()",
        "summary": "Returns the maximum duration this node will play for.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Random and looping nodes may report an indefinite duration.",
        "snippetTitle": "Read node duration",
        "snippet": "const float Duration = Node->GetDuration();"
      },
      {
        "name": "InsertChildNode",
        "signature": "virtual void InsertChildNode(int32 Index)",
        "summary": "Inserts a child slot at an index.",
        "params": [
          [
            "Index (int32)",
            "Child index to insert."
          ]
        ],
        "blueprint": "C++ only (editor)",
        "gotcha": "This changes graph structure and is an editor operation.",
        "snippetTitle": "Insert a child slot",
        "snippet": "Node->InsertChildNode(0);"
      }
    ],
    "related": [
      "USoundCue",
      "USoundWave",
      "USoundBase",
      "USoundAttenuation"
    ]
  },
  {
    "name": "UDialogueWave",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/DialogueWave.h",
    "kind": "UObject dialogue asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Dialogue asset that maps spoken text and subtitles to sound waves for speaker and listener contexts.",
    "overview": "UDialogueWave stores a line of dialogue: the spoken text, subtitle override, and context mappings. Each mapping ties a speaker voice and target voices to a sound wave, so one line can have different recordings depending on who speaks and who is listening.",
    "whenToUse": "Use UDialogueWave for localized spoken lines with speaker context. Use USoundWave directly for non-dialogue sound effects.",
    "properties": [
      {
        "name": "SpokenText",
        "type": "FString",
        "desc": "The text spoken by the dialogue line."
      },
      {
        "name": "SubtitleOverride",
        "type": "FString",
        "desc": "Optional subtitle text used instead of the spoken text."
      },
      {
        "name": "ContextMappings",
        "type": "TArray<FDialogueContextMapping>",
        "desc": "Mappings from dialogue context to sound waves."
      },
      {
        "name": "VoiceActorDirection",
        "type": "FString",
        "desc": "Notes for the voice actor."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetWaveFromContext",
        "signature": "USoundBase* GetWaveFromContext(const FDialogueContext& Context) const",
        "summary": "Returns the sound mapped to a dialogue context.",
        "params": [
          [
            "Context (const FDialogueContext&)",
            "Speaker and target voices."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns nullptr if no mapping matches the context.",
        "snippetTitle": "Find the wave for a speaker",
        "snippet": "#include \"Sound/DialogueWave.h\"\n\nUSoundBase* Line = DialogueWave->GetWaveFromContext(Context);"
      },
      {
        "name": "GetLocalizedSubtitle",
        "signature": "FText GetLocalizedSubtitle(const FDialogueContext& Context) const",
        "summary": "Returns the localized subtitle for a context.",
        "params": [
          [
            "Context (const FDialogueContext&)",
            "Speaker and target voices."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "If a subtitle override is set, it is used instead of the spoken text.",
        "snippetTitle": "Show a subtitle",
        "snippet": "const FText Subtitle = DialogueWave->GetLocalizedSubtitle(Context);"
      },
      {
        "name": "SupportsContext",
        "signature": "bool SupportsContext(const FDialogueContext& Context) const",
        "summary": "Returns whether this dialogue wave has a mapping for the context.",
        "params": [
          [
            "Context (const FDialogueContext&)",
            "Context to test."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check this before playing if some contexts are optional.",
        "snippetTitle": "Test a dialogue context",
        "snippet": "if (DialogueWave->SupportsContext(Context))\n{\n    // A mapped wave exists for this context.\n}"
      }
    ],
    "related": [
      "USoundWave",
      "USoundBase",
      "UAudioComponent"
    ]
  },
  {
    "name": "USoundWaveProcedural",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundWaveProcedural.h",
    "kind": "USoundWave generated at runtime",
    "inherits": [
      "USoundWave",
      "USoundBase",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A sound wave whose PCM audio is queued at runtime instead of being imported from a file.",
    "overview": "USoundWaveProcedural plays audio produced while the game runs. You queue PCM bytes with QueueAudio, and the audio renderer pulls them during playback. It is useful for synthesized audio, voice playback, or audio produced by game code. If the queue runs dry, the underflow delegate fires.",
    "whenToUse": "Use USoundWaveProcedural when your code produces PCM samples. Use USoundWave for imported files and UMetaSoundSource for node-graph synthesis.",
    "properties": [
      {
        "name": "SampleByteSize",
        "type": "int32",
        "desc": "Size in bytes of one sample."
      },
      {
        "name": "OnSoundWaveProceduralUnderflow",
        "type": "FOnSoundWaveProceduralUnderflow",
        "desc": "Called when the procedural buffer underflows."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "QueueAudio",
        "signature": "void QueueAudio(const uint8* AudioData, const int32 BufferSize)",
        "summary": "Queues PCM audio bytes for playback.",
        "params": [
          [
            "AudioData (const uint8*)",
            "PCM sample bytes."
          ],
          [
            "BufferSize (const int32)",
            "Number of bytes to queue."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Queue enough audio ahead of playback to avoid underflow.",
        "snippetTitle": "Queue generated PCM",
        "snippet": "#include \"Sound/SoundWaveProcedural.h\"\n\nProceduralWave->QueueAudio(PCMBytes.GetData(), PCMBytes.Num());"
      },
      {
        "name": "GetAvailableAudioByteCount",
        "signature": "int32 GetAvailableAudioByteCount()",
        "summary": "Returns how many queued audio bytes are still available.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use this to decide when to queue more audio.",
        "snippetTitle": "Refill when the queue is low",
        "snippet": "if (ProceduralWave->GetAvailableAudioByteCount() < 4096)\n{\n    // Queue more PCM.\n}"
      },
      {
        "name": "ResetAudio",
        "signature": "void ResetAudio()",
        "summary": "Clears queued procedural audio.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Resetting while playing can cause a gap or underflow.",
        "snippetTitle": "Clear the procedural buffer",
        "snippet": "ProceduralWave->ResetAudio();"
      }
    ],
    "related": [
      "USoundWave",
      "UAudioComponent",
      "UMetaSoundSource",
      "USoundSourceBus"
    ]
  },
  {
    "name": "USoundSourceBus",
    "category": "Audio Assets, Submixes & MetaSounds",
    "categoryId": "wave10-audio-submixes-metasounds",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundSourceBus.h",
    "kind": "USoundWave that plays an audio bus",
    "inherits": [
      "USoundWave",
      "USoundBase",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A playable sound wave that outputs audio from an audio bus, so a bus can be played like a source.",
    "overview": "USoundSourceBus is a USoundWave that plays the signal of a UAudioBus. It lets bus audio be treated as a source. It has a channel layout, a duration, and an option to deactivate when silent.",
    "whenToUse": "Use USoundSourceBus when you need to play or route an audio bus as a sound source. Use UAudioBus itself as the routing destination.",
    "properties": [
      {
        "name": "AudioBus",
        "type": "TObjectPtr<UAudioBus>",
        "desc": "Audio bus whose signal this source bus plays."
      },
      {
        "name": "SourceBusChannels",
        "type": "ESourceBusChannels",
        "desc": "Channel layout of the source bus."
      },
      {
        "name": "SourceBusDuration",
        "type": "float",
        "desc": "Duration in seconds of the source bus."
      },
      {
        "name": "bAutoDeactivateWhenSilent",
        "type": "bool",
        "desc": "Whether to stop the source bus when it becomes silent."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetDuration",
        "signature": "virtual float GetDuration()",
        "summary": "Returns the duration of the source bus.",
        "params": [],
        "blueprint": "C++ / Blueprint",
        "gotcha": "A source bus can be configured to play without a short fixed duration.",
        "snippetTitle": "Read source bus duration",
        "snippet": "#include \"Sound/SoundSourceBus.h\"\n\nconst float Duration = SourceBus->GetDuration();"
      },
      {
        "name": "IsPlayable",
        "signature": "virtual bool IsPlayable()",
        "summary": "Returns whether this source bus can be played.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check this before assigning the sound if the bus setup may be incomplete.",
        "snippetTitle": "Check playability",
        "snippet": "if (SourceBus->IsPlayable())\n{\n    AudioComponent->SetSound(SourceBus);\n    AudioComponent->Play();\n}"
      }
    ],
    "related": [
      "UAudioBus",
      "USoundWave",
      "USoundSubmix",
      "UAudioComponent"
    ]
  }
];
