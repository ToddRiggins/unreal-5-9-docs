// Wave 6 — Combat, Damage & GAS Execution (9 classes)
export const COMBAT_GAS_TASKS = [
  {
    "name": "UDamageType",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "GameFramework/DamageType.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Lightweight data class that tags incoming engine damage with elemental type, impulse strength, and falloff rules without allocating per-hit objects.",
    "overview": "UDamageType defines metadata about a category of damage—such as fire, explosive, piercing, or fall damage—passed as a TSubclassOf<UDamageType> to UGameplayStatics::ApplyDamage and AActor::TakeDamage. Because Unreal reads the Class Default Object (CDO) rather than instantiating one per hit, UDamageType is zero-allocation at runtime and works seamlessly across C++ and Blueprints.",
    "whenToUse": "Subclass UDamageType when using Unreal's built-in ApplyDamage/TakeDamage pipeline and you need damage categories, physics impulse multipliers, or custom flags like bIgnoresArmor.",
    "properties": [
      {
        "name": "bCausedByWorld",
        "type": "uint32",
        "desc": "True if the damage comes from world hazards like lava or kill volumes rather than an instigator pawn."
      },
      {
        "name": "bScaleMomentumByMass",
        "type": "uint32",
        "desc": "Whether DamageImpulse scales with the hit body's mass when knocking back ragdolls."
      },
      {
        "name": "DamageImpulse",
        "type": "float",
        "desc": "Magnitude of physics impulse applied to a ragdoll or simulating mesh on impact."
      },
      {
        "name": "DestructibleImpulse",
        "type": "float",
        "desc": "Impulse magnitude applied to Chaos Geometry Collections when this damage hits."
      }
    ],
    "lifecycle": [
      {
        "name": "GetDefaultObject()",
        "desc": "Engine damage functions read the CDO directly; UDamageType objects are not spawned per hit."
      }
    ],
    "functions": [
      {
        "name": "GetDefaultObject",
        "signature": "const UDamageType* GetDefaultObject<UDamageType>()",
        "summary": "Retrieves the shared immutable Class Default Object for a damage type class inside TakeDamage or damage handlers.",
        "params": [],
        "blueprint": "Get Class Defaults (DamageTypeClass)",
        "gotcha": "Never mutate properties on the CDO at runtime; treat UDamageType properties as read-only static configuration.",
        "snippetTitle": "Inspect custom damage type flags in TakeDamage",
        "snippet": "float AMyCharacter::TakeDamage(float DamageAmount, const FDamageEvent& DamageEvent, AController* EventInstigator, AActor* DamageCauser)\n{\n    const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : GetDefault<UDamageType>();\n    if (DmgType && DmgType->bCausedByWorld)\n    {\n        return Super::TakeDamage(DamageAmount, DamageEvent, EventInstigator, DamageCauser);\n    }\n    return Super::TakeDamage(DamageAmount * ArmorMultiplier, DamageEvent, EventInstigator, DamageCauser);\n}"
      },
      {
        "name": "IsA",
        "signature": "bool IsA(const UClass* SomeBase) const",
        "summary": "Tests whether an incoming DamageType CDO inherits from a specific elemental or category subclass.",
        "params": [
          [
            "SomeBase",
            "Base UDamageType subclass to test against."
          ]
        ],
        "blueprint": "Class Is Child Of",
        "gotcha": "Null-check the DamageType pointer before calling IsA, as callers can pass nullptr for generic untyped damage.",
        "snippetTitle": "Apply fire resistance when taking fire damage",
        "snippet": "if (const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : nullptr)\n{\n    if (DmgType->IsA(UFireDamageType::StaticClass()))\n    {\n        DamageAmount *= (1.0f - FireResistance);\n    }\n}"
      },
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the UClass reflection descriptor for passing a damage type into UGameplayStatics::ApplyDamage or ApplyRadialDamage.",
        "params": [],
        "blueprint": "Select Class (DamageTypeClass pin)",
        "gotcha": "If you configure damage properties in a Blueprint subclass, expose a TSubclassOf<UDamageType> UPROPERTY instead of hardcoding StaticClass().",
        "snippetTitle": "Apply typed explosive radial damage from a grenade",
        "snippet": "UGameplayStatics::ApplyRadialDamage(\n    this,\n    85.0f,\n    GetActorLocation(),\n    450.0f,\n    UExplosiveDamageType::StaticClass(),\n    IgnoredActors,\n    this,\n    GetInstigatorController(),\n    false\n);"
      },
      {
        "name": "GetClass",
        "signature": "UClass* GetClass() const",
        "summary": "Returns the concrete runtime UClass of a damage type instance for logging, kill feeds, or analytics.",
        "params": [],
        "blueprint": "Get Class",
        "gotcha": "When replicating kill-feed events, send the UClass* (or a GameplayTag) rather than a raw UDamageType* object pointer.",
        "snippetTitle": "Log the exact damage class name in a combat feed",
        "snippet": "if (const UDamageType* DmgType = DamageEvent.DamageTypeClass ? DamageEvent.DamageTypeClass->GetDefaultObject<UDamageType>() : nullptr)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Hit by damage type: %s (Impulse: %.1f)\"), *DmgType->GetClass()->GetName(), DmgType->DamageImpulse);\n}"
      }
    ]
  },
  {
    "name": "UAbilityTask",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "Abilities/Tasks/AbilityTask.h",
    "kind": "UObject class",
    "inherits": [
      "UGameplayTask",
      "UObject"
    ],
    "children": [
      "UAbilityTask_PlayMontageAndWait",
      "UAbilityTask_WaitGameplayEvent",
      "UAbilityTask_WaitDelay",
      "UAbilityTask_WaitInputPress"
    ],
    "oneLiner": "Latent asynchronous task base class that runs inside a Gameplay Ability to wait for montages, timers, network sync points, or gameplay events.",
    "overview": "UAbilityTask extends UGameplayTask with direct awareness of the owning UGameplayAbility and UAbilitySystemComponent. Tasks automatically cancel and clean up their delegates when the owning ability ends, preventing dangling callbacks and memory leaks in complex multi-stage combat skills.",
    "whenToUse": "Subclass UAbilityTask whenever a Gameplay Ability needs custom latent behavior—such as channeling a beam, sweeping for targets over multiple frames, or waiting on a custom subsystem event.",
    "properties": [
      {
        "name": "Ability",
        "type": "TObjectPtr<UGameplayAbility>",
        "desc": "The owning Gameplay Ability that spawned and governs this task's lifetime."
      },
      {
        "name": "AbilitySystemComponent",
        "type": "TWeakObjectPtr<UAbilitySystemComponent>",
        "desc": "Weak reference to the owning actor's AbilitySystemComponent."
      },
      {
        "name": "bTickingTask",
        "type": "uint32",
        "desc": "Set true in the constructor if the task overrides TickTask() for per-frame updates."
      }
    ],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Called when ReadyForActivation() runs; bind delegates or start timers here."
      },
      {
        "name": "TickTask(float DeltaTime)",
        "desc": "Per-frame update if bTickingTask is enabled."
      },
      {
        "name": "OnDestroy(bool bInOwnerFinished)",
        "desc": "Always called on task end or ability cancellation; unbind all delegates here."
      }
    ],
    "functions": [
      {
        "name": "NewAbilityTask",
        "signature": "template<class T> static T* NewAbilityTask(UGameplayAbility* ThisAbility, FName InstanceName = FName())",
        "summary": "Factory helper used inside static Blueprint-callable creation functions to instantiate a task bound to an owning ability.",
        "params": [
          [
            "ThisAbility",
            "The UGameplayAbility that owns this task."
          ],
          [
            "InstanceName",
            "Optional debug name to distinguish multiple tasks of the same class."
          ]
        ],
        "blueprint": "Exposed via custom BlueprintInternalUseOnly factory UFUNCTION",
        "gotcha": "Never create an AbilityTask with NewObject directly; NewAbilityTask wires the Ability and AbilitySystemComponent pointers properly.",
        "snippetTitle": "Create a custom ability task in a static factory function",
        "snippet": "UMyChannelTask* UMyChannelTask::CreateChannelTask(UGameplayAbility* OwningAbility, float Duration)\n{\n    UMyChannelTask* Task = NewAbilityTask<UMyChannelTask>(OwningAbility);\n    Task->ChannelDuration = Duration;\n    return Task;\n}"
      },
      {
        "name": "ReadyForActivation",
        "signature": "void ReadyForActivation()",
        "summary": "Triggers Activate() on the task after the caller finishes binding output delegates in C++.",
        "params": [],
        "blueprint": "Called automatically by latent Blueprint nodes",
        "gotcha": "In C++, forgetting to call ReadyForActivation() after binding delegates leaves the task dormant forever.",
        "snippetTitle": "Bind delegates and activate an ability task in C++",
        "snippet": "UMyChannelTask* Task = UMyChannelTask::CreateChannelTask(this, 2.5f);\nTask->OnCompleted.AddDynamic(this, &UMyBeamAbility::HandleChannelFinished);\nTask->ReadyForActivation();"
      },
      {
        "name": "ShouldBroadcastAbilityTaskDelegates",
        "signature": "bool ShouldBroadcastAbilityTaskDelegates() const",
        "summary": "Returns true only if the owning ability is still active and valid, guarding against firing delegates during teardown.",
        "params": [],
        "blueprint": "N/A (C++ task author guard)",
        "gotcha": "Always wrap every dynamic multicast delegate broadcast in if (ShouldBroadcastAbilityTaskDelegates()) to avoid crashes when an ability ends mid-callback.",
        "snippetTitle": "Safely broadcast a task delegate when channeling finishes",
        "snippet": "if (ShouldBroadcastAbilityTaskDelegates())\n{\n    OnCompleted.Broadcast();\n}\nEndTask();"
      },
      {
        "name": "EndTask",
        "signature": "void EndTask()",
        "summary": "Marks the task finished, invokes OnDestroy(), and detaches it from the ability's active task list.",
        "params": [],
        "blueprint": "End Task",
        "gotcha": "Calling EndTask() ends only the task, not the owning Gameplay Ability; call EndAbility() from your ability callback when the whole skill is done.",
        "snippetTitle": "Cleanly finish a ticking task once its timer expires",
        "snippet": "ElapsedTime += DeltaTime;\nif (ElapsedTime >= ChannelDuration)\n{\n    if (ShouldBroadcastAbilityTaskDelegates()) { OnCompleted.Broadcast(); }\n    EndTask();\n}"
      }
    ]
  },
  {
    "name": "UAbilityTask_PlayMontageAndWait",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "Abilities/Tasks/AbilityTask_PlayMontageAndWait.h",
    "kind": "UAbilityTask class",
    "inherits": [
      "UAbilityTask",
      "UGameplayTask",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Built-in GAS task that plays a replicated AnimMontage on the avatar and fires clean delegates for blend-out, completion, interruption, and cancellation.",
    "overview": "UAbilityTask_PlayMontageAndWait bridges Gameplay Abilities with Unreal's skeletal animation system. It plays the montage through the AbilitySystemComponent so it replicates efficiently to simulated proxies, stops the montage automatically if the ability is cancelled, and exposes four outcome delegates so your ability always ends cleanly.",
    "whenToUse": "Use UAbilityTask_PlayMontageAndWait for melee combos, spell casts, reloads, dodges, and hit-react abilities driven by an AnimMontage.",
    "properties": [
      {
        "name": "OnCompleted",
        "type": "FMontageWaitSimpleDelegate",
        "desc": "Fires when the montage finishes playing to the very end without interruption."
      },
      {
        "name": "OnBlendOut",
        "type": "FMontageWaitSimpleDelegate",
        "desc": "Fires as the montage begins blending out—the usual place to call EndAbility()."
      },
      {
        "name": "OnInterrupted",
        "type": "FMontageWaitSimpleDelegate",
        "desc": "Fires when another montage overrides this one on the same animation slot."
      },
      {
        "name": "OnCancelled",
        "type": "FMontageWaitSimpleDelegate",
        "desc": "Fires when the owning Gameplay Ability is cancelled externally."
      }
    ],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Calls AbilitySystemComponent->PlayMontage() and registers montage end/blend-out delegates."
      },
      {
        "name": "ExternalCancel()",
        "desc": "Stops the active montage if bStopWhenAbilityEnds is true and broadcasts OnCancelled."
      }
    ],
    "functions": [
      {
        "name": "CreatePlayMontageAndWaitProxy",
        "signature": "static UAbilityTask_PlayMontageAndWait* CreatePlayMontageAndWaitProxy(UGameplayAbility* OwningAbility, FName TaskInstanceName, UAnimMontage* MontageToPlay, float Rate = 1.0f, FName StartSection = NAME_None, bool bStopWhenAbilityEnds = true, float AnimRootMotionTranslationScale = 1.0f, float StartTimeSeconds = 0.0f, bool bAllowInterruptAfterBlendOut = false)",
        "summary": "Creates and configures a PlayMontageAndWait task for the given montage, playback rate, and starting section.",
        "params": [
          [
            "OwningAbility",
            "The active Gameplay Ability starting the montage."
          ],
          [
            "TaskInstanceName",
            "Debug name for this task instance."
          ],
          [
            "MontageToPlay",
            "UAnimMontage asset to play on the avatar's AnimInstance."
          ],
          [
            "Rate",
            "Playback speed multiplier (e.g. attack speed stat)."
          ],
          [
            "StartSection",
            "Optional montage section name to jump to immediately."
          ]
        ],
        "blueprint": "Play Montage and Wait",
        "gotcha": "Bind OnBlendOut, OnInterrupted, AND OnCancelled to end your ability—if you only bind OnCompleted, an interrupted montage leaves the ability stuck active forever.",
        "snippetTitle": "Play an attack montage inside a C++ Gameplay Ability",
        "snippet": "auto* MontageTask = UAbilityTask_PlayMontageAndWait::CreatePlayMontageAndWaitProxy(\n    this, NAME_None, AttackMontage, AttackSpeedRate, FName(\"Combo1\"));\nMontageTask->OnBlendOut.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);\nMontageTask->OnInterrupted.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);\nMontageTask->OnCancelled.AddDynamic(this, &UMyAttackAbility::OnMontageEnded);\nMontageTask->ReadyForActivation();"
      },
      {
        "name": "ReadyForActivation",
        "signature": "void ReadyForActivation()",
        "summary": "Starts playing the montage through the AbilitySystemComponent and begins listening for montage completion.",
        "params": [],
        "blueprint": "Automatic on Blueprint node execution",
        "gotcha": "Ensure the owning ability is InstancedPerActor or InstancedPerExecution; non-instanced abilities cannot run AbilityTasks.",
        "snippetTitle": "Start the montage task immediately after binding delegates",
        "snippet": "if (MontageTask)\n{\n    MontageTask->ReadyForActivation();\n}"
      },
      {
        "name": "ExternalCancel",
        "signature": "virtual void ExternalCancel() override",
        "summary": "Invoked when the ability is cancelled (for example by a stun tag), stopping the montage and notifying OnCancelled.",
        "params": [],
        "blueprint": "Triggered by CancelAbility",
        "gotcha": "If bStopWhenAbilityEnds is false, the montage continues visually even after the ability ends—useful for follow-through animations.",
        "snippetTitle": "Keep follow-through animation playing after ability ends",
        "snippet": "auto* Task = UAbilityTask_PlayMontageAndWait::CreatePlayMontageAndWaitProxy(\n    this, NAME_None, CastMontage, 1.0f, NAME_None, /*bStopWhenAbilityEnds=*/false);\nTask->OnBlendOut.AddDynamic(this, &UMySpellAbility::FinishAbility);\nTask->ReadyForActivation();"
      },
      {
        "name": "GetDebugString",
        "signature": "virtual FString GetDebugString() const override",
        "summary": "Returns a formatted string showing the currently playing montage for the Gameplay Debugger and AbilitySystem debug HUD.",
        "params": [],
        "blueprint": "N/A (Debug HUD / ShowDebug AbilitySystem)",
        "gotcha": "Run 'showdebug abilitysystem' in PIE to inspect active tasks and verify montages are not leaking.",
        "snippetTitle": "Log active montage task state during debugging",
        "snippet": "if (ActiveMontageTask)\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Active montage task: %s\"), *ActiveMontageTask->GetDebugString());\n}"
      }
    ]
  },
  {
    "name": "UAbilityTask_WaitGameplayEvent",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "Abilities/Tasks/AbilityTask_WaitGameplayEvent.h",
    "kind": "UAbilityTask class",
    "inherits": [
      "UAbilityTask",
      "UGameplayTask",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Listens for a specific GameplayTag event (such as a melee hit-frame AnimNotify or projectile impact) and delivers its FGameplayEventData payload to the ability.",
    "overview": "UAbilityTask_WaitGameplayEvent pairs naturally with PlayMontageAndWait: an AnimNotify on the attack montage calls UAbilitySystemBlueprintLibrary::SendGameplayEventToActor with a tag like Event.Combat.HitFrame, and this task wakes up inside the ability to run traces, spawn projectiles, or apply GameplayEffects.",
    "whenToUse": "Use UAbilityTask_WaitGameplayEvent whenever an animation notify, weapon collider, or another ability needs to send structured event data into an active Gameplay Ability.",
    "properties": [
      {
        "name": "EventReceived",
        "type": "FWaitGameplayEventDelegate",
        "desc": "Multicast delegate fired with the FGameplayEventData payload whenever a matching tag arrives."
      },
      {
        "name": "Tag",
        "type": "FGameplayTag",
        "desc": "GameplayTag (or parent tag when OnlyMatchExact is false) that triggers EventReceived."
      },
      {
        "name": "OnlyTriggerOnce",
        "type": "bool",
        "desc": "If true, automatically ends the task after the first matching event."
      }
    ],
    "lifecycle": [
      {
        "name": "Activate()",
        "desc": "Registers a GameplayEventMulticastDelegate on the target AbilitySystemComponent."
      },
      {
        "name": "OnDestroy(bool bInOwnerFinished)",
        "desc": "Removes the delegate handle from the AbilitySystemComponent so no stale callbacks fire."
      }
    ],
    "functions": [
      {
        "name": "WaitGameplayEvent",
        "signature": "static UAbilityTask_WaitGameplayEvent* WaitGameplayEvent(UGameplayAbility* OwningAbility, FGameplayTag EventTag, AActor* OptionalExternalTarget = nullptr, bool OnlyTriggerOnce = false, bool OnlyMatchExact = true)",
        "summary": "Creates a task that waits for Gameplay Events matching EventTag on the owning actor or an optional external target.",
        "params": [
          [
            "OwningAbility",
            "The active Gameplay Ability listening for the event."
          ],
          [
            "EventTag",
            "FGameplayTag to listen for (e.g. Event.Montage.SpawnProjectile)."
          ],
          [
            "OptionalExternalTarget",
            "Optional other actor whose ASC to listen on; defaults to the ability's owner."
          ],
          [
            "OnlyTriggerOnce",
            "Set true to end the task after the first received event."
          ],
          [
            "OnlyMatchExact",
            "Set false to match child tags under EventTag as well."
          ]
        ],
        "blueprint": "Wait Gameplay Event",
        "gotcha": "Create and activate WaitGameplayEvent BEFORE calling ReadyForActivation() on PlayMontageAndWait so early-frame AnimNotifies are never missed.",
        "snippetTitle": "Listen for an AnimNotify release frame to fire a fireball",
        "snippet": "auto* WaitEvent = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(\n    this, FGameplayTag::RequestGameplayTag(FName(\"Event.Combat.ReleaseProjectile\")), nullptr, true, true);\nWaitEvent->EventReceived.AddDynamic(this, &UMyFireballAbility::OnReleaseFrame);\nWaitEvent->ReadyForActivation();"
      },
      {
        "name": "GameplayEventCallback",
        "signature": "virtual void GameplayEventCallback(const FGameplayEventData* Payload)",
        "summary": "Internal callback invoked by the AbilitySystemComponent when an exact-matching event arrives, forwarding the payload to EventReceived.",
        "params": [
          [
            "Payload",
            "Event data struct containing Instigator, Target, EventMagnitude, and OptionalObject."
          ]
        ],
        "blueprint": "Fires EventReceived pin",
        "gotcha": "Events sent via SendGameplayEventToActor are local to the machine that called it; call on the server (or replicate via TargetData) for authoritative hits.",
        "snippetTitle": "Extract hit target and magnitude from FGameplayEventData",
        "snippet": "void UMyMeleeAbility::OnHitEventReceived(FGameplayEventData Payload)\n{\n    if (const AActor* HitActor = Payload.Target.Get())\n    {\n        ApplyDamageEffectToTarget(HitActor, Payload.EventMagnitude);\n    }\n}"
      },
      {
        "name": "SetExternalTarget",
        "signature": "void SetExternalTarget(AActor* Actor)",
        "summary": "Redirects the listener to watch Gameplay Events on another actor's AbilitySystemComponent instead of the ability owner.",
        "params": [
          [
            "Actor",
            "External actor implementing IAbilitySystemInterface."
          ]
        ],
        "blueprint": "OptionalExternalTarget pin on Wait Gameplay Event",
        "gotcha": "If the external actor is destroyed while the task is waiting, the weak ASC pointer becomes invalid—handle actor teardown gracefully.",
        "snippetTitle": "Watch for an enemy's parry event during a duel ability",
        "snippet": "auto* WatchParry = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(\n    this, FGameplayTag::RequestGameplayTag(FName(\"Event.Combat.Parried\")), LockedTargetActor, true);\nWatchParry->EventReceived.AddDynamic(this, &UMyMeleeAbility::HandleParried);\nWatchParry->ReadyForActivation();"
      },
      {
        "name": "ReadyForActivation",
        "signature": "void ReadyForActivation()",
        "summary": "Registers the tag callback on the AbilitySystemComponent so incoming events trigger EventReceived.",
        "params": [],
        "blueprint": "Automatic on Blueprint node execution",
        "gotcha": "When OnlyMatchExact is false, listening to a broad parent tag like Event.Combat lets one handler route multiple sub-events via Payload.EventTag.",
        "snippetTitle": "Listen to a parent tag to handle multiple combo notifies",
        "snippet": "auto* WaitCombo = UAbilityTask_WaitGameplayEvent::WaitGameplayEvent(\n    this, FGameplayTag::RequestGameplayTag(FName(\"Event.Combo\")), nullptr, false, false);\nWaitCombo->EventReceived.AddDynamic(this, &UMyComboAbility::HandleComboTag);\nWaitCombo->ReadyForActivation();"
      }
    ]
  },
  {
    "name": "UGameplayCueManager",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayCueManager.h",
    "kind": "UDataAsset class",
    "inherits": [
      "UDataAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Global GAS singleton that discovers GameplayCue assets, caches them, and routes networked cosmetic VFX, SFX, and camera shake cues to the right notify handlers.",
    "overview": "UGameplayCueManager scans configured asset directories for GameplayCueNotify Blueprints and C++ classes, maps them to GameplayCue.* tags, and executes them when GameplayEffects or ExecuteGameplayCue calls fire. It runs purely for presentation on clients and listen servers, keeping bandwidth minimal by replicating only compact cue tags and parameters.",
    "whenToUse": "Access UGameplayCueManager via UAbilitySystemGlobals::Get().GetGameplayCueManager() to preload cues, suppress cues during replays/fast-forward, or trigger local non-replicated cosmetic cues.",
    "properties": [
      {
        "name": "RuntimeGameplayCueObjectLibrary",
        "type": "FGameplayCueObjectLibrary",
        "desc": "Asset library holding loaded GameplayCueNotify classes for runtime lookup."
      },
      {
        "name": "bDisableAsyncLoad",
        "type": "bool",
        "desc": "When true, forces synchronous loading of GameplayCue assets if not yet preloaded."
      }
    ],
    "lifecycle": [
      {
        "name": "OnCreated()",
        "desc": "Initializes the cue library and registers asset scan paths from DefaultGame.ini."
      }
    ],
    "functions": [
      {
        "name": "HandleGameplayCue",
        "signature": "virtual void HandleGameplayCue(AActor* TargetActor, FGameplayTag GameplayCueTag, EGameplayCueEvent::Type EventType, const FGameplayCueParameters& Parameters)",
        "summary": "Dispatches a GameplayCue event (Executed, OnActive, WhileActive, or Removed) to the matching GameplayCueNotify handler for TargetActor.",
        "params": [
          [
            "TargetActor",
            "Actor on which the visual/audio effect should play."
          ],
          [
            "GameplayCueTag",
            "Tag starting with GameplayCue. identifying the effect."
          ],
          [
            "EventType",
            "Lifecycle phase of the cue (Executed for bursts, WhileActive/Removed for loops)."
          ],
          [
            "Parameters",
            "Hit result, location, magnitude, and source context for the cue."
          ]
        ],
        "blueprint": "Execute Gameplay Cue / Add Gameplay Cue on ASC",
        "gotcha": "Every GameplayCue tag MUST start with the prefix GameplayCue. or the manager ignores it silently.",
        "snippetTitle": "Trigger a local-only cosmetic impact cue without network overhead",
        "snippet": "if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())\n{\n    FGameplayCueParameters Params;\n    Params.Location = ImpactPoint;\n    Params.Normal = ImpactNormal;\n    CueManager->HandleGameplayCue(HitActor, FGameplayTag::RequestGameplayTag(FName(\"GameplayCue.Impact.Metal\")), EGameplayCueEvent::Executed, Params);\n}"
      },
      {
        "name": "FlushPendingCues",
        "signature": "virtual void FlushPendingCues()",
        "summary": "Immediately executes any queued GameplayCues that were batched during the current network frame.",
        "params": [],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Normally called automatically at the end of the frame; only call manually in custom net-serialization or cutscenes.",
        "snippetTitle": "Flush queued cosmetic cues before freezing a kill-cam",
        "snippet": "if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())\n{\n    CueManager->FlushPendingCues();\n}"
      },
      {
        "name": "ShouldAsyncLoadRuntimeObjectLibraries",
        "signature": "virtual bool ShouldAsyncLoadRuntimeObjectLibraries() const",
        "summary": "Override in a project subclass to control whether GameplayCue assets stream asynchronously or load upfront.",
        "params": [],
        "blueprint": "Configured via DefaultGame.ini GameplayCueManagerClassName",
        "gotcha": "Set GameplayCueNotifyPaths in DefaultGame.ini to a narrow folder (e.g. /Game/GameplayCues) so editor startup does not scan the entire project.",
        "snippetTitle": "Configure a custom GameplayCueManager to preload cues",
        "snippet": "bool UMyGameplayCueManager::ShouldAsyncLoadRuntimeObjectLibraries() const\n{\n    return false; // Load GameplayCue assets synchronously during loading screen\n}"
      },
      {
        "name": "PrintGameplayCueNotifyMap",
        "signature": "void PrintGameplayCueNotifyMap()",
        "summary": "Dumps all registered GameplayCue tags and their bound notify classes to the output log for troubleshooting missing VFX/SFX.",
        "params": [],
        "blueprint": "Console command: AbilitySystem.PrintGameplayCueNotifyMap",
        "gotcha": "If a Blueprint GameplayCueNotify does not appear in this list, check that its asset lives inside a configured GameplayCueNotifyPaths directory.",
        "snippetTitle": "Dump registered GameplayCues to diagnose a missing effect",
        "snippet": "if (UGameplayCueManager* CueManager = UAbilitySystemGlobals::Get().GetGameplayCueManager())\n{\n    CueManager->PrintGameplayCueNotifyMap();\n}"
      }
    ]
  },
  {
    "name": "UGameplayCueNotify_Static",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayCueNotify_Static.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UGameplayCueNotify_Burst"
    ],
    "oneLiner": "Zero-allocation, CDO-driven GameplayCue handler ideal for one-shot bursts like gunshots, hit sparks, footsteps, and damage flashes.",
    "overview": "UGameplayCueNotify_Static executes directly on its Class Default Object without spawning an actor in the world. This makes it far cheaper than AGameplayCueNotify_Actor for high-frequency combat effects where you just want to spawn a Niagara burst, play a sound, or trigger a camera shake at the hit location.",
    "whenToUse": "Use UGameplayCueNotify_Static for every instant, fire-and-forget cosmetic effect (impacts, explosions, heals, footsteps) that does not need to persist over time.",
    "properties": [
      {
        "name": "GameplayCueTag",
        "type": "FGameplayTag",
        "desc": "GameplayCue.* tag that binds this notify class to the GameplayCueManager."
      },
      {
        "name": "GameplayCueName",
        "type": "FName",
        "desc": "Cached FName version of GameplayCueTag used for fast internal lookup."
      }
    ],
    "lifecycle": [
      {
        "name": "OnExecute(AActor* MyTarget, const FGameplayCueParameters& Parameters)",
        "desc": "Main override for one-shot burst effects."
      },
      {
        "name": "HandleGameplayCue(AActor* MyTarget, EGameplayCueEvent::Type EventType, const FGameplayCueParameters& Parameters)",
        "desc": "Low-level dispatcher that routes to OnExecute, OnActive, WhileActive, and OnRemove."
      }
    ],
    "functions": [
      {
        "name": "OnExecute",
        "signature": "virtual bool OnExecute_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const",
        "summary": "Called when a one-shot GameplayCue executes; spawn Niagara systems, sounds, or decals at Parameters.Location.",
        "params": [
          [
            "MyTarget",
            "Target actor receiving the cue."
          ],
          [
            "Parameters",
            "Cue payload containing Location, Normal, RawMagnitude, and EffectContext."
          ]
        ],
        "blueprint": "Event On Execute (Override)",
        "gotcha": "OnExecute is const because it runs on the CDO—never store per-hit mutable state on member variables of a Static notify.",
        "snippetTitle": "Spawn a Niagara hit burst and impact sound in OnExecute",
        "snippet": "bool UGC_MeleeHit::OnExecute_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const\n{\n    if (!MyTarget) return false;\n    UNiagaraFunctionLibrary::SpawnSystemAtLocation(\n        MyTarget->GetWorld(), HitVFX, FVector(Parameters.Location), Parameters.Normal.Rotation());\n    UGameplayStatics::PlaySoundAtLocation(MyTarget, HitSound, FVector(Parameters.Location));\n    return true;\n}"
      },
      {
        "name": "OnActive",
        "signature": "virtual bool OnActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const",
        "summary": "Called once when a duration-based GameplayCue first activates on the target.",
        "params": [
          [
            "MyTarget",
            "Target actor receiving the cue."
          ],
          [
            "Parameters",
            "Cue payload for the activation event."
          ]
        ],
        "blueprint": "Event On Active (Override)",
        "gotcha": "If you need to keep a looping audio/Niagara component alive and destroy it on OnRemove, use AGameplayCueNotify_Actor instead.",
        "snippetTitle": "Play an activation chime when a buff starts",
        "snippet": "bool UGC_ShieldBuff::OnActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const\n{\n    if (MyTarget && BuffStartSound)\n    {\n        UGameplayStatics::PlaySoundAttached(BuffStartSound, MyTarget->GetRootComponent());\n    }\n    return true;\n}"
      },
      {
        "name": "OnRemove",
        "signature": "virtual bool OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const",
        "summary": "Called when a duration-based GameplayCue is removed from the target.",
        "params": [
          [
            "MyTarget",
            "Target actor losing the cue."
          ],
          [
            "Parameters",
            "Cue payload for the removal event."
          ]
        ],
        "blueprint": "Event On Remove (Override)",
        "gotcha": "OnRemove still runs on the CDO, so you cannot reference variables created in OnActive.",
        "snippetTitle": "Play a shield-shatter sound when a buff expires",
        "snippet": "bool UGC_ShieldBuff::OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters) const\n{\n    if (MyTarget && BuffEndSound)\n    {\n        UGameplayStatics::PlaySoundAtLocation(MyTarget, BuffEndSound, MyTarget->GetActorLocation());\n    }\n    return true;\n}"
      },
      {
        "name": "HandlesEvent",
        "signature": "virtual bool HandlesEvent(EGameplayCueEvent::Type EventType) const",
        "summary": "Returns whether this notify responds to a given EGameplayCueEvent type.",
        "params": [
          [
            "EventType",
            "Cue lifecycle event to test."
          ]
        ],
        "blueprint": "N/A (C++ optimization hook)",
        "gotcha": "Override HandlesEvent to return true only for Executed if you want to skip unnecessary calls for WhileActive or Removed.",
        "snippetTitle": "Restrict a static cue notify to Executed burst events only",
        "snippet": "bool UGC_MeleeHit::HandlesEvent(EGameplayCueEvent::Type EventType) const\n{\n    return EventType == EGameplayCueEvent::Executed;\n}"
      }
    ]
  },
  {
    "name": "AGameplayCueNotify_Actor",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayCueNotify_Actor.h",
    "kind": "AActor class",
    "inherits": [
      "AActor",
      "UObject"
    ],
    "children": [
      "AGameplayCueNotify_Looping"
    ],
    "oneLiner": "Instanced, stateful GameplayCue actor for persistent looping effects like burning flames, poison clouds, shields, and timelines.",
    "overview": "Unlike UGameplayCueNotify_Static, AGameplayCueNotify_Actor spawns an actual actor instance per target so it can attach Niagara components, drive timelines, track dynamic material parameters, and cleanly fade out and recycle itself when the status effect ends.",
    "whenToUse": "Use AGameplayCueNotify_Actor for duration or infinite GameplayEffects that need persistent looping VFX/SFX, dynamic material updates, or fade-out cleanup.",
    "properties": [
      {
        "name": "GameplayCueTag",
        "type": "FGameplayTag",
        "desc": "GameplayCue.* tag that triggers spawning or recycling this cue actor."
      },
      {
        "name": "bAutoDestroyOnRemove",
        "type": "bool",
        "desc": "When true, automatically destroys or recycles the actor after OnRemove finishes."
      },
      {
        "name": "AutoDestroyDelay",
        "type": "float",
        "desc": "Seconds to wait after OnRemove before destroying/recycling so particle trails can fade out."
      },
      {
        "name": "bUniqueInstancePerInstigator",
        "type": "bool",
        "desc": "Creates separate cue actor instances per instigator on the same target."
      }
    ],
    "lifecycle": [
      {
        "name": "WhileActive(AActor* MyTarget, const FGameplayCueParameters& Parameters)",
        "desc": "Runs when the cue becomes active (including for late-joining network clients)."
      },
      {
        "name": "OnRemove(AActor* MyTarget, const FGameplayCueParameters& Parameters)",
        "desc": "Runs when the cue ends; deactivate looping Niagara/audio here."
      },
      {
        "name": "Recycle()",
        "desc": "Resets actor state when pooled by the GameplayCueManager."
      }
    ],
    "functions": [
      {
        "name": "WhileActive",
        "signature": "virtual bool WhileActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)",
        "summary": "Starts persistent visuals and audio on the target, firing both on initial application and when a late-joining client receives the replicated tag.",
        "params": [
          [
            "MyTarget",
            "Actor wearing the looping status effect."
          ],
          [
            "Parameters",
            "Cue parameters from the GameplayEffect."
          ]
        ],
        "blueprint": "Event While Active (Override)",
        "gotcha": "Put looping VFX attachment in WhileActive (not OnActive), because late-joining clients or players entering net relevancy receive WhileActive without OnActive.",
        "snippetTitle": "Attach a looping fire Niagara component while burning",
        "snippet": "bool AGC_Burning::WhileActive_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)\n{\n    if (MyTarget && BurnNiagaraComp)\n    {\n        AttachToActor(MyTarget, FAttachmentTransformRules::SnapToTargetNotIncludingScale);\n        BurnNiagaraComp->Activate(true);\n    }\n    return true;\n}"
      },
      {
        "name": "OnRemove",
        "signature": "virtual bool OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)",
        "summary": "Stops looping particles and audio when the status effect expires, allowing AutoDestroyDelay to let particles fade out cleanly.",
        "params": [
          [
            "MyTarget",
            "Actor whose status effect just ended."
          ],
          [
            "Parameters",
            "Cue removal parameters."
          ]
        ],
        "blueprint": "Event On Remove (Override)",
        "gotcha": "If you leave bAutoDestroyOnRemove false, you must call GameplayCueFinishedCallback() manually or the cue actor leaks in the world.",
        "snippetTitle": "Deactivate looping fire particles cleanly on removal",
        "snippet": "bool AGC_Burning::OnRemove_Implementation(AActor* MyTarget, const FGameplayCueParameters& Parameters)\n{\n    if (BurnNiagaraComp)\n    {\n        BurnNiagaraComp->Deactivate();\n    }\n    return true;\n}"
      },
      {
        "name": "GameplayCueFinishedCallback",
        "signature": "virtual void GameplayCueFinishedCallback()",
        "summary": "Signals the GameplayCueManager that custom fade-out work is finished and this actor can now be destroyed or returned to the pool.",
        "params": [],
        "blueprint": "Gameplay Cue Finished Callback",
        "gotcha": "Call this at the end of a fade-out timeline when bAutoDestroyOnRemove is disabled.",
        "snippetTitle": "Return a cue actor to the pool after a dissolve timeline",
        "snippet": "void AGC_DissolveEffect::OnFadeTimelineFinished()\n{\n    GameplayCueFinishedCallback();\n}"
      },
      {
        "name": "Recycle",
        "signature": "virtual bool Recycle()",
        "summary": "Resets actor state before returning to the GameplayCueManager's object pool for reuse on future targets.",
        "params": [],
        "blueprint": "N/A (C++ pooling override)",
        "gotcha": "Always reset custom member variables and detach from any parent actor in Recycle() to prevent visual artifacts on the next target.",
        "snippetTitle": "Reset pooled state when a GameplayCue actor is recycled",
        "snippet": "bool AGC_Burning::Recycle()\n{\n    DetachFromActor(FDetachmentTransformRules::KeepWorldTransform);\n    if (BurnNiagaraComp) { BurnNiagaraComp->DeactivateImmediate(); }\n    return Super::Recycle();\n}"
      }
    ]
  },
  {
    "name": "FGameplayAbilitySpec",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayAbilitySpec.h",
    "kind": "UStruct",
    "inherits": [
      "FFastArraySerializerItem"
    ],
    "children": [],
    "oneLiner": "Replicated runtime record representing one granted Gameplay Ability on an AbilitySystemComponent, including its level, input binding, and dynamic tags.",
    "overview": "When you grant a UGameplayAbility class to a character via GiveAbility, GAS creates an FGameplayAbilitySpec inside the component's ActivatableAbilities array. It tracks the ability's level, optional SourceObject (such as the equipped weapon that granted it), dynamic ability tags (like InputTag.Attack), and active execution count.",
    "whenToUse": "Use FGameplayAbilitySpec when granting abilities on the server, leveling skills up, binding Enhanced Input tags to abilities, or inspecting currently active abilities.",
    "properties": [
      {
        "name": "Handle",
        "type": "FGameplayAbilitySpecHandle",
        "desc": "Unique handle identifying this granted ability on the AbilitySystemComponent."
      },
      {
        "name": "Ability",
        "type": "TObjectPtr<UGameplayAbility>",
        "desc": "Class Default Object of the granted Gameplay Ability."
      },
      {
        "name": "Level",
        "type": "int32",
        "desc": "Current skill level used to scale damage curves and cooldowns."
      },
      {
        "name": "SourceObject",
        "type": "TWeakObjectPtr<UObject>",
        "desc": "Optional item, weapon, or equipment object that granted this ability."
      }
    ],
    "lifecycle": [
      {
        "name": "GiveAbility(Spec)",
        "desc": "Server copies the spec into ActivatableAbilities and replicates it via FastArraySerializer."
      }
    ],
    "functions": [
      {
        "name": "FGameplayAbilitySpec",
        "signature": "FGameplayAbilitySpec(TSubclassOf<UGameplayAbility> InAbilityClass, int32 InLevel = 1, int32 InInputID = INDEX_NONE, UObject* InSourceObject = nullptr)",
        "summary": "Constructs a spec ready to pass into UAbilitySystemComponent::GiveAbility() on the server.",
        "params": [
          [
            "InAbilityClass",
            "Subclass of UGameplayAbility to grant."
          ],
          [
            "InLevel",
            "Initial ability level (defaults to 1)."
          ],
          [
            "InInputID",
            "Optional legacy integer input ID; use GetDynamicSpecSourceTags() for Enhanced Input."
          ],
          [
            "InSourceObject",
            "Optional weapon or equipment object that owns this ability."
          ]
        ],
        "blueprint": "Give Ability (constructs spec internally)",
        "gotcha": "Only call GiveAbility on the server (HasAuthority()); calling it on a client fails or desyncs.",
        "snippetTitle": "Grant a weapon ability tagged with an Enhanced Input tag",
        "snippet": "FGameplayAbilitySpec Spec(WeaponAbilityClass, WeaponLevel, INDEX_NONE, EquippedWeapon);\nSpec.GetDynamicSpecSourceTags().AddTag(FGameplayTag::RequestGameplayTag(FName(\"InputTag.PrimaryFire\")));\nconst FGameplayAbilitySpecHandle Handle = ASC->GiveAbility(Spec);"
      },
      {
        "name": "IsActive",
        "signature": "bool IsActive() const",
        "summary": "Returns true if at least one instance of this granted ability is currently executing.",
        "params": [],
        "blueprint": "N/A (C++ runtime query)",
        "gotcha": "Checking IsActive() on a spec lets your UI or input router know whether a skill is currently channeling or mid-swing.",
        "snippetTitle": "Check if a character's dodge ability is currently active",
        "snippet": "if (const FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(DodgeHandle))\n{\n    const bool bIsDodging = Spec->IsActive();\n}"
      },
      {
        "name": "GetPrimaryInstance",
        "signature": "UGameplayAbility* GetPrimaryInstance() const",
        "summary": "Returns the live instanced UGameplayAbility object for InstancedPerActor abilities.",
        "params": [],
        "blueprint": "N/A (C++ only)",
        "gotcha": "Returns nullptr for NonInstanced or InstancedPerExecution abilities; use GetAbilityInstances() for per-execution abilities.",
        "snippetTitle": "Read runtime state from an InstancedPerActor ability",
        "snippet": "if (FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(AbilityHandle))\n{\n    if (UMyWeaponAbility* LiveAbility = Cast<UMyWeaponAbility>(Spec->GetPrimaryInstance()))\n    {\n        const int32 ComboStep = LiveAbility->GetCurrentComboIndex();\n    }\n}"
      },
      {
        "name": "GetDynamicSpecSourceTags",
        "signature": "FGameplayTagContainer& GetDynamicSpecSourceTags()",
        "summary": "Returns the mutable tag container attached to this specific grant (commonly used in UE 5.9 to bind InputTags like InputTag.Ability.Q).",
        "params": [],
        "blueprint": "N/A (C++ Lyra-style input routing)",
        "gotcha": "After modifying Level or dynamic tags on an already-granted spec on the server, call ASC->MarkAbilitySpecDirty(*Spec) so clients receive the update.",
        "snippetTitle": "Level up an ability and replicate the spec change",
        "snippet": "if (FGameplayAbilitySpec* Spec = ASC->FindAbilitySpecFromHandle(AbilityHandle))\n{\n    Spec->Level += 1;\n    ASC->MarkAbilitySpecDirty(*Spec);\n}"
      }
    ]
  },
  {
    "name": "FGameplayEffectContextHandle",
    "category": "Combat, Damage & GAS Execution",
    "categoryId": "combat-gas-tasks",
    "accent": "fuchsia",
    "module": "GameplayAbilities",
    "buildCs": "GameplayAbilities",
    "include": "GameplayEffectTypes.h",
    "kind": "UStruct",
    "inherits": [],
    "children": [],
    "oneLiner": "Polymorphic smart wrapper around FGameplayEffectContext that carries who caused an effect, what weapon hit, and the exact FHitResult across the network.",
    "overview": "Every GameplayEffectSpec and GameplayCue carries an FGameplayEffectContextHandle. Under the hood it wraps a shared pointer to FGameplayEffectContext (or your game's custom subclass with fields like bIsCriticalHit or bIsBlockedHit), supporting polymorphic net serialization without slicing.",
    "whenToUse": "Use FGameplayEffectContextHandle whenever you construct GameplayEffectSpecs, attach a line-trace FHitResult, or inspect the instigator and weapon inside a GameplayEffectExecutionCalculation.",
    "properties": [
      {
        "name": "Data",
        "type": "TSharedPtr<FGameplayEffectContext>",
        "desc": "Polymorphic shared pointer to the underlying context data."
      }
    ],
    "lifecycle": [
      {
        "name": "ASC->MakeEffectContext()",
        "desc": "Allocates the project's configured FGameplayEffectContext subclass via UAbilitySystemGlobals."
      }
    ],
    "functions": [
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true if the handle points to a valid allocated FGameplayEffectContext.",
        "params": [],
        "blueprint": "Is Valid (EffectContextHandle)",
        "gotcha": "Always check IsValid() before calling Get() or dereferencing the underlying context pointer.",
        "snippetTitle": "Create and validate an EffectContext before building a damage spec",
        "snippet": "FGameplayEffectContextHandle Context = ASC->MakeEffectContext();\nif (Context.IsValid())\n{\n    Context.AddSourceObject(this);\n}"
      },
      {
        "name": "AddHitResult",
        "signature": "void AddHitResult(const FHitResult& InHitResult, bool bReset = false)",
        "summary": "Stores a physics trace FHitResult inside the context so damage calculations and GameplayCues know the exact impact point, bone, and surface normal.",
        "params": [
          [
            "InHitResult",
            "Hit result from a line trace, sweep, or projectile impact."
          ],
          [
            "bReset",
            "If true, replaces any previously stored hit result."
          ]
        ],
        "blueprint": "Effect Context Add Hit Result",
        "gotcha": "Only one FHitResult is stored per context; pass bReset = true if reusing a context across multiple hits.",
        "snippetTitle": "Attach a weapon trace hit result to a damage GameplayEffect",
        "snippet": "FGameplayEffectContextHandle Context = SourceASC->MakeEffectContext();\nContext.AddSourceObject(WeaponActor);\nContext.AddHitResult(TraceHit, true);\nFGameplayEffectSpecHandle Spec = SourceASC->MakeOutgoingSpec(DamageEffectClass, 1.0f, Context);\nSourceASC->ApplyGameplayEffectSpecToTarget(*Spec.Data.Get(), TargetASC);"
      },
      {
        "name": "GetHitResult",
        "signature": "const FHitResult* GetHitResult() const",
        "summary": "Retrieves the stored FHitResult pointer for checking headshots (BoneName), impact normals, or physical materials.",
        "params": [],
        "blueprint": "Effect Context Get Hit Result",
        "gotcha": "Returns nullptr if no hit result was added; always check the pointer before reading BoneName or ImpactPoint.",
        "snippetTitle": "Apply a headshot multiplier inside a damage calculation",
        "snippet": "if (const FHitResult* Hit = EffectContext.GetHitResult())\n{\n    if (Hit->BoneName == FName(\"head\"))\n    {\n        FinalDamage *= 2.0f;\n    }\n}"
      },
      {
        "name": "GetInstigator",
        "signature": "AActor* GetInstigator() const",
        "summary": "Returns the owning actor responsible for the effect (such as the PlayerState or Character that fired the projectile).",
        "params": [],
        "blueprint": "Effect Context Get Instigator",
        "gotcha": "GetInstigator() returns the GAS owner actor (often APlayerState), while GetEffectCauser() returns the physical actor (such as the projectile or character).",
        "snippetTitle": "Credit a kill to the instigator in PostGameplayEffectExecute",
        "snippet": "const FGameplayEffectContextHandle& Context = Data.EffectSpec.GetContext();\nAActor* KillerActor = Context.GetOriginalInstigator();\nAActor* WeaponOrProjectile = Context.GetEffectCauser();"
      }
    ]
  }
];
