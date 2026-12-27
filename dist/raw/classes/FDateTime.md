# FDateTime — Unreal Engine 5.9 Class Reference

> Calendar date-and-time struct (UTC or local) for save-game timestamps, daily login rewards, cooldowns, and ISO-8601 serialization.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Misc/DateTime.h"`
- **Category:** Audio Mixing, Localization & Core Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FDateTime/

## Overview

FDateTime represents an exact point in calendar time down to 100-nanosecond ticks. It pairs seamlessly with FTimespan for calendar arithmetic, formats cleanly into ISO-8601 strings for JSON APIs, and is Blueprint-exposed for displaying save-slot timestamps.

**When to use:** Use FDateTime::UtcNow() for save-file timestamps, server-synced daily quests, and telemetry logs; use FDateTime::Now() only for displaying local wall-clock time to the player.

## Key Lifecycle Events

- `FDateTime::UtcNow() / FDateTime::Now()`: Captures current UTC or local system date and time.

## Core Functions

### UtcNow

```cpp
static FDateTime UtcNow()
```

Returns the current date and time in Coordinated Universal Time (UTC).

**Blueprint node:** Utc Now

**Gotcha:** Always store UtcNow() in save files and leaderboards rather than Now() so players traveling across time zones or Daylight Saving transitions never break elapsed-time math.

```cpp
SaveGameObj->SavedAtUtc = FDateTime::UtcNow();
```

### ToIso8601

```cpp
FString ToIso8601() const
```

Formats the date and time into a standard ISO-8601 string (YYYY-MM-DDTHH:MM:SS.SSSZ) for JSON payloads and logs.

**Blueprint node:** To String (DateTime)

**Gotcha:** Pair ToIso8601() with FDateTime::ParseIso8601() for lossless round-trip serialization across web backends.

```cpp
const FString TimestampStr = FDateTime::UtcNow().ToIso8601();
JsonObj->SetStringField(TEXT("completedAt"), TimestampStr);
```

### ParseIso8601

```cpp
static bool ParseIso8601(const TCHAR* DateTimeString, FDateTime& OutDateTime)
```

Parses an ISO-8601 timestamp string into an FDateTime value, returning true on success.

- `DateTimeString`: ISO-8601 string such as 2026-12-27T18:30:00Z.
- `OutDateTime`: Output FDateTime populated if parsing succeeds.

**Blueprint node:** Parse Iso8601

**Gotcha:** Always check the boolean return value before using OutDateTime to guard against malformed server responses.

```cpp
FDateTime EventEndUtc;
if (FDateTime::ParseIso8601(*ConfigEndString, EventEndUtc))
{
    const FTimespan Remaining = EventEndUtc - FDateTime::UtcNow();
}
```

### ToUnixTimestamp

```cpp
int64 ToUnixTimestamp() const
```

Converts the FDateTime into whole seconds elapsed since the Unix epoch (January 1, 1970 UTC).

**Blueprint node:** To Unix Timestamp

**Gotcha:** Use ToUnixTimestampDecimal() if you need sub-second precision.

```cpp
const int64 ElapsedSec = FDateTime::UtcNow().ToUnixTimestamp() - LastClaimUtc.ToUnixTimestamp();
const bool bCanClaimDaily = (ElapsedSec >= 86400);
```
