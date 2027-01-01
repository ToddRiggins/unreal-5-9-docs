# UAISenseConfig — Unreal Engine 5.9 Class Reference

> Shared configuration base for one AI sense, controlling its memory duration, initial enabled state, and debug color.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISenseConfig.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig/

## Overview

An AI perception component holds a collection of sense configurations, one per sense. UAISenseConfig defines the settings common to all of them. Sight and hearing add their own settings in UAISenseConfig_Sight and UAISenseConfig_Hearing. MaxAge is useful when a guard should stop considering an old sound after a few seconds.

**When to use:** Use UAISenseConfig to work with any sense configuration. Use a concrete subclass to set up a particular sense such as sight, hearing, or damage.

## Key Properties

- `MaxAge` (`float`): Protected age limit after which stimuli from this sense expire. A value of 0 means they never expire. Use SetMaxAge and GetMaxAge.
- `bStartsEnabled` (`uint32`): Protected flag that determines whether the sense starts enabled. Use SetStartsEnabled before registering the configuration.
- `DebugColor` (`FColor`): Protected color used to display this sense in debugging views. Read it with GetDebugColor().

## Core Functions

### SetMaxAge

```cpp
void SetMaxAge(const float NewMaxAge)
```

Sets how long stimuli from this sense remain valid before expiring. Pass 0 for stimuli that never expire.

- `NewMaxAge`: Stimulus lifetime in seconds, or 0 for no expiry.

**Blueprint node:** C++ only

**Gotcha:** Whether expiry also removes the perceived actor and triggers the Forget event depends on AIPerceptionSystem.bForgetStaleActors in Project Settings.

```cpp
#include "Perception/AISenseConfig.h"

void RememberSoundsBriefly(UAISenseConfig* HearingConfig)
{
    if (HearingConfig)
    {
        HearingConfig->SetMaxAge(5.f);
    }
}
```

### GetMaxAge

```cpp
float GetMaxAge() const
```

Returns the configured stimulus lifetime. If MaxAge is 0, returns FAIStimulus::NeverHappenedAge.

**Blueprint node:** C++ only

**Gotcha:** Do not expect GetMaxAge() to return 0 for unlimited memory; it converts that setting to the never-happened value.

```cpp
#include "Perception/AISenseConfig.h"

void LogMemory(const UAISenseConfig* Config)
{
    if (Config)
    {
        UE_LOG(LogTemp, Log, TEXT("%s memory: %.1f"), *Config->GetSenseName(), Config->GetMaxAge());
    }
}
```

### SetStartsEnabled

```cpp
void SetStartsEnabled(bool bEnabled)
```

Chooses whether the sense is enabled when it is registered with a perception component. GetStartsEnabled reads the setting.

**Blueprint node:** C++ only

**Gotcha:** Calling this after the sense configuration has been registered has no effect.

```cpp
#include "Perception/AIPerceptionComponent.h"
#include "Perception/AISenseConfig_Sight.h"

void AddDisabledNightSight(UAIPerceptionComponent* Perception)
{
    if (!Perception) return;
    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);
    Sight->SetStartsEnabled(false);
    Perception->ConfigureSense(*Sight);
}
```

### GetSenseImplementation

```cpp
virtual TSubclassOf<UAISense> GetSenseImplementation() const
```

Returns the sense class that this configuration uses, such as UAISense_Sight or a custom sight subclass.

**Blueprint node:** C++ only

```cpp
#include "Perception/AISenseConfig.h"

void LogSenseClass(const UAISenseConfig* Config)
{
    if (Config)
    {
        UClass* SenseClass = Config->GetSenseImplementation().Get();
        UE_LOG(LogTemp, Log, TEXT("Sense implementation: %s"), *GetNameSafe(SenseClass));
    }
}
```

### GetSenseID

```cpp
FAISenseID GetSenseID() const
```

Returns the runtime identifier of this sense. FAIStimulus stores the same kind of identifier in Type.

**Blueprint node:** C++ only

```cpp
#include "Perception/AISenseConfig.h"
#include "Perception/AIPerceptionTypes.h"

bool CameFromSense(const UAISenseConfig* Config, const FAIStimulus& Stimulus)
{
    return Config && Stimulus.Type == Config->GetSenseID();
}
```
