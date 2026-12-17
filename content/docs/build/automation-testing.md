---
title: "Automation & Testing"
description: "Test Unreal Engine 5.9 projects at every level: C++ automation tests, BDD specs, Functional Test actors, Session Frontend runs, headless CI commandlets, and Gauntlet."
section: build
order: 3
level: Intermediate
tags: [testing, automation, functional-testing, gauntlet, ci, cpp]
updated: "2026-12-17"
official:
  - title: "Automation Test Framework in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/automation-test-framework-in-unreal-engine?application_version=5.9"
  - title: "Write C++ Tests in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/write-cplusplus-tests-in-unreal-engine?application_version=5.9"
  - title: "Run Automation Tests in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/run-automation-tests-in-unreal-engine?application_version=5.9"
  - title: "Functional Testing in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/functional-testing-in-unreal-engine?application_version=5.9"
---

Unreal Engine ships a layered testing stack. Low-level C++ **automation tests** verify pure logic and engine APIs without opening a map. **Functional tests** place actors in a level and assert on gameplay over time. **Gauntlet** runs complete sessions—a packaged game, optionally with clients and a server—while checking logs and crashes. Choosing the right level keeps your suite fast and trustworthy.

The automation framework is built into C++ and runs outside the `UObject` reflection system, so it is invisible to Blueprints and relies on engine systems. It excels at unit and feature testing of your code and is not ideal for pure unit testing of isolated algorithms. Tests run from the Session Frontend, the command line, and CI, and mostly work for Blueprint-heavy as well as C++ projects.

## A testing pyramid for UE projects

| Layer | Tool | Catches | Speed |
| --- | --- | --- | --- |
| **Unit** | `IMPLEMENT_SIMPLE_AUTOMATION_TEST` | Wrong math, inventory rules, parsing | Instant |
| **Feature / integration** | Automation tests with `EditorContext`/`ClientContext`, CQTest fixtures, latent commands | Subsystems, assets, PIE behavior, async loads | Seconds |
| **Content stress** | `IMPLEMENT_COMPLEX_AUTOMATION_TEST` | Every map loads, every Blueprint compiles, every data asset validates | Minutes |
| **Gameplay / level** | Functional Testing Framework (`AFunctionalTest` in a test map) | Doors open, pickups count, AI reaches a point | Per-test seconds |
| **End-to-end session** | Gauntlet (`RunUAT RunUnreal`) | Packaged game boots, multiplayer works, no crashes on device | Minutes |
| **Visual** | Screenshot Comparison tool | Rendering regressions between builds | Seconds per shot |

The framework's own test categories are **Unit** (API level), **Feature** (PIE, stats, resolution changes), **Smoke** (a promise the test finishes within one second, selected by default in the UI), **Content Stress** (loading all maps, compiling all Blueprints), and **Screenshot Comparison**. Mark only genuinely fast tests as smoke tests.

Built on the framework are **Automation Spec** (BDD-style), **Automation Driver** (simulated input), **Functional Testing**, **Screenshot Comparison**, **FBX Test Builder**, **Editor Testing with Blueprint**, **Editor Testing with Python**, and **CQTest** (fixtures and concise async syntax). Enable test plugins under **Edit > Plugins** with the **Testing** filter. Tests can live in plugins, which keeps test content out of the main module and lets you choose whether packaged builds include them.

## Running tests

### In the editor

1. Enable the testing plugins you need (for example **Functional Testing Editor**) and restart the editor.
2. Open **Window > Test Automation** (also under **Tools > Test Automation** or **Tools > Session Frontend > Automation**).
3. Select the local editor session—or a connected client/server instance—on the left. Tick tests or sections under the **Test** column.
4. Click **Start Tests**. Results appear in the **Test** panel; selecting a row shows events in **Results**, and screenshot comparisons appear in **Screen Comparison**.
5. Filter errors, warnings, developer content, or excluded tests on the toolbar, group results by machine/platform/OS, and export completed runs to CSV.

The Session Frontend can connect to extra Editor and Client instances for network testing. **Unreal Frontend** (`Engine\Binaries\Win64\UnrealFrontend.exe`) offers the same interface standalone.

### From the command line

```bash
UnrealEditor-Cmd.exe "C:\Projects\MyGame\MyGame.uproject" ^
  -ExecCmds="Automation RunTest MyGame.Inventory;Quit" ^
  -unattended -nopause ^
  -ReportExportPath="C:\Builds\TestResults"
```

- `Automation RunTest MyGame.Inventory` runs that test and every test under the dotted section (`RunTests` is accepted too).
- Join specific tests with `+`: `Automation RunTest MyGame.Inventory.Add+MyGame.Inventory.Remove`.
- Run a group with `Group:<Name>`: `Automation RunTest Group:CI_Smoke`.
- `-ReportExportPath="<path>"` writes JSON results and related HTML. Add `-ResumeRunTest` to resume an interrupted run from the first not-run test; in-progress tests are marked failed.
- Other commands: `List`, `RunAll`, `RunFilter <filter name>`, `SetFilter`, `SetMinimumPriority`, `StartRemoteSession`, `Quit`.

Configure test groups and exclusions in `DefaultEngine.ini`; excluded tests show as Skipped with their reason:

```ini
[/Script/AutomationController.AutomationControllerSettings]
+Groups=(Name="CI_Smoke", Filters=((Contains="MyGame.")))
+Groups=(Name="AllInventory", Filters=((Contains="MyGame.Inventory.")))
+ExcludeTest=(Test="MyGame.Network.KnownFlaky", Reason="Tracked in JIRA-123", Warn=False)
```

You can also exclude by RHI: `+ExcludeTest=(Test="...", Reason="...", RHIs=("Vulkan","DirectX 11"), Warn=False)`.

## Writing automation tests in C++

Tests live in `Private/Tests/` in the relevant module, named `<Class>Test.cpp`. Both test macros take the class name, a dotted `PrettyName` that becomes the UI tree path, and `EAutomationTestFlags`:

| Flag family | Values | Meaning |
| --- | --- | --- |
| Context (pick one or more) | `EditorContext`, `ClientContext`, `ServerContext`, `CommandletContext`, `ProgramContext` | Where the test can run. |
| Filter (pick one) | `SmokeFilter`, `EngineFilter`, `ProductFilter`, `PerfFilter`, `StressFilter`, `NegativeFilter` | Which bucket runs it; smoke tests must finish within one second. |
| Priority (optional) | `CriticalPriority`, `HighPriority`, `MediumPriority`, `LowPriority` | CI triage ordering; `SetMinimumPriority` filters on it. |
| Feature (optional) | `NonNullRHI`, `RequiresUser` | Runtime requirements. |
| One-off | `Disabled` | Disables without deleting code; never returned by a filter. |

The macros statically enforce sensible combinations, so a missing context or filter fails to compile.

### Simple tests

A simple test runs one atomic check, returns `true` for pass and `false` for fail, and reports details with `TestEqual`, `TestTrue`, `TestFalse`, and related helpers:

```cpp
// Source/MyGame/Private/Tests/InventoryComponentTest.cpp
#include "Misc/AutomationTest.h"
#include "UObject/Package.h"
#include "Inventory/MyInventoryComponent.h"

IMPLEMENT_SIMPLE_AUTOMATION_TEST(
    FMyInventoryStackTest,
    "MyGame.Inventory.AddStacksDuplicates",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)

bool FMyInventoryStackTest::RunTest(const FString& Parameters)
{
    UMyInventoryComponent* Inventory = NewObject<UMyInventoryComponent>(GetTransientPackage());

    Inventory->AddItem(FName("Sword"), 3);
    TestEqual(TEXT("Stack count after add"), Inventory->GetItemCount(FName("Sword")), 3);
    TestTrue(TEXT("Inventory reports item"), Inventory->HasItem(FName("Sword")));

    Inventory->RemoveItem(FName("Sword"), 1);
    TestEqual(TEXT("Stack count after remove"), Inventory->GetItemCount(FName("Sword")), 2);
    return true;
}
```

`GetTransientPackage()` is the usual outer for throwaway `UObject`s—it keeps them out of saved content.

### Complex (parameterized) tests

Complex tests run one body over many inputs—maps, Blueprints, data assets. Override `GetTests` to fill parallel arrays of UI names and command strings passed to `RunTest` as `Parameters`:

```cpp
IMPLEMENT_COMPLEX_AUTOMATION_TEST(
    FMyDataAssetValidationTest,
    "MyGame.Content.ValidateDataAssets",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)

void FMyDataAssetValidationTest::GetTests(
    TArray<FString>& OutBeautifiedNames,
    TArray<FString>& OutTestCommands) const
{
    // Query the Asset Registry and add each asset's name and object path.
}

bool FMyDataAssetValidationTest::RunTest(const FString& Parameters)
{
    UMyItemData* Data = LoadObject<UMyItemData>(nullptr, *Parameters);
    TestNotNull(TEXT("Data asset loads"), Data);
    if (!Data) { return false; }
    TestFalse(TEXT("DisplayName is set"), Data->DisplayName.IsEmpty());
    TestTrue(TEXT("MaxStack is positive"), Data->MaxStack > 0);
    return true;
}
```

This is the pattern for "load every map" or "compile every Blueprint": one report row per asset, failures isolated.

### BDD specs

`BEGIN_DEFINE_SPEC` / `END_DEFINE_SPEC` with `Describe`, `It`, `BeforeEach`, and `AfterEach` reads like a specification:

```cpp
BEGIN_DEFINE_SPEC(FMyInventorySpec, "MyGame.Inventory.Spec",
    EAutomationTestFlags::EditorContext | EAutomationTestFlags::ProductFilter)
    UMyInventoryComponent* Inventory = nullptr;
END_DEFINE_SPEC(FMyInventorySpec)

void FMyInventorySpec::Define()
{
    BeforeEach([this]()
    {
        Inventory = NewObject<UMyInventoryComponent>(GetTransientPackage());
    });

    Describe(TEXT("Adding items"), [this]()
    {
        It(TEXT("stacks duplicates"), [this]()
        {
            Inventory->AddItem(FName("Sword"), 2);
            TestEqual(TEXT("Count"), Inventory->GetItemCount(FName("Sword")), 2);
        });
    });

    AfterEach([this]() { Inventory = nullptr; });
}
```

### Multi-frame tests with latent commands

When work spans frames—loading a map in game, waiting for a subsystem—define a latent command with `DEFINE_LATENT_AUTOMATION_COMMAND` (or `_ONE_PARAMETER`/`_TWO_PARAMETER`), return `false` from `Update()` while waiting and `true` when done, and queue it with `ADD_LATENT_AUTOMATION_COMMAND(FMyCommand(...))`. A command that asserts should hold an `FAutomationTestBase*` so it can call `TestEqual` after the wait; `RunTest` returns `true` immediately after enqueuing.

## Functional Testing Framework

Functional tests verify gameplay in a real level. Place a **Functional Test Actor** in a test map; it runs through a lifecycle and ends with `FinishTest`.

| Stage | Purpose |
| --- | --- |
| `PrepareTest` | Start multi-frame setup such as streaming a sublevel, building navigation, or connecting. |
| `IsReady` | Called each tick until it returns `true`; return `false` while setup is incomplete. |
| `OnTestStart` / `StartTest` | Run the gameplay checks and call `FinishTest`. |
| `OnTestFinished` | Cleanup, so the shared level stays usable. |

Properties include `TimeLimit` (0 = unlimited), `PreparationTimeLimit`, `TimesUpResult`, `TimesUpMessage`, `Author`, `Description`, `TestTags`, **Observation Point** (teleports the player there at start), and `bIsEnabled`. Helpers include `LogMessage` (logs to `LogFunctionalTest`), `RegisterAutoDestroyActor`, `AddError`, `StartStep`/`FinishStep`, and assertions such as `AssertTrue`, `AssertEqual_Float`, `AssertEqual_Vector`, and `AssertValue_Float`—all Blueprint-callable.

Build tests either in the **Level Blueprint** (wire `OnTestStart` to checks and `FinishTest`; good for simple one-offs) or as a **child class** of `AFunctionalTest` in Blueprint or C++ (recommended for complex setup or reuse across levels). A C++ subclass overrides `PrepareTest` and `StartTest`:

```cpp
// MyDoorTest.h
#pragma once
#include "CoreMinimal.h"
#include "FunctionalTest.h"
#include "MyDoorTest.generated.h"

UCLASS()
class MYGAME_API AMyDoorTest : public AFunctionalTest
{
    GENERATED_BODY()
protected:
    virtual void PrepareTest() override;
    virtual void StartTest() override;
};

// MyDoorTest.cpp
void AMyDoorTest::PrepareTest()
{
    Super::PrepareTest();
    TimeLimit = 10.0f;
}

void AMyDoorTest::StartTest()
{
    Super::StartTest();
    StartStep(TEXT("Open the door"));
    AssertTrue(IsValid(DoorActor), TEXT("Door actor is assigned"));
    DoorActor->Open();
    AssertTrue(DoorActor->IsOpen(), TEXT("Door opens"));
    FinishStep();
    FinishTest(EFunctionalTestResult::Succeeded, TEXT("Door opened"));
}
```

For results too complex to hand-author—a physics trajectory, golden state—enable **Functional Test Editor** and use **Ground Truth Data** (`UGroundTruthData`): run once, verify visually, save as expected, and compare future runs; `ResetGroundTruth` resets it. Functional tests appear in the Session Frontend under their map's path. For Blueprints, `UFunctionalTestingManager::RunAllFunctionalTests` runs the level's functional tests. One limitation: functional tests run in a single project instance, so they cannot coordinate a check across a client and a server—use Gauntlet for multi-instance scenarios.

## Editor and Blueprint checks

Not every check needs a test class. **Editor Testing with Blueprint** (utility Blueprint tests) and **Editor Testing with Python** cover editor workflows; 5.9's expanded Python APIs across audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, and UI make scripted editor checks practical. For everyday PIE checks, keep a manual smoke script: start in the Game Default Map, exercise the critical path, watch the Output Log for errors and warnings, and test saves and level travel.

## Automation in CI and Gauntlet

- **Per-commit:** `-ExecCmds="Automation RunFilter Smoke;Quit"` (or your `CI_Smoke` group) with `-unattended -nopause -ReportExportPath=...`. Use `-nullrhi` only for tests that do not render; `NonNullRHI` and screenshot tests need a GPU.
- **Nightly:** run `ProductFilter` or a full project prefix, archive reports and logs, and use `-ResumeRunTest` on long runs.
- **Packaged smoke:** launch the packaged executable with a test exit condition and fail on crashes, asserts, or fatal errors.

**Gauntlet** handles session-level tests: it launches configured roles (for example several clients and a server), deploys to devices, monitors logs, and detects crashes without requiring game-side automation code. Built-in tests include `UE.BootTest` / `UE.EditorBootTest` (start and exit after initialization), `UE.EditorAutomation` / `UE.TargetAutomation` (run automation tests in editor or packaged client), and `UE.Networking`, `UE.ErrorTest`, and `UE.PLMTest`.

```bash
RunUAT.bat RunUnreal -test=UE.EditorAutomation -runtest=MyGame.Inventory -project="C:\Projects\MyGame\MyGame.uproject" -build=editor
RunUAT.bat RunUnreal -test=UE.TargetAutomation -runtest=MyGame.Inventory -project="C:\Projects\MyGame\MyGame.uproject" -build="C:\Builds\MyGame\Windows"
```

Add `-ResumeOnCriticalFailure` to resume after a mid-run crash (up to three times). Gauntlet does not create builds; supply a cooked/packaged build or an editor build. For custom runtime tests, subclass `UGauntletTestController` in C++ (`OnInit`, `OnTick`, `OnStateChange`, `OnPostMapChange`, `EndTest(ExitCode)`) and attach its name to a role's `Controllers` list.

## Organizing tests, flaky tests, and limits

- **Dotted names** (`MyGame.Inventory.AddStacksDuplicates`) group cleanly and let `RunTest MyGame.Inventory` select a subtree. Keep test content in plugins or test maps so Shipping builds exclude it.
- **Isolate state.** Do not assume the state of the game or editor; tests can run out of order or in parallel across machines. Leave files on disk as found, and assume a previous run left things broken—generate and delete temporary files inside the test.
- **Treat log noise as a signal.** Unexpected warnings and errors can fail a test. Register expected ones with `AddExpectedMessage` / `AddExpectedError`, and use `PushContext` to label phases so failures are readable.
- **Quarantine flaky tests.** Flakiness usually means a race, leaked state, timing assumption, or first-frame shader compilation. Add the test to `ExcludeTest` with a tracked reason while fixing it; excluded tests show as Skipped, keeping the gap visible.
- **Know the limits.** The framework is not a pure unit-test framework; functional tests need maps and actors and cannot span client/server instances; screenshot comparisons need a GPU; Shipping builds compile tests out; Gauntlet needs a prebuilt/cooked build.

Use all three layers: fast automation tests for logic, functional tests for gameplay in maps, and a small Gauntlet suite proving the packaged build boots and plays. Pair this page with [Packaging, Cooking & Shipping](doc:build/packaging); when a test fails only in CI, read [Debugging & Common Errors](doc:build/debugging-troubleshooting), and profile results with [Profiling with Unreal Insights](doc:build/profiling-insights).
