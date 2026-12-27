// Wave 7 — Audio Mixing, Localization & Core Utilities (8 classes)
export const AUDIO_INPUT_LOCALIZATION = [
  {
    "name": "AAmbientSound",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/AmbientSound.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Level-placeable sound actor wrapping a UAudioComponent for looping environmental beds, machinery hums, waterfalls, and spatial ambience.",
    "overview": "AAmbientSound is the standard actor level designers drag into maps to place localized background audio (fires, generators, wind, neon signs). In C++, you control it cleanly through its inner GetAudioComponent() to fade ambience in and out or trigger runtime parameter changes.",
    "whenToUse": "Use AAmbientSound for world-placed environmental audio emitters that you want to fade, pause, or swap dynamically during gameplay.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetAudioComponent()",
        "desc": "Returns the actor's UAudioComponent for Play, Stop, FadeIn, FadeOut, and parameter updates."
      }
    ],
    "functions": [
      {
        "name": "GetAudioComponent",
        "signature": "UAudioComponent* GetAudioComponent() const",
        "summary": "Returns the owned UAudioComponent that plays the ambient sound asset.",
        "params": [],
        "blueprint": "Get Audio Component",
        "gotcha": "Always check GetAudioComponent() for null before calling FadeIn/FadeOut on dynamically spawned actors.",
        "snippetTitle": "Fade out a generator's ambient hum when power is cut",
        "snippet": "if (UAudioComponent* Audio = GeneratorAmbientActor->GetAudioComponent())\n{\n    Audio->FadeOut(1.5f, 0.0f);\n}"
      },
      {
        "name": "Play",
        "signature": "void Play(float StartTime = 0.f)",
        "summary": "Starts playback of the ambient sound from the specified offset in seconds.",
        "params": [
          [
            "StartTime",
            "Playback start offset in seconds."
          ]
        ],
        "blueprint": "Play (on AudioComponent)",
        "gotcha": "Prefer FadeIn() over raw Play() for looping ambience so players do not hear an abrupt audio click.",
        "snippetTitle": "Start an ambient alarm actor when security is breached",
        "snippet": "if (UAudioComponent* Audio = AlarmAmbientActor->GetAudioComponent())\n{\n    Audio->FadeIn(0.4f, 1.0f);\n}"
      },
      {
        "name": "Stop",
        "signature": "void Stop()",
        "summary": "Immediately stops the ambient sound's playback.",
        "params": [],
        "blueprint": "Stop (on AudioComponent)",
        "gotcha": "Use FadeOut(0.5f, 0.0f) instead of abrupt Stop() unless cutting sound instantaneously for a dramatic silence beat.",
        "snippetTitle": "Silence an ambient emitter immediately",
        "snippet": "if (UAudioComponent* Audio = AmbienceActor->GetAudioComponent())\n{\n    Audio->Stop();\n}"
      },
      {
        "name": "AdjustVolume",
        "signature": "void AdjustVolume(float AdjustVolumeDuration, float AdjustVolumeLevel)",
        "summary": "Smoothly ramps the ambient emitter's volume multiplier over a duration without stopping playback.",
        "params": [
          [
            "AdjustVolumeDuration",
            "Ramp duration in seconds."
          ],
          [
            "AdjustVolumeLevel",
            "Target linear volume multiplier."
          ]
        ],
        "blueprint": "Adjust Volume (on AudioComponent)",
        "gotcha": "Remember AdjustVolumeLevel = 0.0f keeps the voice virtualized or playing silently—use FadeOut() if you want to free the audio voice.",
        "snippetTitle": "Duck crowd ambience volume while an announcer speaks",
        "snippet": "if (UAudioComponent* Audio = CrowdAmbience->GetAudioComponent())\n{\n    Audio->AdjustVolume(0.6f, 0.35f);\n}"
      }
    ]
  },
  {
    "name": "AAudioVolume",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/AudioVolume.h",
    "kind": "AVolume class",
    "inherits": [
      "AVolume",
      "ABrush",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Spatial volume that automatically applies reverb, interior occlusion/LPF filtering, and submix sends when the listener or sound sources enter it.",
    "overview": "AAudioVolume defines acoustic zones in a level—such as cathedrals, caves, underwater tunnels, or soundproof rooms. When the player's audio listener enters the volume, Unreal automatically blends its FReverbSettings and FInteriorSettings to dampen exterior noises and add realistic space acoustics.",
    "whenToUse": "Use AAudioVolume to create acoustic environments, muffled indoor/outdoor transitions, or dynamic underwater audio zones toggled at runtime.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetEnabled(bool)",
        "desc": "Enables or disables the volume's reverb and interior filtering dynamically."
      }
    ],
    "functions": [
      {
        "name": "SetEnabled",
        "signature": "void SetEnabled(bool bNewEnabled)",
        "summary": "Toggles whether this audio volume actively affects the listener and sounds inside it.",
        "params": [
          [
            "bNewEnabled",
            "True to activate the acoustic zone, false to bypass it."
          ]
        ],
        "blueprint": "Set Enabled",
        "gotcha": "Toggle SetEnabled(false) when a blast door opens so exterior sounds stop being occluded by an indoor AudioVolume.",
        "snippetTitle": "Disable an airtight room's audio occlusion when the airlock opens",
        "snippet": "AirlockAudioVolume->SetEnabled(false);"
      },
      {
        "name": "SetPriority",
        "signature": "void SetPriority(float NewPriority)",
        "summary": "Sets the overlap priority when a listener is inside multiple nested AudioVolumes; higher priority wins.",
        "params": [
          [
            "NewPriority",
            "Floating-point priority value."
          ]
        ],
        "blueprint": "Set Priority",
        "gotcha": "Give small interior rooms higher Priority than large outdoor courtyard AudioVolumes that surround them.",
        "snippetTitle": "Ensure a vault room overrides an outer building audio volume",
        "snippet": "VaultAudioVolume->SetPriority(5.0f);"
      },
      {
        "name": "SetReverbSettings",
        "signature": "void SetReverbSettings(const FReverbSettings& NewReverbSettings)",
        "summary": "Updates the reverb preset, volume, and fade time applied when the listener is inside this volume.",
        "params": [
          [
            "NewReverbSettings",
            "Configured FReverbSettings struct referencing a UReverbEffect."
          ]
        ],
        "blueprint": "Set Reverb Settings",
        "gotcha": "Set FadeTime to at least 0.3–0.8 seconds so walking through doorways produces smooth reverb transitions.",
        "snippetTitle": "Apply a cavern reverb preset to an AudioVolume at runtime",
        "snippet": "FReverbSettings Settings;\nSettings.bApplyReverb = true;\nSettings.ReverbEffect = CavernReverbEffect;\nSettings.Volume = 0.65f;\nSettings.FadeTime = 0.75f;\nCaveAudioVolume->SetReverbSettings(Settings);"
      },
      {
        "name": "SetInteriorSettings",
        "signature": "void SetInteriorSettings(const FInteriorSettings& NewInteriorSettings)",
        "summary": "Configures how exterior sounds are attenuated and low-pass filtered when the listener is inside the volume.",
        "params": [
          [
            "NewInteriorSettings",
            "FInteriorSettings defining ExteriorVolume, ExteriorLPF, and fade times."
          ]
        ],
        "blueprint": "Set Interior Settings",
        "gotcha": "Ensure sound classes on exterior emitters have bApplyAmbientVolumes = true so they respond to InteriorSettings.",
        "snippetTitle": "Muffle exterior rain when the player steps inside a cabin",
        "snippet": "FInteriorSettings Interior;\nInterior.ExteriorVolume = 0.25f;\nInterior.ExteriorLPF = 900.0f;\nInterior.ExteriorTime = 0.5f;\nCabinAudioVolume->SetInteriorSettings(Interior);"
      }
    ]
  },
  {
    "name": "USoundClass",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundClass.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Hierarchical audio routing category (Master, Music, SFX, Voice, UI) used for volume sliders, ducking, and submix routing.",
    "overview": "USoundClass organizes every sound asset in your game into a tree (for example Master -> Music, SFX, Dialogue, UI). Settings menus adjust volume per USoundClass via USoundMix overrides, and gameplay events (like pause menus or radio chatter) can duck entire categories cleanly.",
    "whenToUse": "Use USoundClass to group game audio into mixable categories driven by player volume settings and gameplay ducking mixes.",
    "properties": [],
    "lifecycle": [
      {
        "name": "UGameplayStatics::SetSoundMixClassOverride(...)",
        "desc": "Overrides a SoundClass's volume and pitch smoothly at runtime via an active USoundMix."
      }
    ],
    "functions": [
      {
        "name": "SetSoundMixClassOverride (via UGameplayStatics)",
        "signature": "static void UGameplayStatics::SetSoundMixClassOverride(const UObject* WorldContextObject, USoundMix* InSoundMixModifier, USoundClass* InSoundClass, float Volume = 1.0f, float Pitch = 1.0f, float FadeInTime = 1.0f, bool bApplyToChildren = true)",
        "summary": "Adjusts a SoundClass's runtime volume and pitch cleanly using a pushed USoundMix—the standard way to power Settings menu volume sliders.",
        "params": [
          [
            "InSoundMixModifier",
            "USoundMix asset holding the runtime override."
          ],
          [
            "InSoundClass",
            "Target USoundClass (such as SC_Music or SC_SFX)."
          ],
          [
            "Volume",
            "Linear volume multiplier (0.0 to 1.0)."
          ],
          [
            "FadeInTime",
            "Smooth fade time in seconds."
          ]
        ],
        "blueprint": "Set Sound Mix Class Override",
        "gotcha": "Never mutate SoundClass->Properties.Volume directly if you want clean saveable mixes—push a BaseSettingsSoundMix and call SetSoundMixClassOverride instead.",
        "snippetTitle": "Apply a player's Music volume slider from the Settings menu",
        "snippet": "UGameplayStatics::PushSoundMixModifier(GetWorld(), UserSettingsMix);\nUGameplayStatics::SetSoundMixClassOverride(GetWorld(), UserSettingsMix, MusicSoundClass, MusicVolume, 1.0f, 0.1f, true);"
      },
      {
        "name": "Properties (property)",
        "signature": "FSoundClassProperties Properties",
        "summary": "Default routing, volume, pitch, voice-priority, and ambient-volume flags for sounds in this class.",
        "params": [],
        "blueprint": "Sound Class Properties",
        "gotcha": "Enable bIsUISound = true on your UI SoundClass so menu clicks still play while the game world is paused.",
        "snippetTitle": "Inspect whether a SoundClass continues playing while paused",
        "snippet": "const bool bPlaysWhilePaused = TargetSoundClass->Properties.bIsUISound;"
      },
      {
        "name": "ChildClasses (property)",
        "signature": "TArray<TObjectPtr<USoundClass>> ChildClasses",
        "summary": "Direct child USoundClass assets that inherit volume and pitch multipliers from this parent class.",
        "params": [],
        "blueprint": "Child Classes",
        "gotcha": "Keep your SoundClass tree shallow (Master -> Music / SFX / Voice / UI) so mix overrides stay predictable.",
        "snippetTitle": "Log all child sound classes under the Master SoundClass",
        "snippet": "for (USoundClass* Child : MasterSoundClass->ChildClasses)\n{\n    if (Child) UE_LOG(LogTemp, Log, TEXT(\"Sub-class: %s\"), *Child->GetName());\n}"
      },
      {
        "name": "ParentClass (property)",
        "signature": "TObjectPtr<USoundClass> ParentClass",
        "summary": "Parent USoundClass in the audio routing hierarchy.",
        "params": [],
        "blueprint": "Parent Class",
        "gotcha": "Pass bApplyToChildren = true in SetSoundMixClassOverride so changing Master volume scales all child categories automatically.",
        "snippetTitle": "Verify a SoundClass routes into the Master SoundClass",
        "snippet": "const bool bUnderMaster = (SfxSoundClass->ParentClass == MasterSoundClass);"
      }
    ]
  },
  {
    "name": "USoundMix",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Sound/SoundMix.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Runtime audio mix modifier that ducks SoundClass volumes, shifts pitch, or applies EQ filters during pause menus, slow-motion, or dialogue.",
    "overview": "USoundMix assets let sound designers and programmers push and pop layered audio states—such as ducking music and SFX by 60% during critical story dialogue, applying a muffled low-pass EQ during flashbangs or pause screens, or driving user volume sliders cleanly.",
    "whenToUse": "Use USoundMix with PushSoundMixModifier / PopSoundMixModifier for pause-menu muffling, dialogue ducking, slow-mo pitch drops, and volume settings.",
    "properties": [],
    "lifecycle": [
      {
        "name": "PushSoundMixModifier(World, Mix)",
        "desc": "Activates the SoundMix with its configured FadeInTime."
      },
      {
        "name": "PopSoundMixModifier(World, Mix)",
        "desc": "Smoothly removes the SoundMix using its FadeOutTime."
      }
    ],
    "functions": [
      {
        "name": "PushSoundMixModifier (via UGameplayStatics)",
        "signature": "static void UGameplayStatics::PushSoundMixModifier(const UObject* WorldContextObject, USoundMix* InSoundMixModifier)",
        "summary": "Pushes a USoundMix onto the active audio mix stack, fading in its SoundClass volume/pitch and EQ adjustments.",
        "params": [
          [
            "WorldContextObject",
            "Active world context."
          ],
          [
            "InSoundMixModifier",
            "USoundMix asset to activate."
          ]
        ],
        "blueprint": "Push Sound Mix Modifier",
        "gotcha": "Always pair every PushSoundMixModifier with a matching PopSoundMixModifier when the state ends so mixes do not stack indefinitely.",
        "snippetTitle": "Muffle combat audio when the player opens the pause menu",
        "snippet": "UGameplayStatics::PushSoundMixModifier(GetWorld(), PauseMenuSoundMix);"
      },
      {
        "name": "PopSoundMixModifier (via UGameplayStatics)",
        "signature": "static void UGameplayStatics::PopSoundMixModifier(const UObject* WorldContextObject, USoundMix* InSoundMixModifier)",
        "summary": "Removes a previously pushed USoundMix from the audio mix stack, restoring normal volumes over FadeOutTime.",
        "params": [
          [
            "WorldContextObject",
            "Active world context."
          ],
          [
            "InSoundMixModifier",
            "USoundMix asset to deactivate."
          ]
        ],
        "blueprint": "Pop Sound Mix Modifier",
        "gotcha": "Popping a mix that is not currently active is a safe no-op.",
        "snippetTitle": "Restore full combat audio when closing the pause menu",
        "snippet": "UGameplayStatics::PopSoundMixModifier(GetWorld(), PauseMenuSoundMix);"
      },
      {
        "name": "ClearSoundMixModifiers (via UGameplayStatics)",
        "signature": "static void UGameplayStatics::ClearSoundMixModifiers(const UObject* WorldContextObject)",
        "summary": "Clears all currently pushed SoundMix modifiers from the audio device immediately.",
        "params": [
          [
            "WorldContextObject",
            "Active world context."
          ]
        ],
        "blueprint": "Clear Sound Mix Modifiers",
        "gotcha": "Remember that ClearSoundMixModifiers also clears your UserSettingsMix if it was pushed—re-apply user volume overrides right after calling it.",
        "snippetTitle": "Reset temporary gameplay mixes when returning to the main menu",
        "snippet": "UGameplayStatics::ClearSoundMixModifiers(GetWorld());\nReapplyUserVolumeSettings();"
      },
      {
        "name": "SoundClassEffects (property)",
        "signature": "TArray<FSoundClassAdjuster> SoundClassEffects",
        "summary": "Array of per-SoundClass volume and pitch adjusters applied while this mix is active.",
        "params": [],
        "blueprint": "Sound Class Effects",
        "gotcha": "Author static ducking curves directly on the USoundMix asset in the editor so sound designers can tune them without a C++ recompile.",
        "snippetTitle": "Inspect how many SoundClass adjusters a SoundMix defines",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Mix %s adjusts %d classes\"), *DialogueDuckMix->GetName(), DialogueDuckMix->SoundClassEffects.Num());"
      }
    ]
  },
  {
    "name": "UStringTable",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Internationalization/StringTable.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Centralized localization asset storing key-to-FText string entries so UI labels, item descriptions, and dialogue share one clean translation source.",
    "overview": "UStringTable (and its FStringTable / LOCTABLE C++ macros) lets teams store all localized text in reusable tables (or imported CSV files) instead of scattering duplicate text literals across hundreds of Blueprints and C++ files. Referencing a key from a String Table guarantees consistent updates and effortless localization.",
    "whenToUse": "Use UStringTable for UI menus, weapon descriptions, quest logs, and error messages that need clean localization and designer-friendly CSV editing.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetStringTableId()",
        "desc": "Returns the FName table ID used with FText::FromStringTable()."
      }
    ],
    "functions": [
      {
        "name": "GetStringTableId",
        "signature": "FName GetStringTableId() const",
        "summary": "Returns the registered FName identifier of this String Table for use with FText::FromStringTable().",
        "params": [],
        "blueprint": "Make Text from String Table",
        "gotcha": "Ensure the UStringTable asset is loaded in memory (or referenced via a UPROPERTY) before calling FText::FromStringTable() with its table ID.",
        "snippetTitle": "Resolve a localized weapon name from a UStringTable asset",
        "snippet": "const FName TableId = ItemStringTable->GetStringTableId();\nconst FText WeaponTitle = FText::FromStringTable(TableId, TEXT(\"Weapon_PlasmaRifle_Name\"));"
      },
      {
        "name": "GetStringTable",
        "signature": "FStringTableConstRef GetStringTable() const",
        "summary": "Returns the underlying immutable FStringTable containing all key-value source strings and metadata.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Use GetStringTable()->FindEntry(Key) to verify a key exists before falling back to a default label.",
        "snippetTitle": "Check whether a localization key exists inside a UStringTable",
        "snippet": "FString SourceText;\nif (ItemStringTable->GetStringTable()->GetSourceString(TEXT(\"Tooltip_Reload\"), SourceText))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Source text: %s\"), *SourceText);\n}"
      },
      {
        "name": "GetMutableStringTable",
        "signature": "FStringTableRef GetMutableStringTable()",
        "summary": "Returns a mutable reference to the underlying FStringTable for editor importers or procedural string-table builders.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Avoid mutating String Tables in shipped runtime builds—treat them as read-only localization assets at runtime.",
        "snippetTitle": "Insert a new entry into a String Table in an editor utility",
        "snippet": "ItemStringTable->GetMutableStringTable()->SetSourceString(TEXT(\"Quest_01_Title\"), TEXT(\"Restore the Relay\"));"
      },
      {
        "name": "FText::FromStringTable (usage)",
        "signature": "static FText FText::FromStringTable(const FName InTableId, const FString& InKey, const EStringTableLoadingPolicy InLoadingPolicy = EStringTableLoadingPolicy::FindOrLoad)",
        "summary": "Creates a live localized FText bound to a key inside a registered String Table.",
        "params": [
          [
            "InTableId",
            "Registered FName table ID (or asset path)."
          ],
          [
            "InKey",
            "Key string inside the table."
          ]
        ],
        "blueprint": "Make Text from String Table",
        "gotcha": "If the key is missing, FText::FromStringTable returns <MISSING STRING TABLE ENTRY>, making missing translations immediately visible in QA.",
        "snippetTitle": "Bind a HUD button label directly to a String Table key",
        "snippet": "PlayButtonLabel->SetText(FText::FromStringTable(FName(TEXT(\"/Game/Localization/ST_Menus.ST_Menus\")), TEXT(\"Btn_Play\")));"
      }
    ]
  },
  {
    "name": "FDateTime",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "CoreUObject",
    "buildCs": "Core",
    "include": "Misc/DateTime.h",
    "kind": "USTRUCT",
    "inherits": [],
    "children": [],
    "oneLiner": "Calendar date-and-time struct (UTC or local) for save-game timestamps, daily login rewards, cooldowns, and ISO-8601 serialization.",
    "overview": "FDateTime represents an exact point in calendar time down to 100-nanosecond ticks. It pairs seamlessly with FTimespan for calendar arithmetic, formats cleanly into ISO-8601 strings for JSON APIs, and is Blueprint-exposed for displaying save-slot timestamps.",
    "whenToUse": "Use FDateTime::UtcNow() for save-file timestamps, server-synced daily quests, and telemetry logs; use FDateTime::Now() only for displaying local wall-clock time to the player.",
    "properties": [],
    "lifecycle": [
      {
        "name": "FDateTime::UtcNow() / FDateTime::Now()",
        "desc": "Captures current UTC or local system date and time."
      }
    ],
    "functions": [
      {
        "name": "UtcNow",
        "signature": "static FDateTime UtcNow()",
        "summary": "Returns the current date and time in Coordinated Universal Time (UTC).",
        "params": [],
        "blueprint": "Utc Now",
        "gotcha": "Always store UtcNow() in save files and leaderboards rather than Now() so players traveling across time zones or Daylight Saving transitions never break elapsed-time math.",
        "snippetTitle": "Stamp a save-game header with the current UTC time",
        "snippet": "SaveGameObj->SavedAtUtc = FDateTime::UtcNow();"
      },
      {
        "name": "ToIso8601",
        "signature": "FString ToIso8601() const",
        "summary": "Formats the date and time into a standard ISO-8601 string (YYYY-MM-DDTHH:MM:SS.SSSZ) for JSON payloads and logs.",
        "params": [],
        "blueprint": "To String (DateTime)",
        "gotcha": "Pair ToIso8601() with FDateTime::ParseIso8601() for lossless round-trip serialization across web backends.",
        "snippetTitle": "Serialize a match timestamp to ISO-8601 for an HTTP telemetry call",
        "snippet": "const FString TimestampStr = FDateTime::UtcNow().ToIso8601();\nJsonObj->SetStringField(TEXT(\"completedAt\"), TimestampStr);"
      },
      {
        "name": "ParseIso8601",
        "signature": "static bool ParseIso8601(const TCHAR* DateTimeString, FDateTime& OutDateTime)",
        "summary": "Parses an ISO-8601 timestamp string into an FDateTime value, returning true on success.",
        "params": [
          [
            "DateTimeString",
            "ISO-8601 string such as 2026-12-27T18:30:00Z."
          ],
          [
            "OutDateTime",
            "Output FDateTime populated if parsing succeeds."
          ]
        ],
        "blueprint": "Parse Iso8601",
        "gotcha": "Always check the boolean return value before using OutDateTime to guard against malformed server responses.",
        "snippetTitle": "Parse a seasonal event end date from a backend config string",
        "snippet": "FDateTime EventEndUtc;\nif (FDateTime::ParseIso8601(*ConfigEndString, EventEndUtc))\n{\n    const FTimespan Remaining = EventEndUtc - FDateTime::UtcNow();\n}"
      },
      {
        "name": "ToUnixTimestamp",
        "signature": "int64 ToUnixTimestamp() const",
        "summary": "Converts the FDateTime into whole seconds elapsed since the Unix epoch (January 1, 1970 UTC).",
        "params": [],
        "blueprint": "To Unix Timestamp",
        "gotcha": "Use ToUnixTimestampDecimal() if you need sub-second precision.",
        "snippetTitle": "Compute elapsed seconds since a player's last daily reward claim",
        "snippet": "const int64 ElapsedSec = FDateTime::UtcNow().ToUnixTimestamp() - LastClaimUtc.ToUnixTimestamp();\nconst bool bCanClaimDaily = (ElapsedSec >= 86400);"
      }
    ]
  },
  {
    "name": "FRandomStream",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "CoreUObject",
    "buildCs": "Core",
    "include": "Math/RandomStream.h",
    "kind": "USTRUCT",
    "inherits": [],
    "children": [],
    "oneLiner": "Deterministic, seedable pseudorandom number generator for reproducible procedural levels, roguelike runs, and loot tables.",
    "overview": "Unlike global FMath::Rand() calls which share process-wide state, FRandomStream encapsulates its own integer seed and internal state. Passing the same seed produces the exact same sequence of integers, floats, and unit vectors on every machine—essential for roguelike run seeds, procedural dungeons, and deterministic replays.",
    "whenToUse": "Use FRandomStream whenever you want reproducible randomness from a shareable seed (procedural maps, loot rolls, recoil patterns, PCG).",
    "properties": [],
    "lifecycle": [
      {
        "name": "Initialize(int32 InSeed)",
        "desc": "Seeds the stream deterministically so subsequent rolls are 100% reproducible."
      },
      {
        "name": "Reset()",
        "desc": "Rewinds the stream back to its InitialSeed to replay the exact same sequence."
      }
    ],
    "functions": [
      {
        "name": "Initialize",
        "signature": "void Initialize(int32 InSeed)",
        "summary": "Sets both InitialSeed and CurrentSeed to a deterministic integer seed.",
        "params": [
          [
            "InSeed",
            "Integer seed value (e.g., hashed from a player-entered run code)."
          ]
        ],
        "blueprint": "Set Random Stream Seed",
        "gotcha": "Keep separate FRandomStream instances for map generation vs. loot drops so changing loot balance does not alter the dungeon layout for the same run seed.",
        "snippetTitle": "Seed a procedural dungeon generator from a player's run code",
        "snippet": "FRandomStream DungeonRng;\nDungeonRng.Initialize(FCrc::StrCrc32(*RunSeedCode));\nconst int32 RoomCount = DungeonRng.RandRange(8, 14);"
      },
      {
        "name": "RandRange",
        "signature": "int32 RandRange(int32 Min, int32 Max) const",
        "summary": "Returns a deterministic random integer inclusively between Min and Max.",
        "params": [
          [
            "Min",
            "Minimum inclusive integer."
          ],
          [
            "Max",
            "Maximum inclusive integer."
          ]
        ],
        "blueprint": "Random Integer in Range from Stream",
        "gotcha": "Remember Max is inclusive—for array indices pass RandRange(0, Array.Num() - 1).",
        "snippetTitle": "Pick a deterministic loot item from an array using FRandomStream",
        "snippet": "if (LootPool.Num() > 0)\n{\n    const int32 Index = LootRng.RandRange(0, LootPool.Num() - 1);\n    SpawnLootItem(LootPool[Index]);\n}"
      },
      {
        "name": "FRandRange",
        "signature": "float FRandRange(float InMin, float InMax) const",
        "summary": "Returns a deterministic random float between InMin and InMax.",
        "params": [
          [
            "InMin",
            "Lower float bound."
          ],
          [
            "InMax",
            "Upper float bound."
          ]
        ],
        "blueprint": "Random Float in Range from Stream",
        "gotcha": "Use FRandRange for uniform scale/yaw variation when scattering procedural props.",
        "snippetTitle": "Randomize rock yaw and scale deterministically",
        "snippet": "const float Yaw = PropRng.FRandRange(0.0f, 360.0f);\nconst float Scale = PropRng.FRandRange(0.85f, 1.35f);"
      },
      {
        "name": "VRandCone",
        "signature": "FVector VRandCone(FVector const& Dir, float ConeHalfAngleRad) const",
        "summary": "Returns a deterministic random unit vector inside a cone around Dir—ideal for weapon pellet spread.",
        "params": [
          [
            "Dir",
            "Normalized forward aim direction."
          ],
          [
            "ConeHalfAngleRad",
            "Half-angle of the spread cone in radians (use FMath::DegreesToRadians)."
          ]
        ],
        "blueprint": "Random Unit Vector in Cone in Degrees from Stream",
        "gotcha": "VRandCone takes radians in C++; convert degrees with FMath::DegreesToRadians(SpreadDeg).",
        "snippetTitle": "Generate reproducible shotgun pellet directions from a seed",
        "snippet": "const float HalfAngleRad = FMath::DegreesToRadians(6.5f);\nconst FVector PelletDir = SpreadRng.VRandCone(AimForward, HalfAngleRad);"
      }
    ]
  },
  {
    "name": "UBlueprintFunctionLibrary",
    "category": "Audio Mixing, Localization & Core Utilities",
    "categoryId": "audio-input-localization",
    "accent": "indigo",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Kismet/BlueprintFunctionLibrary.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UGameplayStatics",
      "UKismetMathLibrary",
      "UKismetSystemLibrary",
      "UKismetStringLibrary"
    ],
    "oneLiner": "Base class for static C++ utility libraries that expose clean, reusable helper functions to every Blueprint graph in your project.",
    "overview": "UBlueprintFunctionLibrary is the standard way to bridge C++ utilities into Blueprint without requiring an actor or component instance. Every static UFUNCTION(BlueprintCallable) or UFUNCTION(BlueprintPure) declared on your subclass becomes globally searchable in Blueprints—just like UGameplayStatics or UKismetMathLibrary.",
    "whenToUse": "Subclass UBlueprintFunctionLibrary whenever you write stateless gameplay math, formatting, sorting, or subsystem-lookup helpers that designers should call from any Blueprint.",
    "properties": [],
    "lifecycle": [
      {
        "name": "Static UFUNCTIONs only",
        "desc": "Blueprint Function Libraries are never instantiated at runtime; all exposed methods are static."
      }
    ],
    "functions": [
      {
        "name": "BlueprintCallable static helper (pattern)",
        "signature": "UFUNCTION(BlueprintCallable, Category = \"MyGame|Utils\", meta = (WorldContext = \"WorldContextObject\"))",
        "summary": "Exposes a static C++ function to Blueprints while automatically receiving the calling Blueprint's WorldContextObject.",
        "params": [
          [
            "WorldContextObject",
            "Hidden Blueprint pin automatically wired by Unreal to the calling graph's context."
          ]
        ],
        "blueprint": "Appears as a global node in every Blueprint",
        "gotcha": "Always resolve the world with GEngine->GetWorldFromContextObject(WorldContextObject, EGetWorldErrorMode::LogAndReturnNull) and null-check it.",
        "snippetTitle": "Expose a custom WorldContext helper in a UBlueprintFunctionLibrary",
        "snippet": "UCLASS()\nclass UMyGameBlueprintLibrary : public UBlueprintFunctionLibrary\n{\n    GENERATED_BODY()\npublic:\n    UFUNCTION(BlueprintCallable, Category = \"MyGame\", meta = (WorldContext = \"WorldContextObject\"))\n    static bool IsMatchInProgress(const UObject* WorldContextObject);\n};"
      },
      {
        "name": "BlueprintPure helper (pattern)",
        "signature": "UFUNCTION(BlueprintPure, Category = \"MyGame|Math\")",
        "summary": "Exposes a side-effect-free pure node with no execution pins (evaluated on demand when its output is read).",
        "params": [],
        "blueprint": "Green pure node with no exec pins",
        "gotcha": "Remember Blueprint re-evaluates pure nodes once for EVERY connected input pin—keep BlueprintPure functions fast and side-effect-free.",
        "snippetTitle": "Expose a fast pure formatting helper for HUD timers",
        "snippet": "UFUNCTION(BlueprintPure, Category = \"MyGame|UI\")\nstatic FText FormatMatchClock(float TotalSeconds)\n{\n    const int32 Sec = FMath::Max(0, FMath::FloorToInt(TotalSeconds));\n    return FText::FromString(FString::Printf(TEXT(\"%02d:%02d\"), Sec / 60, Sec % 60));\n}"
      },
      {
        "name": "DefaultToSelf metadata (pattern)",
        "signature": "UFUNCTION(BlueprintCallable, meta = (DefaultToSelf = \"TargetActor\"))",
        "summary": "Automatically binds a pointer parameter to Self inside Blueprint graphs so designers do not have to drag a Self node.",
        "params": [
          [
            "TargetActor",
            "Parameter defaulting to the calling Blueprint actor."
          ]
        ],
        "blueprint": "Pin defaults to self automatically",
        "gotcha": "Always null-check TargetActor in C++ even with DefaultToSelf, because non-actor Blueprints (like Widgets) can still pass null.",
        "snippetTitle": "Default an actor parameter to Self for designer convenience",
        "snippet": "UFUNCTION(BlueprintCallable, Category = \"MyGame|Combat\", meta = (DefaultToSelf = \"TargetActor\"))\nstatic bool HasStatusTag(AActor* TargetActor, FGameplayTag Tag);"
      },
      {
        "name": "ExpandEnumAsExecs metadata (pattern)",
        "signature": "UFUNCTION(BlueprintCallable, meta = (ExpandEnumAsExecs = \"OutBranches\"))",
        "summary": "Turns an output UENUM parameter into multiple named execution output pins (like Success / Failure) directly on the Blueprint node.",
        "params": [
          [
            "OutBranches",
            "Output enum reference expanded into execution pins."
          ]
        ],
        "blueprint": "Multi-pin branch node in Blueprint",
        "gotcha": "This eliminates repetitive Branch nodes in designer graphs when a C++ lookup can succeed, fail, or be on cooldown.",
        "snippetTitle": "Expose a multi-branch TrySpendMana node to Blueprints",
        "snippet": "UFUNCTION(BlueprintCallable, Category = \"MyGame|Combat\", meta = (ExpandEnumAsExecs = \"OutResult\"))\nstatic void TrySpendMana(AActor* Caster, float Cost, EManaSpendResult& OutResult);"
      }
    ]
  }
];
