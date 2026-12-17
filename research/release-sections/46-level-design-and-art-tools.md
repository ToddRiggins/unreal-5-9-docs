### Level Design and Art Tools

New:

- GeometryScript:

Fixes:

- GeometryScript:

New:

- Landscape foliage snapping improvements:

- Added ULandscapeEditorSubsystem, a Python-callable API for managing edit layers. New editor subsystem in LandscapeEditor that lets Python create, rename, delete, move, show/hide, lock and select edit layers, and set their heightmap/weightmap alpha. Each property gets its own getter, and the API adds no new script-visible types. The class is tagged as experimental to avoid deprecation issues. Edit layers are addressed by name. Every mutating call is one undo transaction, except SetActiveEditLayer. If a call fails, it raises a script error and leaves the landscape unchanged. Called from C++, the error goes to LogLandscapeTools instead. The subsystem wraps the existing ALandscape and ULandscapeEditLayerBase functions and adds the same checks the Edit Layers panel makes. When Landscape mode is open, selection goes through the mode so its target list stays in sync.

- Added Keep Source UV method for Mesh Partition channel UV layout.

- Exposed Simplify as a mode in the remesh modifier and spline remesh modifiers. Refactored the static mesh transformer's simplify method out so the modifiers can use the same core logic.

- Landscape Editor - Added "No tool" selection mode to the landscape editor.

Fixes:

- Fixed landscape grass disappearing/flickering when toggling mobile preview on/off while in PIE: Also fixed for a regression where RegenerateGrass can now be called while a FGlobalComponentReregisterContext is in flight.

- Fixed landscape shortcut keys (comma, period, escape) being detected when editing a text box.

- Fixed race condition crash between texture streaming PollMips and FLandscapeGroup::UnregisterComponent.

- Fixed landscape layer blend material expression: The new blending behavior is now optional per material expression. This fixes existing content relying on the legacy behavior while new materials can use the new improved behavior. This also adds an optional Default pin that users can use to specify their own default when the layer weights sum is < 1 (resolving the ambiguity from the previous behavior, where it was blending from zero, no matter the material attribute's actual default).

- Fixed DDC-related crash (FShader_VirtualTextureCopy, FShader_VirtualTextureCompress).

- Protected landscape spline tools against the world being cleaned up (e.g. the landscape mode being kept active while changing the active world: this should likely deactivate the editor mode anyway, but this provides an additional protection).

- Fixed landscape subsystem assert when a level holding a guid-less landscape is removed from the world.

- Allowed Escape key to deselect actors in landscape mode when no tool mode is active.

- Fixed Smooth/Flatten/Noise tools losing their target layers in landscape paint mode.

- Don't take into account Nanite skirts in Nanite landscape component's streaming bounds, in order not to artificially inflate the landscape proxies bouds, which leads them to get promoted to a higher WP cell when the cell bounds are aligned with landscape streaming proxies (typical use case).

- Fixed "locking" where height smooth fails to smooth a non-smooth configuration, by changing it to always use cotan weights. Remove the 'preserve UV flow' toggle which previously controlled this.

New:

- PCG:

- When using levels with sub levels, PCG Editor Mode tools now spawn their working actor in the current level instead of the PersistentLevel.

- New node created that allows for executing python script, automatically passing the input and output data collections as internal values.

- The Execute Python Script node has had a complete overhaul and now allows for dynamically created inputs and outputs.

Fixes:

- Refreshed the embedded subgraphs panel on GraphCustomization changes.

Fixes:

- Fixed a server crash when a Data Layer track in a sequence started during level streaming, for example from an OnLevelAddedToWorld delegate. The fix can be turned off with MovieScene.DataLayer.SkipFlushDuringLevelStreamingUpdate.
