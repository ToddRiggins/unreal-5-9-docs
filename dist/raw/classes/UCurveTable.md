# UCurveTable — Unreal Engine 5.9 Class Reference

> Spreadsheet-importable table of named progression curves (CSV/JSON) — the standard way to drive RPG stat scaling, GAS ability levels, and weapon upgrades.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/CurveTable.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCurveTable/

## Overview

UCurveTable packs dozens of named float curves (like "Fireball.Damage", "Hero.MaxHealth", "Sword.StaminaCost") into a single CSV/JSON-importable asset. GAS FScalableFloat integrates natively with UCurveTable so designers can tune entire level 1–50 balance tables in Excel/Sheets and reimport in one click.

**When to use:** Use UCurveTable for level-based RPG stats, GAS Gameplay Effect scaling, crafting tier multipliers, and wave-difficulty progression tables.

## Key Properties

- `CurveTableMode` (`ECurveTableMode`): SimpleCurves (linear/constant) or RichCurves (full cubic tangents).

## Key Lifecycle Events

- `FindCurve(FName RowName, const FString& ContextString)`: Looks up a named FRealCurve row to evaluate at any level or X value.

## Core Functions

### FindCurve

```cpp
FRealCurve* FindCurve(FName RowName, const FString& ContextString, bool bWarnIfNotFound = true) const
```

Finds a named curve row inside the CurveTable so you can evaluate it at a character or ability level.

- `RowName`: Row key name (e.g., TEXT("Hero.MaxHealth")).
- `ContextString`: Debug label printed if the row is missing.
- `bWarnIfNotFound`: Logs a warning when true and RowName does not exist.

**Blueprint node:** Evaluate Curve Table Row

**Gotcha:** Always check if the returned FRealCurve* is non-null before calling Eval(Level) — a typo in RowName returns nullptr.

```cpp
if (const FRealCurve* HealthCurve = StatCurveTable->FindCurve(TEXT("Hero.MaxHealth"), TEXT("InitStats")))
{
    const float MaxHP = HealthCurve->Eval(static_cast<float>(CharacterLevel));
}
```

### GetRowMap

```cpp
const TMap<FName, FRealCurve*>& GetRowMap() const
```

Returns the full map of RowName -> FRealCurve* for iterating over all curves in the table.

**Blueprint node:** C++ CurveTable Inspection

**Gotcha:** Use FindCurve() for single lookups; use GetRowMap() when exporting or validating every row in an editor script.

```cpp
for (const TPair<FName, FRealCurve*>& Pair : StatCurveTable->GetRowMap())
{
    UE_LOG(LogTemp, Log, TEXT("Stat Curve: %s"), *Pair.Key.ToString());
}
```

### CreateTableFromCSVString

```cpp
TArray<FString> CreateTableFromCSVString(const FString& InString, ERichCurveInterpMode InterpMode = RCIM_Linear)
```

Populates or updates the CurveTable from a CSV text string (returning any import error messages).

- `InString`: CSV string with row names in column 0 and X-axis values in the header row.
- `InterpMode`: Linear, Constant, or Cubic interpolation between columns.

**Blueprint node:** Editor / Live-Tuning Import

**Gotcha:** Great for hot-reloading balance tables from a local CSV or remote tuning config during playtests.

```cpp
TArray<FString> Errors = BalanceCurveTable->CreateTableFromCSVString(CsvPayload, RCIM_Linear);
ensureMsgf(Errors.IsEmpty(), TEXT("CurveTable import had %d errors"), Errors.Num());
```

### GetCurveTableMode

```cpp
ECurveTableMode GetCurveTableMode() const
```

Returns whether this table stores SimpleCurves, RichCurves, or is Empty.

**Blueprint node:** C++ Helper

**Gotcha:** FRealCurve is the common base of both FSimpleCurve and FRichCurve, so FindCurve()->Eval() works seamlessly in either mode.

```cpp
const bool bHasCurves = BalanceCurveTable->GetCurveTableMode() != ECurveTableMode::Empty;
```
