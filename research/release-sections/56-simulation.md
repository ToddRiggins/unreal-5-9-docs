### Simulation

New:

- Added the ability to create a clothing data from a cloth asset from a utility blueprint.

Fixes:

- Reloading a Cloth Asset or Skeletal Mesh in the editor, or rebuilding a Cloth Asset, now updates the Skeletal Meshes using it.

- Fixed an ensure on missing skin weights when using the InpaintWeights method of the Transfer Skin Weights node.

- Fixed old cloth and outfit asset rendering being culled by stale serialised bounds.

- Fixed collision bone orientations when using the SKM Clothing Data integration.

- Fixed DrawLocalSpace, DrawVelocityScale and DrawPointNormals debug visualizations.

- Allowed the Cloth Component bSimulateInEditor and Asset transient properties to be edited when using the component inside a Blueprint.

- Fixed out of bound crash when solver config is built from a piece with fewer LODs.

- Fixed sim-only bones not being marked as active.

New:

- Added test case for prevention of box / triangle mesh ghost collisions.

Fixes:

- Removed ghost collisions with triangle meshes by preventing undesired sideways contact normals on internal triangle edges. To disable this fix use "p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification 0".

New:

- Moved SkeletalMeshToMesh node to the DataflowNodes module.

- Renamed the extra set array properties in the StripUserAttributes Dataflow node for clarity.

- Added a cvar to control deprecated node filtering in Dataflow: p.Dataflow.FilterDeprecatedNodes (true by default).

Fixes:

- Fixed assert when changing the Dataflow construction view mode while the selection tool is active.

- Fixed Dataflow Skeletal Mesh Terminal writing incorrect skin weights data to the output mesh asset.

- Fixed editor crash on undo after the Dataflow editor is closed.

- Fixed crash in Dataflow editor when adding an optional pin on a selection containing a comment node.

- Fixed a crash when saving a cloth asset that has an embedded Dataflow.

- Fixed a crash when a Dataflow node evaluation completes after the graph editor is gone.

- Fixed an editor freeze when a Dataflow asset with a subgraph call node loaded on a parallel loading worker.

- Fixed redo crash happening after undoing deleting a Dataflow node.

- Fixed Dataflow weight map paint tools mishandling interrupted brush strokes Fixed game thread / render thread race on the Dataflow debug draw scene proxy.

- Fixed Dataflow scene outliner showing duplicated construction/simulation rows when editing several Dataflows based assets Fixed Dataflow node error/warning badges not clearing once the node becomes valid Made sure we do not show the comment bubble when the graph comes from a cooked package.

- Fixed Dataflow Log messages not always showing up when emitted by the node details Fixed copy paste issue for snapshot based Dataflow nodes Fixed construction components remaining in the outliner after certain operations (Close Editor, Delete Node) Fixed a crash and an ensure in the Cloth Mesh Selection tool after a construction view mode change.

- Added missing Dataflow input to Remap sampler Dataflow node Hid unused filter widget in the animation timeline Fixed the Dataflow Members panel going dead after the graph is embedded or replaced.

- Dataflow Cloth Caching is now properly updating the simulation viewport.

- Fixed saving issues when embedding a dataflow in an asset for the Dataflow Editor.

- Fixed Dataflow transform gizmos not always showing in construction viewport.

- Added more thorough checks to map painting node to decide when to do weight map transfer.

- Fixed geometry collection not properly rendering color attributes in Dataflow construction viewport.

Fixes:

- Destruction fields Linear force and Angular torque fields are now properly waking up sleeping particles properly and do not disturb the ones they are not affecting.

- Made sure the Geometry collection root proxy transforms are built once the final root node exists to prevent issues with rotated source geometry.

- Fixed the Destruction memory optimizing project setting not being passed down to the proxy.

- Fixed crash in Fracture Editor happening when closing the editor while processing tasks were still running.

- Fixed crash in Fracture Editor happening when cluster-merging a single bone hierarchy.

Fixes:

- Fixed Groom editor crash when previewing a binding that has no target skeletal mesh.
