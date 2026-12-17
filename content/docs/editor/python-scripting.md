---
title: "Editor Automation with Python"
description: "Automate Unreal Editor with Python: enable the plugin, run scripts from the console, menus, startup, and commandlets, use the unreal API, and automate assets and levels safely."
section: editor
order: 4
level: Intermediate
tags: [python, scripting, automation, editor, 5.9]
updated: "2026-12-17"
badge: "5.9"
official:
  - title: "Scripting the Unreal Editor Using Python"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python?application_version=5.9"
  - title: "Scripting and Automating the Unreal Editor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-and-automating-the-unreal-editor?application_version=5.9"
  - title: "Unreal Editor Scripting Tutorials"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-editor-scripting-tutorials?application_version=5.9"
  - title: "Write Editor Tests with Python"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/write-editor-tests-with-python-in-unreal-engine?application_version=5.9"
---

Python is Unreal Editor's production-pipeline language. It is the right tool for batch asset operations, procedural level layout, data import/export, generating Content from spreadsheets, and building custom editor tools — the repetitive work that would otherwise be dozens of clicks per asset. Unreal Engine 5.9 expands the editor Python APIs across audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, and animation, adds awaitable long-running operations, and upgrades the embedded interpreter to Python 3.13.17.

Python is **editor-only**. The Python environment exists in the editor and in editor commandlets, not in Play In Editor, Standalone Game, or a packaged executable. For gameplay logic, use Blueprint or C++; use Python to build the content those systems consume. In 5.9, the same editor functions exposed to Python are also callable by AI agents through Unreal MCP.

## Setting up Python in a project

Enable Python per project:

:::steps
1. Open **Edit > Plugins**, select the **Scripting** category, and enable **Python Editor Script Plugin**.
2. Also enable **Editor Scripting Utilities** — it supplies the simplified `EditorAssetLibrary`, `EditorLevelLibrary`, and related APIs used in almost every editor script.
3. Restart Unreal Editor. The plugin embeds its own Python interpreter; you do not install Python separately.
:::

Useful paths and settings:

- Unreal adds your project's `Content/Python`, the engine's `Content/Python`, each enabled plugin's `Content/Python`, and `Documents/UnrealEngine/Python` to `sys.path` automatically.
- Add extra folders via **Project Settings > Plugins > Python > Additional Paths**, or the `UE_PYTHONPATH` environment variable. In 5.9, C++ plugins can also register additional `sys.path` entries through `IPythonScriptPlugin`.
- **Project Settings > Plugins > Python > Startup Scripts** runs listed scripts after the startup level loads. A file named `init_unreal.py` in any configured `Content/Python` folder runs automatically when the editor starts; plugins use it to register Python toolsets.

## Ways to run Python code

| Method | Best for | Notes |
| --- | --- | --- |
| **Output Log Python console** | Interactive exploration | Switch the Output Log input bar (or the backtick console) to Python mode, or use **Cmd** mode with `py`. <kbd>Shift</kbd>+<kbd>Enter</kbd> inserts a newline for multi-line input. `print()` is redirected to the Output Log. |
| **`py` console command** | Running a script or one-liner from Cmd mode | `py "C:\MyScripts\my_script.py"`. Do not pass this via `ExecCmd` at startup — the editor environment may not be ready. |
| **File > Execute Python Script** | Ad-hoc runs from the UI | **Recent Python Scripts** reruns the file from disk, so edits are picked up. |
| **Startup scripts / `init_unreal.py`** | Shared project or plugin initialization | Runs every time the project or editor opens. |
| **Command line** | Batch and CI workflows | `UnrealEditor-Cmd.exe "MyProject.uproject" -ExecutePythonScript="C:\my_script.py"` launches the full editor, runs the script, then exits. `-run=pythonscript -script="C:\my_script.py"` runs a headless commandlet; it does not load a level for you. |
| **Editor Utility Blueprints/Widgets** | Tools for designers | The Python category exposes **Execute Python Script** (literal code plus custom input/output pins) and **Execute Python Command**. These nodes only work in editor-only Blueprint classes. |

A commandlet that needs a level must load it explicitly:

```python
import unreal
unreal.get_editor_subsystem(unreal.LevelEditorSubsystem).load_level(
    "/Game/Maps/L_Test")
```

## The `unreal` module

`import unreal` gives you everything exposed to Blueprint from C++ (and from enabled plugins) inside the editor. Naming follows Blueprint class names without the `U`/`A` prefix, functions and properties become `snake_case`, and enum values become `UPPER_SNAKE_CASE`. Containers convert naturally between Python lists/sets/dicts and Unreal arrays/sets/maps.

Two rules matter for reliable scripts:

- **Use `set_editor_property()` / `get_editor_property()`** when changing configuration values. Setting an attribute directly bypasses the pre- and post-edit code the Details panel runs, which can leave the editor UI or dependent systems out of sync.
- **Use Unreal's math types** (`unreal.Vector`, `unreal.Rotator`, `unreal.Transform`, `unreal.MathLibrary`) instead of reimplementing transforms in Python.

### Core APIs

| API | What it is for |
| --- | --- |
| `unreal.EditorAssetLibrary` | Asset and folder management: `load_asset`, `does_asset_exist`, `list_assets`, `duplicate_asset`, `rename_asset`, `delete_asset`, `save_asset`, `save_directory`, `make_directory`, `does_directory_exist`, `get_metadata_tag` / `set_metadata_tag`. |
| `unreal.AssetTools` via `unreal.AssetToolsHelpers.get_asset_tools()` | Creating assets with a factory (`create_asset`, `duplicate_asset`) and batch importing (`import_asset_tasks`). |
| `unreal.EditorLevelLibrary` | Actor-level helpers: `get_all_level_actors`, `get_all_level_actors_components`, `spawn_actor_from_class`, `load_level`. Still available, but newer code should prefer editor subsystems. |
| `unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)` | Level operations: `new_level`, `load_level`, `save_current_level`, `save_all_dirty_levels`. Other subsystems include `StaticMeshEditorSubsystem`, `EditorActorSubsystem`, and, in 5.9, `get_engine_subsystem` / `get_world_subsystem` / `get_local_player_subsystem`. |
| `unreal.EditorFilterLibrary` | Filter lists of actors or assets by class, name, or tag. |
| `unreal.ScopedEditorTransaction` | Group edits into one Undo/Redo entry. |
| `unreal.ScopedSlowTask` | Show a cancellable progress dialog during long loops. |

Logging goes through `unreal.log()` (and `print()`), `unreal.log_warning()`, and `unreal.log_error()`, so messages land in the Output Log with engine subsystems.

### 5.9 API expansion

The 5.9 release notes describe Python coverage expanding across the editor: audio, MetaSounds, modeling, physics, Niagara, materials, PCG, networking, UI, Sequencer, and animation. Existing subsystems gained Python-callable entry points — for example `ULandscapeEditorSubsystem` for edit layers, material-function call creation, and Sequencer/Anim Mixer toolset enhancements. Long-running operations expose awaitable results so scripts do not need to block while they wait, and AI agents connected through Unreal MCP can call the same functions. Treat these as experimental: check the Python API Reference shipped with your build and test scripts before relying on new methods in shared tooling.

One 5.9 compatibility note: Blueprint classes and User Defined Structs now get dedicated Python wrapper types (a `BP_MyActor` Blueprint appears as `BP_MyActor_C`, a subclass of `unreal.Actor`). If an older script checks `type(obj)` against a native class, update it; `isinstance()` checks and `get_editor_property()` still work. The old behavior can be restored with `Engine.Python.WrapBlueprintClassesOnDemand=false` and `Engine.Python.WrapUserDefinedStructsOnDemand=false`.

## Practical example: generate a level and assets

The script below creates folders and a Material under `/Game/Generated`, creates and loads a new level, spawns three labelled point lights inside one undo transaction, and saves everything. Run it in the editor or with `-ExecutePythonScript=`.

```python
"""Generate a small showcase level and material under /Game/Generated."""
import unreal

ROOT = "/Game/Generated"
MAP_PATH = f"{ROOT}/Maps/L_Generated"
MATERIAL_NAME = "M_GeneratedAccent"


def log(message):
    unreal.log(f"[Generate] {message}")


level_editor = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)
if level_editor is None:
    raise RuntimeError("LevelEditorSubsystem unavailable; run inside the editor.")

if not unreal.EditorAssetLibrary.does_directory_exist(ROOT):
    unreal.EditorAssetLibrary.make_directory(ROOT)

with unreal.ScopedSlowTask(4, "Generating showcase content") as task:
    task.make_dialog(True)

    # 1. Create (or reuse) a Material asset with AssetTools.
    task.enter_progress_frame(1, "Creating material")
    asset_tools = unreal.AssetToolsHelpers.get_asset_tools()
    material_path = f"{ROOT}/{MATERIAL_NAME}"
    if unreal.EditorAssetLibrary.does_asset_exist(material_path):
        material = unreal.EditorAssetLibrary.load_asset(material_path)
    else:
        material = asset_tools.create_asset(
            MATERIAL_NAME, ROOT, unreal.Material, unreal.MaterialFactoryNew())
    unreal.EditorAssetLibrary.set_metadata_tag(
        material, "GeneratedBy", "generate_showcase.py")

    # 2. Save current level edits before replacing the level.
    task.enter_progress_frame(1, "Preparing level")
    level_editor.save_current_level()

    # 3. Create and load a new level.
    task.enter_progress_frame(1, "Creating level")
    if not level_editor.new_level(MAP_PATH):
        raise RuntimeError(f"Could not create level {MAP_PATH}")

    # 4. Spawn actors in one undoable transaction.
    task.enter_progress_frame(1, "Placing actors")
    locations = (
        unreal.Vector(0.0, 0.0, 100.0),
        unreal.Vector(400.0, 0.0, 100.0),
        unreal.Vector(-400.0, 0.0, 100.0),
    )
    with unreal.ScopedEditorTransaction("Generate showcase actors"):
        for index, location in enumerate(locations):
            light = unreal.EditorLevelLibrary.spawn_actor_from_class(
                unreal.PointLight, location)
            light.set_actor_label(f"GenLight_{index:02d}")

    level_editor.save_current_level()
    unreal.EditorAssetLibrary.save_directory(ROOT, False, True)

log(f"Done: {MAP_PATH}")
```

When replacing a level in existing scripts, pass the unsaved-changes policy explicitly: `level_editor.load_level(path, unreal.LevelEditorUnsavedChangesPolicy.SAVE)` saves first, `...FAIL` refuses and raises an error naming dirty packages, and `...DISCARD` loads anyway and loses unsaved changes. Check the policy you want rather than relying on the default.

## Safety, undo, and versioning

- **Never touch `.uasset` or `.umap` files with `os`, `shutil`, or `pathlib`.** Use `EditorAssetLibrary` or `AssetTools` so Unreal updates package references and redirectors. `os.rename` breaks internal references silently.
- **Wrap undoable work in `ScopedEditorTransaction`.** This gives users one Undo entry. Not every operation is undoable — for example, importing a model is not undoable in the UI, so a transaction does not make it reversible.
- **Use `ScopedSlowTask` for big loops.** While a Python script runs, the editor UI is blocked to other interactions; a progress dialog with `should_cancel()` keeps the editor from appearing hung.
- **Write for failure and re-runs.** Check `does_asset_exist`, log what changed with `unreal.log`, and make scripts idempotent (as the example does by reusing the Material).
- **Protect source state.** Run experimental scripts on a clean branch or after checking out files in source control; commit before batch runs. Never leave destructive deletes or `save_directory(..., recursive=True)` untested.
- **Run in commandlets for CI.** Use `-run=pythonscript` with explicit level loading and exit codes; for editor tests, the `PythonAutomationTest` plugin discovers `test_*.py` files under `Content/Python` and reports them in the Test Automation window.

## Limits

- Python is not available at runtime in PIE, Standalone, or cooked games; it is an editor and commandlet tool.
- The plugin is disabled by default, and the new 5.9 API coverage is Experimental — signatures can change.
- Scripts execute on the editor's main thread and block UI interaction while running; use commandlets or split work for large jobs.
- Python-generated Blueprint function libraries are transient and not officially supported for saving into assets; use the **Execute Python Script** node in editor Blueprints instead.

## Where to go next

- [Content Browser & Asset Management](doc:editor/content-browser-assets) — the APIs in this page operate on that asset model.
- [Automation & Testing](doc:build/automation-testing) — turn scripts into repeatable tests.
- [Unreal Assistant & Unreal MCP](doc:editor/unreal-assistant-mcp) — let AI agents call these same editor functions.
- [Console Commands & CVars](doc:reference/console-commands-cvars) — run `py` and inspect logs from the console.
