### Framework

New:

- Disabled Clear Analysis while the analyzed session is recording.

- The Rewind Debugger Visual Logger filter toolbar now overflows into a dropdown when the panel is too narrow to show every control. The Rewind Debugger Visual Logger toolbar has a new Settings menu, replacing the "Open settings..." entry of the Scalability menu. It links to three settings panels: Rewind Debugger - Visual Logging (User), VisualLogger (User), and VisualLogger (Project).

- VisualLogger:

- Added the experimental DebugDraw plugin (UE::DebugDraw), a shader-based debug shape renderer drawn after post-processing, with wire and solid shapes, world-space line thickness, and per-shape depth testing (always on top, or occluded by world geometry).

New:

- Added UNavigationSystemV1::GetProjectSettingsNavigationSystemCDO(), which returns the default object of the navigation system class set in Project Settings.

- Added UNavigationSystemV1::GetSupportedAgentNames(), which returns the agent names set in the project's Navigation System settings. Use it with UPROPERTY(meta (GetOptions="NavigationSystem.NavigationSystemV1.GetSupportedAgentNames")) on an FName property to pick an agent name from a dropdown instead of typing it.

New:

- Added a Blueprint-callable Set Cast Far Shadow function to Primitive Components, so you can turn a component's Far Shadow Setting on or off at runtime.

- Added Browse to Blueprint command to details panel actor's header.

Fixes:

- Detected issue with overridden function from a BP still pointing to the original parent function after a reparenting. Now a note is displayed.

New:

- Added MinimalAPI to UCLASS() on USimpleWalkingMode and USimpleSpringWalkingMode to allow subclassing.

- Moved trajectory and spring movement code to engine New Mass Traits: - USpringMovementTrait: adds spring-damped movement - UTrajectoryTrait: adds trajectory generation - UTrajectoryMovementTrait: overrides movement to follow trajectory, sets FMassCustomMovementTag.

Fixes:

- Instanced Actor classes with static mesh components with non-identity relative transforms are now correctly previewed in editor.

- Fixed an issue where a stackable Gameplay Effect with Overflow Effects triggered them on its first application. With bDenyOverflowApplication enabled, the first application was also rejected.

- Fixed a bug where the DebugCameraController set on the cheat manager was ignored when the debug camera was enabled.

- Added bIgnoreBaseAttachedActors to UCommonLegacyMovementSettings in the experimental Mover plugin. When enabled, a Mover actor on a moving kinematic base ignores actors attached to that base during based movement.

- Added bIgnoreBaseAttachedActors to CharacterMovementComponent. When enabled, a character on a moving kinematic base ignores actors attached to that base during based movement, which prevents the character from getting stuck on them. Also fixed the physics-base ignore list never matching for regular primitive bases.

- Fixed a bug where looping GameplayCues could sometimes persist even when the GameplayEffect supplying their tag was removed.

- Deferred ActiveInputConfig cache write until ApplyUIInputConfig commits

New:

- Mass debugger breakpoint checks on deferred commands no longer copy the command's entity and fragment data. FMassCommandDestroyEntities and FMassCommandAddFragmentInstances CheckBreakpoints now take their parameters by const reference.

- Mass debugger breakpoints now cover every typed command pushed through FMassCommandBuffer (add/remove elements, fragment instances, shared fragments, tag swap, entity build and destroy). The break happens at push time, so the callstack shows the processor that issued the command.

New:

- Added cvar "net.SupportsListenServers" to handle platforms/configs that cannot host server sockets.

- NetBitArray - Added WordOp variant of GetSetBitIndicies.

- QueuedActorChannel. A new channel type that allows queueing reliable bunches instead of overflowing the reliable buffer.

- Added CollectNetReferences implementation to ObjectNetSerializer based serializers to simplify handling for user implemented serializers.

- Bound dual-stack IPv6-any when net.DisableIPv6=0. Binding dual-stack IPv6 is the simplest way to support both IPv6 and IPv4. Game servers bind a single socket; this way they don't need changes to poll multiple sockets. IPv4 connections are accepted and receive IPv4-mapped-IPv6 addresses like ::ffff:192.0.2.1. No change when net.DisableIPv6=1 (default). Game servers now bind a dual-stack (IPv6 and IPv4) socket when net.DisableIPv6=0.

- NetRootObjectFactory dynamic config support for INetRootObjectFactoryExtensions. This allows standalone interfaces to be implemented for object classes instead of having the object itself implement the interface.

Fixes:

- Fixed a cull distance clamping issue in NetObjectGridFilter.
