// Wave 9 — Sequencer & Movie Render Graph (10 classes)
export const WAVE9_SEQUENCER_MOVIE_RENDER_GRAPH = [
  {
    "name": "UMovieScene",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieScene.h",
    "kind": "UObject (MovieScene module)",
    "inherits": [
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The data inside a Level Sequence: bindings (tracks for each actor), unbound tracks, playback range, and tick resolution.",
    "overview": "UMovieScene is the timeline data of Sequencer, similar to a Unity TimelineAsset or a Godot Animation resource. It stores the object bindings (each bound actor or component and its tracks), tracks that are not bound to an object (such as camera cuts or fades), the playback range, marked frames, and the tick resolution that converts between display frames and internal ticks. ULevelSequence owns a UMovieScene.",
    "whenToUse": "Use UMovieScene from C++ or editor scripts when you need to inspect or build sequence content: find tracks, look up possessables, or read and change the playback range.",
    "properties": [
      {
        "name": "PlaybackRange",
        "type": "TRange<FFrameNumber>",
        "desc": "Start and end of playback in tick resolution."
      },
      {
        "name": "TickResolution",
        "type": "FFrameRate",
        "desc": "Internal ticks per second used by keyframes."
      },
      {
        "name": "DisplayRate",
        "type": "FFrameRate",
        "desc": "Frames per second shown in the Sequencer UI."
      },
      {
        "name": "CameraCutTrack",
        "type": "TObjectPtr<UMovieSceneTrack>",
        "desc": "The camera cut track, if the sequence has one."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetPlaybackRange",
        "signature": "TRange<FFrameNumber> GetPlaybackRange() const",
        "summary": "Returns the playback start and end in tick resolution.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Values are in ticks, not frames or seconds. Convert with GetTickResolution().AsSeconds(...).",
        "snippetTitle": "Read sequence length in seconds",
        "snippet": "#include \"MovieScene.h\"\n#include \"LevelSequence.h\"\n\nfloat GetSequenceSeconds(ULevelSequence* Sequence)\n{\n    UMovieScene* MovieScene = Sequence->GetMovieScene();\n    const TRange<FFrameNumber> Range = MovieScene->GetPlaybackRange();\n    const FFrameNumber Length = Range.GetUpperBoundValue() - Range.GetLowerBoundValue();\n    return MovieScene->GetTickResolution().AsSeconds(Length);\n}"
      },
      {
        "name": "FindTrack",
        "signature": "template<typename TrackClass> TrackClass* FindTrack() const",
        "summary": "Finds an unbound track of the given type, such as the camera cut track.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "This overload only finds tracks that are not bound to an object. Tracks on a bound actor are found with FindTrack(TrackClass, BindingGuid).",
        "snippetTitle": "Find the camera cut track",
        "snippet": "#include \"Tracks/MovieSceneCameraCutTrack.h\"\n\nUMovieSceneCameraCutTrack* CutTrack = MovieScene->FindTrack<UMovieSceneCameraCutTrack>();"
      },
      {
        "name": "FindPossessable",
        "signature": "FMovieScenePossessable* FindPossessable(const FGuid& Guid)",
        "summary": "Returns the possessable binding with the given GUID, or nullptr.",
        "params": [
          [
            "Guid (const FGuid&)",
            "Binding GUID."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Possessables refer to existing level objects; spawnables are objects created by the sequence itself.",
        "snippetTitle": "Look up a bound actor's binding",
        "snippet": "if (FMovieScenePossessable* Possessable = MovieScene->FindPossessable(BindingGuid))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Bound: %s\"), *Possessable->GetName());\n}"
      },
      {
        "name": "SetPlaybackRange",
        "signature": "void SetPlaybackRange(int32 Start, int32 Duration)",
        "summary": "Sets the playback range from a start tick and a duration in ticks.",
        "params": [
          [
            "Start (int32)",
            "Start tick."
          ],
          [
            "Duration (int32)",
            "Length in ticks."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Mainly for editor tools that build sequences. Changing ranges on a cooked sequence at runtime is not a normal gameplay workflow.",
        "snippetTitle": "Set a 5 second range at 24000 ticks per second",
        "snippet": "const int32 TicksPerSecond = MovieScene->GetTickResolution().Numerator;\nMovieScene->SetPlaybackRange(0, 5 * TicksPerSecond);"
      }
    ],
    "related": [
      "UMovieSceneSequence",
      "UMovieSceneTrack",
      "UMovieSceneSection",
      "ALevelSequenceActor"
    ]
  },
  {
    "name": "UMovieSceneSequence",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieSceneSequence.h",
    "kind": "UMovieSceneSignedObject abstract sequence",
    "inherits": [
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for anything Sequencer can play, such as ULevelSequence. It owns a UMovieScene and resolves bindings to objects.",
    "overview": "UMovieSceneSequence is the asset-level base class for sequences. ULevelSequence, the asset you create in the editor for cutscenes, derives from it. The sequence owns the UMovieScene timeline and knows how to find the objects that its bindings refer to. Binding tags (set in Sequencer with Expose on a binding) let gameplay look up bindings by name.",
    "whenToUse": "Use UMovieSceneSequence when writing code that works with any sequence type, for example finding tagged bindings before playing a cutscene. Use ULevelSequence for level-specific features.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetMovieScene",
        "signature": "virtual UMovieScene* GetMovieScene() const",
        "summary": "Returns the UMovieScene that holds the timeline data.",
        "params": [],
        "blueprint": "Get Movie Scene (Blueprint: via Level Sequence)",
        "gotcha": "Can return nullptr for a sequence that has not been initialized.",
        "snippetTitle": "Get the timeline from a sequence",
        "snippet": "#include \"MovieSceneSequence.h\"\n\nUMovieScene* Timeline = Sequence->GetMovieScene();"
      },
      {
        "name": "FindBindingByTag",
        "signature": "FMovieSceneObjectBindingID FindBindingByTag(FName InBindingName) const",
        "summary": "Returns the first binding that was tagged with the given name in Sequencer.",
        "params": [
          [
            "InBindingName (FName)",
            "Binding tag name."
          ]
        ],
        "blueprint": "Find Binding by Tag",
        "gotcha": "Returns an invalid ID if no binding has that tag. Check the result before using it.",
        "snippetTitle": "Find the hero binding by tag",
        "snippet": "FMovieSceneObjectBindingID HeroBinding = Sequence->FindBindingByTag(TEXT(\"Hero\"));\nif (HeroBinding.IsValid())\n{\n    // Rebind or query the hero binding.\n}"
      },
      {
        "name": "FindBindingsByTag",
        "signature": "const TArray<FMovieSceneObjectBindingID>& FindBindingsByTag(FName InBindingName) const",
        "summary": "Returns all bindings tagged with the given name.",
        "params": [
          [
            "InBindingName (FName)",
            "Binding tag name."
          ]
        ],
        "blueprint": "Find Bindings by Tag",
        "gotcha": "The returned reference points into the sequence's tag cache; copy it if you keep it.",
        "snippetTitle": "Collect all enemy bindings",
        "snippet": "TArray<FMovieSceneObjectBindingID> Enemies = Sequence->FindBindingsByTag(TEXT(\"Enemy\"));\nUE_LOG(LogTemp, Log, TEXT(\"%d enemy bindings\"), Enemies.Num());"
      }
    ],
    "related": [
      "UMovieScene",
      "UMovieSceneSequencePlayer",
      "ALevelSequenceActor",
      "ULevelSequence"
    ]
  },
  {
    "name": "UMovieSceneSequencePlayer",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieSceneSequencePlayer.h",
    "kind": "UObject player",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Plays a MovieScene sequence: play, pause, stop, scrub, loop, change play rate, and fire playback events.",
    "overview": "UMovieSceneSequencePlayer is the runtime playback engine for sequences, like Unity's PlayableDirector or Godot's AnimationPlayer when it plays a timeline. It evaluates the sequence over time and applies animated values to bound objects. ULevelSequencePlayer is the Level Sequence subclass you usually get from ALevelSequenceActor.",
    "whenToUse": "Use the player (usually through ALevelSequenceActor::GetSequencePlayer) to control cutscenes from gameplay: start, pause, jump to a time, change play rate, or react to OnFinished.",
    "properties": [
      {
        "name": "OnFinished",
        "type": "FMovieSceneSequencePlayerEvent",
        "desc": "Delegate broadcast when playback finishes."
      },
      {
        "name": "Status",
        "type": "TEnumAsByte<EMovieScenePlayerStatus::Type>",
        "desc": "Playing, paused, stopped, scrubbing, or jumping."
      },
      {
        "name": "PlaybackSettings",
        "type": "FMovieSceneSequencePlaybackSettings",
        "desc": "Loop count, play rate, auto play, and finish behavior."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Play",
        "signature": "void Play()",
        "summary": "Starts or resumes playback.",
        "params": [],
        "blueprint": "Play",
        "gotcha": "If the sequence already finished, Play starts again from the beginning.",
        "snippetTitle": "Play a cutscene",
        "snippet": "#include \"LevelSequenceActor.h\"\n#include \"LevelSequencePlayer.h\"\n\nvoid AMyDirector::StartCutscene(ALevelSequenceActor* SequenceActor)\n{\n    if (ULevelSequencePlayer* Player = SequenceActor->GetSequencePlayer())\n    {\n        Player->Play();\n    }\n}"
      },
      {
        "name": "Pause",
        "signature": "void Pause()",
        "summary": "Pauses playback at the current time.",
        "params": [],
        "blueprint": "Pause",
        "gotcha": "A paused sequence keeps its evaluated state; call Play to continue.",
        "snippetTitle": "Pause for a dialogue choice",
        "snippet": "SequenceActor->GetSequencePlayer()->Pause();"
      },
      {
        "name": "SetPlaybackPosition",
        "signature": "void SetPlaybackPosition(FMovieSceneSequencePlaybackParams PlaybackParams)",
        "summary": "Jumps to a frame, time, or marked frame.",
        "params": [
          [
            "PlaybackParams (FMovieSceneSequencePlaybackParams)",
            "Target position, position type, and update method."
          ]
        ],
        "blueprint": "Set Playback Position",
        "gotcha": "Jumping evaluates the sequence at the new time; choose the update method to control whether events between the old and new time fire.",
        "snippetTitle": "Skip to 5 seconds",
        "snippet": "FMovieSceneSequencePlaybackParams Params;\nParams.Time = 5.f;\nParams.PositionType = EMovieScenePositionType::Time;\nParams.UpdateMethod = EUpdatePositionMethod::Jump;\nSequenceActor->GetSequencePlayer()->SetPlaybackPosition(Params);"
      },
      {
        "name": "GetCurrentTime",
        "signature": "FQualifiedFrameTime GetCurrentTime() const",
        "summary": "Returns the current playback position as a frame time with its frame rate.",
        "params": [],
        "blueprint": "Get Current Time",
        "gotcha": "Call AsSeconds() on the result to get seconds.",
        "snippetTitle": "Show cutscene progress",
        "snippet": "const float Seconds = SequenceActor->GetSequencePlayer()->GetCurrentTime().AsSeconds();"
      }
    ],
    "related": [
      "UMovieSceneSequence",
      "UMovieScene",
      "ALevelSequenceActor"
    ]
  },
  {
    "name": "UMovieSceneTrack",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieSceneTrack.h",
    "kind": "UMovieSceneSignedObject abstract track",
    "inherits": [
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for Sequencer tracks, the rows that animate one kind of property or action, such as transform, visibility, or audio.",
    "overview": "A track is a row in Sequencer. It owns one or more sections, which hold the actual keyframes or data over a time range. UMovieSceneTrack is the abstract base for all tracks, including transform tracks, float tracks, event tracks, and camera cut tracks. It is comparable to a track in Unity Timeline or an animation track in Godot.",
    "whenToUse": "Use UMovieSceneTrack when inspecting sequence content or building sequences in editor tools. For specific behavior, work with the concrete track class from the MovieSceneTracks module.",
    "properties": [
      {
        "name": "EvalOptions",
        "type": "FMovieSceneTrackEvalOptions",
        "desc": "Evaluation options for the track."
      },
      {
        "name": "DisplayName (editor only)",
        "type": "FText",
        "desc": "Name shown for the track in Sequencer."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetAllSections",
        "signature": "virtual const TArray<UMovieSceneSection*>& GetAllSections() const",
        "summary": "Returns all sections on this track.",
        "params": [],
        "blueprint": "Get Sections (Level Sequence track)",
        "gotcha": "A track can have several sections, for example consecutive audio clips.",
        "snippetTitle": "List sections on a track",
        "snippet": "#include \"MovieSceneTrack.h\"\n\nvoid LogSections(const UMovieSceneTrack* Track)\n{\n    for (UMovieSceneSection* Section : Track->GetAllSections())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Section %s\"), *Section->GetName());\n    }\n}"
      },
      {
        "name": "CreateNewSection",
        "signature": "virtual UMovieSceneSection* CreateNewSection()",
        "summary": "Creates a new section of the type this track supports.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The new section is not added automatically; add it with AddSection and set its range.",
        "snippetTitle": "Create a section for a track",
        "snippet": "UMovieSceneSection* NewSection = Track->CreateNewSection();\nNewSection->SetRange(TRange<FFrameNumber>(0, 24000));\nTrack->AddSection(*NewSection);"
      },
      {
        "name": "AddSection",
        "signature": "void AddSection(UMovieSceneSection& Section)",
        "summary": "Adds a section to the track.",
        "params": [
          [
            "Section (UMovieSceneSection&)",
            "Section to add."
          ]
        ],
        "blueprint": "Add Section (editor scripting)",
        "gotcha": "Create the section with the track as its outer so it is saved with the sequence.",
        "snippetTitle": "Add an existing section",
        "snippet": "Track->AddSection(*ExistingSection);"
      },
      {
        "name": "IsEmpty",
        "signature": "virtual bool IsEmpty() const",
        "summary": "Returns true if the track has no sections or animation data.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Useful in tools that clean up unused tracks.",
        "snippetTitle": "Skip empty tracks",
        "snippet": "if (!Track->IsEmpty())\n{\n    // Inspect sections.\n}"
      }
    ],
    "related": [
      "UMovieSceneSection",
      "UMovieScene",
      "UMovieSceneCameraCutTrack"
    ]
  },
  {
    "name": "UMovieSceneSection",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieSceneSection.h",
    "kind": "UMovieSceneSignedObject abstract section",
    "inherits": [
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for Sequencer sections: a time range on a track that holds keyframes, clips, or other animated data.",
    "overview": "A section is a block on a track, like a clip on a Unity Timeline track. It has a start and end time, a row index, blend type, easing in and out, and pre-roll and post-roll. Concrete sections, such as a transform section or an audio section, add channels that store keys.",
    "whenToUse": "Use UMovieSceneSection when reading or editing the timing of sequence content from C++ tools, for example moving or trimming sections.",
    "properties": [
      {
        "name": "SectionRange",
        "type": "TRange<FFrameNumber>",
        "desc": "Start and end of the section in tick resolution."
      },
      {
        "name": "RowIndex",
        "type": "int32",
        "desc": "Row within the track, for overlapping sections."
      },
      {
        "name": "bIsActive",
        "type": "bool",
        "desc": "Whether the section is evaluated."
      },
      {
        "name": "Easing",
        "type": "FMovieSceneEasingSettings",
        "desc": "Ease-in and ease-out durations."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetRange",
        "signature": "TRange<FFrameNumber> GetRange() const",
        "summary": "Returns the section's time range.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Sections can have infinite bounds; check HasStartFrame and HasEndFrame.",
        "snippetTitle": "Read a section's range",
        "snippet": "#include \"MovieSceneSection.h\"\n\nTRange<FFrameNumber> Range = Section->GetRange();"
      },
      {
        "name": "SetRange",
        "signature": "virtual void SetRange(const TRange<FFrameNumber>& NewRange)",
        "summary": "Sets the section's start and end.",
        "params": [
          [
            "NewRange (const TRange<FFrameNumber>&)",
            "New range in tick resolution."
          ]
        ],
        "blueprint": "Set Range (editor scripting)",
        "gotcha": "Ranges are in ticks. Convert from display frames using the movie scene's tick resolution and display rate.",
        "snippetTitle": "Make a section last 2 seconds",
        "snippet": "Section->SetRange(TRange<FFrameNumber>(FFrameNumber(0), FFrameNumber(48000)));"
      },
      {
        "name": "SetIsActive",
        "signature": "void SetIsActive(bool bInIsActive)",
        "summary": "Enables or disables evaluation of this section.",
        "params": [
          [
            "bInIsActive (bool)",
            "Whether the section is active."
          ]
        ],
        "blueprint": "Set Is Active",
        "gotcha": "Inactive sections stay in the sequence but are skipped during playback.",
        "snippetTitle": "Mute one section",
        "snippet": "Section->SetIsActive(false);"
      },
      {
        "name": "IsActive",
        "signature": "bool IsActive() const",
        "summary": "Returns whether the section is evaluated.",
        "params": [],
        "blueprint": "Is Active",
        "gotcha": "Muting a whole track can also disable its sections.",
        "snippetTitle": "Check section state",
        "snippet": "if (Section->IsActive())\n{\n    // Evaluate or export this section.\n}"
      }
    ],
    "related": [
      "UMovieSceneTrack",
      "UMovieScene",
      "UMovieSceneSubSection"
    ]
  },
  {
    "name": "UMovieSceneBindingOverrides",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieScene",
    "buildCs": "MovieScene",
    "include": "MovieSceneBindingOverrides.h",
    "kind": "UObject binding override list",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Maps sequence binding IDs to different objects, so one cutscene can drive different actors at runtime.",
    "overview": "UMovieSceneBindingOverrides lets a sequence player replace the objects a sequence was authored with. For example, a cutscene authored with a placeholder hero can be rebound to the player's actual character. It is similar to PlayableDirector.SetGenericBinding in Unity Timeline.",
    "whenToUse": "Use binding overrides on ALevelSequenceActor when a cutscene must target actors chosen at runtime, such as the current player pawn or a spawned boss.",
    "properties": [
      {
        "name": "BindingData",
        "type": "TArray<FMovieSceneBindingOverrideData>",
        "desc": "The override entries: binding, object, and whether the original binding is still allowed."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetBinding",
        "signature": "void SetBinding(FMovieSceneObjectBindingID Binding, const TArray<UObject*>& Objects, bool bAllowBindingsFromAsset = false)",
        "summary": "Overrides a binding with the given objects.",
        "params": [
          [
            "Binding (FMovieSceneObjectBindingID)",
            "Binding to override."
          ],
          [
            "Objects (const TArray<UObject*>&)",
            "Objects to bind instead."
          ],
          [
            "bAllowBindingsFromAsset (bool)",
            "Also keep the objects bound in the sequence asset."
          ]
        ],
        "blueprint": "C++ only (Blueprint: Set Binding by Tag on the Level Sequence actor)",
        "gotcha": "In Blueprint, ALevelSequenceActor::SetBindingByTag is usually easier than working with this object directly.",
        "snippetTitle": "Rebind the hero to the player pawn",
        "snippet": "#include \"MovieSceneBindingOverrides.h\"\n#include \"LevelSequenceActor.h\"\n\nvoid RebindHero(ALevelSequenceActor* SequenceActor, UMovieSceneSequence* Sequence, APawn* PlayerPawn)\n{\n    const FMovieSceneObjectBindingID Hero = Sequence->FindBindingByTag(TEXT(\"Hero\"));\n    SequenceActor->BindingOverrides->SetBinding(Hero, { PlayerPawn });\n}"
      },
      {
        "name": "AddBinding",
        "signature": "void AddBinding(FMovieSceneObjectBindingID Binding, UObject* Object, bool bAllowBindingsFromAsset = false)",
        "summary": "Adds one object to a binding's overrides.",
        "params": [
          [
            "Binding (FMovieSceneObjectBindingID)",
            "Binding to change."
          ],
          [
            "Object (UObject*)",
            "Object to add."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use SetBinding to replace all overrides at once.",
        "snippetTitle": "Add a second target to a binding",
        "snippet": "SequenceActor->BindingOverrides->AddBinding(Hero, OtherActor);"
      },
      {
        "name": "ResetBindings",
        "signature": "void ResetBindings()",
        "summary": "Clears all overrides and restores the bindings defined in the sequence.",
        "params": [],
        "blueprint": "C++ only (Blueprint: Reset Bindings)",
        "gotcha": "Call before replaying a cutscene with different actors if you want a clean slate.",
        "snippetTitle": "Reset overrides",
        "snippet": "SequenceActor->BindingOverrides->ResetBindings();"
      }
    ],
    "related": [
      "UMovieSceneSequence",
      "ALevelSequenceActor",
      "UMovieSceneSequencePlayer"
    ]
  },
  {
    "name": "UMovieGraphPipeline",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieRenderPipelineCore",
    "buildCs": "MovieRenderPipelineCore",
    "include": "Graph/MovieGraphPipeline.h",
    "kind": "UMoviePipelineBase (Movie Render Pipeline plugin)",
    "inherits": [
      "UMoviePipelineBase",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The runtime that renders a Movie Render Graph job: evaluates the graph per frame and writes image, video, or audio output.",
    "overview": "UMovieGraphPipeline is the Movie Render Graph version of the Movie Render Queue renderer. Given a job that points at a Level Sequence and a UMovieGraphConfig, it walks the shots, evaluates the graph for each frame (render layers, output settings, anti-aliasing, file outputs), and writes the results to disk. It is the offline, high-quality rendering path used for cinematics, similar to Unity Recorder but graph-driven.",
    "whenToUse": "Use it through the Movie Render Queue UI or an executor for normal rendering. Use it directly from C++ or editor tools when building custom render automation.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Initialize",
        "signature": "void Initialize(UMoviePipelineExecutorJob* InJob, const FMovieGraphInitConfig& InitConfig)",
        "summary": "Starts rendering the given job with the graph pipeline.",
        "params": [
          [
            "InJob (UMoviePipelineExecutorJob*)",
            "Job describing the sequence, map, and graph."
          ],
          [
            "InitConfig (const FMovieGraphInitConfig&)",
            "Initialization options."
          ]
        ],
        "blueprint": "Initialize",
        "gotcha": "The job must reference a valid sequence and map. Rendering happens over many frames; do not expect output immediately.",
        "snippetTitle": "Start a graph render for a job",
        "snippet": "#include \"Graph/MovieGraphPipeline.h\"\n\nvoid StartGraphRender(UMoviePipelineExecutorJob* Job)\n{\n    UMovieGraphPipeline* Pipeline = NewObject<UMovieGraphPipeline>();\n    Pipeline->AddToRoot(); // Keep alive while rendering.\n    FMovieGraphInitConfig InitConfig;\n    Pipeline->Initialize(Job, InitConfig);\n}"
      },
      {
        "name": "GetCurrentJob",
        "signature": "UMoviePipelineExecutorJob* GetCurrentJob()",
        "summary": "Returns the pipeline's copy of the job being rendered.",
        "params": [],
        "blueprint": "Get Current Job",
        "gotcha": "This is a duplicate of the original job, so edits to it do not change the queue asset.",
        "snippetTitle": "Log the current job",
        "snippet": "if (UMoviePipelineExecutorJob* Job = Pipeline->GetCurrentJob())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Rendering %s\"), *Job->JobName);\n}"
      },
      {
        "name": "GetCurrentShotIndex",
        "signature": "int32 GetCurrentShotIndex() const",
        "summary": "Returns the index of the shot currently being rendered.",
        "params": [],
        "blueprint": "Get Current Shot Index",
        "gotcha": "Disabled shots are removed from the active shot list, so indices refer to active shots.",
        "snippetTitle": "Report shot progress",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Shot %d of %d\"), Pipeline->GetCurrentShotIndex() + 1, Pipeline->GetActiveShotList().Num());"
      }
    ],
    "related": [
      "UMovieGraphConfig",
      "UMoviePipelineQueue",
      "UMoviePipelineExecutorBase",
      "UMovieGraphRenderLayerNode"
    ]
  },
  {
    "name": "UMovieGraphConfig",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieRenderPipelineCore",
    "buildCs": "MovieRenderPipelineCore",
    "include": "Graph/MovieGraphConfig.h",
    "kind": "UObject graph asset (Movie Render Pipeline plugin)",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "The Movie Render Graph asset: nodes for outputs, render layers, settings, and branches that describe how a shot is rendered.",
    "overview": "UMovieGraphConfig is the graph you edit in the Movie Render Graph editor. Nodes define global output settings, render layers, file outputs (EXR, PNG, video), and branches per shot. Before rendering, the graph is flattened for a specific context into a UMovieGraphEvaluatedConfig, which resolves variables and branches into the final settings.",
    "whenToUse": "Assign a Movie Render Graph asset to a Movie Render Queue job to use graph-based rendering. Use the C++ API in tools that create or inspect graphs.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateFlattenedGraph",
        "signature": "UMovieGraphEvaluatedConfig* CreateFlattenedGraph(const FMovieGraphTraversalContext& InContext, FString& OutError)",
        "summary": "Evaluates the graph for a context (job, shot, frame) and returns the resolved settings.",
        "params": [
          [
            "InContext (const FMovieGraphTraversalContext&)",
            "Traversal context."
          ],
          [
            "OutError (FString&)",
            "Receives an error message if flattening fails."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check OutError and the return value; an invalid graph returns nullptr.",
        "snippetTitle": "Flatten a graph for inspection",
        "snippet": "#include \"Graph/MovieGraphConfig.h\"\n\nFMovieGraphTraversalContext Context;\nFString Error;\nif (UMovieGraphEvaluatedConfig* Evaluated = GraphConfig->CreateFlattenedGraph(Context, Error))\n{\n    // Read resolved settings from Evaluated.\n}\nelse\n{\n    UE_LOG(LogTemp, Warning, TEXT(\"Graph error: %s\"), *Error);\n}"
      },
      {
        "name": "AddNode",
        "signature": "void AddNode(UMovieGraphNode* InNode)",
        "summary": "Adds an existing node to the graph.",
        "params": [
          [
            "InNode (UMovieGraphNode*)",
            "Node to add."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Connect nodes with edges after adding them so the graph evaluates correctly.",
        "snippetTitle": "Add a node to a graph",
        "snippet": "GraphConfig->AddNode(NewNode);"
      },
      {
        "name": "GetOutputDirectory",
        "signature": "bool GetOutputDirectory(FString& OutOutputDirectory) const",
        "summary": "Finds the output directory configured in the graph's global output settings.",
        "params": [
          [
            "OutOutputDirectory (FString&)",
            "Receives the directory."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns false if no output directory is set.",
        "snippetTitle": "Log where renders will be written",
        "snippet": "FString OutputDir;\nif (GraphConfig->GetOutputDirectory(OutputDir))\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Output: %s\"), *OutputDir);\n}"
      }
    ],
    "related": [
      "UMovieGraphPipeline",
      "UMoviePipelineQueue",
      "UMovieGraphRenderLayerNode"
    ]
  },
  {
    "name": "UMoviePipelineQueue",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieRenderPipelineCore",
    "buildCs": "MovieRenderPipelineCore",
    "include": "MoviePipelineQueue.h",
    "kind": "UObject queue asset (Movie Render Pipeline plugin)",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "A list of Movie Render Queue jobs, each describing a sequence, map, and render configuration.",
    "overview": "UMoviePipelineQueue is the list shown in the Movie Render Queue window. Each job (UMoviePipelineExecutorJob) points to a Level Sequence, a map, and either a legacy preset or a Movie Render Graph. Queues can be saved as assets and rendered later, locally or on a render farm.",
    "whenToUse": "Use it to build or modify render queues from editor utilities, Python, or C++ tools, then hand the queue to an executor.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "AllocateNewJob",
        "signature": "UMoviePipelineExecutorJob* AllocateNewJob(TSubclassOf<UMoviePipelineExecutorJob> InJobType)",
        "summary": "Creates and adds a new job to the queue.",
        "params": [
          [
            "InJobType (TSubclassOf<UMoviePipelineExecutorJob>)",
            "Job class, usually UMoviePipelineExecutorJob."
          ]
        ],
        "blueprint": "Allocate New Job",
        "gotcha": "Set the job's sequence and map after creating it.",
        "snippetTitle": "Add a job for a sequence",
        "snippet": "#include \"MoviePipelineQueue.h\"\n\nUMoviePipelineExecutorJob* Job = Queue->AllocateNewJob(UMoviePipelineExecutorJob::StaticClass());\nJob->JobName = TEXT(\"Intro Cutscene\");\nJob->Sequence = FSoftObjectPath(IntroSequence);"
      },
      {
        "name": "GetJobs",
        "signature": "TArray<UMoviePipelineExecutorJob*> GetJobs()",
        "summary": "Returns all jobs in the queue.",
        "params": [],
        "blueprint": "Get Jobs",
        "gotcha": "Jobs can be disabled individually; check each job before assuming it will render.",
        "snippetTitle": "Count jobs",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"%d jobs queued\"), Queue->GetJobs().Num());"
      },
      {
        "name": "DeleteJob",
        "signature": "void DeleteJob(UMoviePipelineExecutorJob* InJob)",
        "summary": "Removes a job from the queue.",
        "params": [
          [
            "InJob (UMoviePipelineExecutorJob*)",
            "Job to remove."
          ]
        ],
        "blueprint": "Delete Job",
        "gotcha": "Do not delete jobs while an executor is rendering this queue.",
        "snippetTitle": "Remove finished jobs",
        "snippet": "Queue->DeleteJob(OldJob);"
      }
    ],
    "related": [
      "UMoviePipelineExecutorBase",
      "UMovieGraphPipeline",
      "UMovieGraphConfig"
    ]
  },
  {
    "name": "UMoviePipelineExecutorBase",
    "category": "Sequencer & Movie Render Graph",
    "categoryId": "wave9-sequencer-movie-render-graph",
    "accent": "amber",
    "module": "MovieRenderPipelineCore",
    "buildCs": "MovieRenderPipelineCore",
    "include": "MoviePipelineExecutor.h",
    "kind": "UObject abstract executor (Movie Render Pipeline plugin)",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base class for executors that process a Movie Render Queue, such as rendering in the current process or in a separate process.",
    "overview": "An executor takes a UMoviePipelineQueue and renders its jobs one after another. UMoviePipelinePIEExecutor renders in Play In Editor, and other executors launch separate processes. The executor reports progress and broadcasts OnExecutorFinished when the whole queue is done.",
    "whenToUse": "Use an executor to start renders from editor utilities or automation. Subclass it to build custom render workflows.",
    "properties": [
      {
        "name": "OnExecutorFinishedDelegate",
        "type": "FMoviePipelineExecutorFinished",
        "desc": "Broadcast when the executor finishes all jobs."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Execute",
        "signature": "void Execute(UMoviePipelineQueue* InPipelineQueue)",
        "summary": "Starts rendering the given queue.",
        "params": [
          [
            "InPipelineQueue (UMoviePipelineQueue*)",
            "Queue to render."
          ]
        ],
        "blueprint": "Execute",
        "gotcha": "Rendering is asynchronous; wait for OnExecutorFinished before using the output files.",
        "snippetTitle": "Render a queue",
        "snippet": "#include \"MoviePipelineExecutor.h\"\n#include \"MoviePipelinePIEExecutor.h\"\n\nvoid RenderQueue(UMoviePipelineQueue* Queue)\n{\n    UMoviePipelineExecutorBase* Executor = NewObject<UMoviePipelinePIEExecutor>();\n    Executor->AddToRoot();\n    Executor->Execute(Queue);\n}"
      },
      {
        "name": "IsRendering",
        "signature": "bool IsRendering() const",
        "summary": "Returns whether the executor is currently rendering.",
        "params": [],
        "blueprint": "Is Rendering",
        "gotcha": "Poll this or bind the finished event; do not assume Execute finished synchronously.",
        "snippetTitle": "Check render state",
        "snippet": "if (Executor->IsRendering())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Still rendering\"));\n}"
      },
      {
        "name": "CancelAllJobs",
        "signature": "void CancelAllJobs()",
        "summary": "Aborts the current job and skips the remaining jobs.",
        "params": [],
        "blueprint": "Cancel All Jobs",
        "gotcha": "Cancelled renders may leave partial output files.",
        "snippetTitle": "Cancel a render",
        "snippet": "Executor->CancelAllJobs();"
      }
    ],
    "related": [
      "UMoviePipelineQueue",
      "UMovieGraphPipeline"
    ]
  }
];
