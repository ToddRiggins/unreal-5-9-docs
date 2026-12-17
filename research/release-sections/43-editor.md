### Editor

New:

- Retired 3.11 Python and packages.

- Subscribed to OnElementReplaced such that any element with a ITedsTypedElementBridgeInterface can replace a stale TEv1 handle. Also adds that interface to Actor Components.

- Added delegates firing when an actor is locked to the viewport.

- Proxy Table:

- Allowed users to extend Map_Check with python/blueprint via delegate. There are two new dynamic delegates to do this.

- Improved both the static and skeletal mesh UV visualization.

- Added a virtual GetContainerName() method to the Chooser parameter interface, which returns the display name of the bound context type.

- TEDS:

- Vertex snapping now snaps to the skinned (posed) vertex positions of Skeletal Meshes. This is on by default and controlled by the console variable "Editor.VertexSnapping.UseSkinnedPositions".

Fixes:

- Don't assert when the editor loses focus while a rename action was in progress in the Content Browser.

- Fixed the property ratio lock leaving components at zero unchanged, and compounding the result when editing several selected Actors or assets together.

- A typed edit with the ratio lock on is now a single undo step.

- Fixed a crash on editor shutdown that occurred when the Pixel Inspector panel was still alive after its editor dependencies had shut down, such as when quitting with a script. The panel now releases its resources once before engine teardown.

- Fixed TRS gizmo losing its visual at some extreme camera positions.

- Fixed FSoftComponentReference and FComponentReference not working when referencing a component on the actor owning it, in various places (details view, serialization, physic).

- Fixed an issue where the scale gizmo's delta label showed a value that didn't match the scale shown in the Details panel.

- Fixed the UKismetStringTableLibrary public API. It was unintentionally turned 'private' in a previous release.

New:

- The default USD Pregen submit script will now launch a temporary controller process if one is not available.

Fixes:

- Fixed MaterialX materials being shared across targets on USD Pregen editor imports.

- Fixed GeomPropValue and shader texture nodes implicitly needing to be produced in the same order for primvar baking to work when importing USD stages via Interchange.

- Fixed USD Pregen worker submissions not working with asset layers that lack defaultPrim.

- Fixed MaterialX materials never being produced when doing Interchange async imports.

- Fixed duplicated mesh sockets when reimporting a Static Mesh using Legacy FBX importer.

New:

- Upgraded Python to 3.13.17 (CY2026 VFX Reference Platform).

- Added support for adding additional sys.path entries via IPythonScriptPlugin.

New:

- Have the spacer above the scrollbar show with a continuing header color when using SHeaderRow.

- Added keyboard shortcut to toggle between Designer and Graph views.

- Implemented correct occlusion culling for viewport highlighting overlays.

- Implemented a maximize/restore viewport system for the Entity Prefab Editor viewport.

Fixes:

- Fixed expanded items of an array variable collapsing in the Details panel when an item was added or removed, or when the variable was selected again.

- Fixed reopening an asset editor docked in the main window doing nothing after the editor layout was reloaded.

- Fixed duplicating an asset with Duplicate, Copy Here or Save As losing its captured thumbnail, which left copied Control Rig poses blank.

- Fixed Control Rig assets, and other assets whose editor edits a sub-object, not appearing in the Recent Assets list.

- Fixed structure details views ignoring FDetailsViewArgs::bShowHeaders, so they can now hide category headers like SDetailsView.

- Fixed animation editor modes drawing gizmos when they weren't needed.

- Fixed popped-out tabs, such as Sequencer's Transport tab, resizing a floating window that also held other tabs.

- Duplicated class names in the class picker are now disambiguated by their path.

- EditorUsability:

- Fixed the perspective viewport camera jumping to the world origin when ejecting from a camera piloted from Sequencer.
