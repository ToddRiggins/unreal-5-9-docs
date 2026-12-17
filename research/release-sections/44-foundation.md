### Foundation

Fixes:

- Fixed deprecation warnings from ENUM_RANGE.

- Fixed warnings seen with Clang 23.

- When IOStore is enabled, -createchunkinstall does not exclude non-chunk-0 .utoc/.ucas/.sig/.uondemandtoc files from the final package.

New:

- LazyObjectPtr Deprecation: Commandlet that parses project data through the asset registry to generate a mapping of GUID -> soft object path that can be ingested through ini for conversion on load.

- SavePackage: Changed the default error handler for SavePackage to be GWarn rather than GError, so that errors reported from SavePackage do not assert. The Editor IDE should never crash except in cases where data loss is possible, and those should use local assertions rather than relying on the error handler. Cook saves (and other procedural saves) should rely on errors being logged rather than on crashing the cook. Added LogSavePackage category to the log messages written to the SavePackage Error output, to follow the best practice for logging in engine (log messages should be categorized).

- Updated minimum supported Visual Studio 2022 version to 17.14.

- Increased maximum size of generated UStructs from 64K to 12MB. The bitfields are used to take advantage of padding that was already there to ensure that sizeof(UECodeGen_Private::FStructParams) remains unchanged. Renamed FStructParams::SizeOf to make it clear that it's now an unpadded size, got from DataSizeOf. Fixed typos in FVerseEnumParams::QaulifiedName and FVerseStructParams::QaulifiedName.

- Improved asset analytics performance by moving a good part of it out of the game thread - 1s to 120ms during boot.

- Added TStringLiteral<CharType, N> to operate on string literals at compile time.

- Added FManualPipe where launched tasks are queued in the pipe when ready but requires manual pumping to execute.

- Added FTickingPipe which additionally will pump itself at every tick from the game thread.

- Added SetShuttingDown() and WaitForIdle() to the DDC ICache. Use these to migrate away from WaitForQuiescence().

- Made delegates with payloads save as unbound if the object is stale. Non-payload delegates still save as before, to avoid patch bloat.

- Moved TDereferencingIterator into the correct header and brought it up to spec with the operators available in TIndexedContainerIterator.

- Updated DDC cache stores to be natively async to avoid the hierarchy creating an async wrapper.

- Added UE_FOR_EACH_IN_TUPLE and UE_FOR_EACH_IN_TUPLE_WITH_SEPARATOR which are like their corresponding variadic macros, but take a single bracketed tuple argument instead. Added tests for this.

- Added UE_ADD_OPTIONAL_PARENS which optionally wraps its arguments in parentheses, the opposite of UE_REMOVE_OPTIONAL_PARENS. Added support for this to UE_FOR_EACH, so a unary macro can be used with UE_FOR_EACH without having to wrap each variadic argument in parentheses.

- Added concept to check if all types in a variadic list are unique. Updated TVariant to use this concept.

- Allowed for finding other platforms' DPs in their config system, so for instance -game -dp=SomeNDAPlat.

- Added UE::CTSoftClassPtr and UE::CTWeakObjectPtr concepts. Added some rules for how we should be writing concepts.

Fixes:

- Fixed root cause of several ensures when FAppTime::Get is used by render commands issued from the game-thread (valid), but by another a delayed task triggered from another thread (i.e. without a time context). Details:

- Fixed crashes caused by a response in DevHttp being destroyed during SendAsync when it is canceled before its Begin command is queued.

- Fixed FName hash collisions between adjacent name numbers.

- Counted DDC replication requests in the hierarchy as outstanding work to fix an editor shutdown crash.

- Always stage movies as NonUFS files, even for file-server or zen-streaming runs without paks. Several movie streamers open their source with native OS/media APIs rather than through IPlatformFile, so a movie that only exists as a UFS file served over the network can never be played by them.

- Fixed potential assert during shutdown on certain platforms.

- Fixed TObjectBuilder::SetParam array detection (TIsArray -> TIsTArray_V).

- Only get the MTAccess TLS reader once - more efficient and can watch it in the debugger.

- Shut down the loader before the UObject system to avoid race conditions that could happen otherwise.

- Fixed potential use-after-free when multiple piped tasks have the same prerequisites.

- Fixed serialization function thread-safety.

- Added a comment to StaticEnum<T>() to guide users to the correct solution if they call it with a forward declaration of the enum instead of including the header defining the UENUM.

- Fixed ImportText of unbound delegate properties, which are exported as (null).None, where the parser expected to find a period inside the parentheses.

- Fixed possible linkage errors on the undefined exported copy constructors/assignment operators of container allocators being reported by licensee.

- Fixed TMap::GetKeys(TArray&) which was not honoring the KeyFuncs of the map.

- Fixed FormatStringSan to catch TEnumAsByte used as an integer argument.

- Fixed template object class check when dealing with native CDO.

- Fixed UE_STRINGIZE which was sometimes not fully expanding its arguments before stringizing.

- Fixed UE_STRINGIZE to work even when there are commas.

- Fixed FormatStringSan to reject scoped enums when used as an int argument.

- Made all EnumClassFlags.h functions accept enums only. Added an EnumToUnderlyingType overload for TEnumAsByte.

- Constrained TEnumAsByte to unscoped enums. Added EnumAsByteFwd.h and used it where necessary. Updated IWYU to use it instead of forward declarations.

- Added NAME_ClassProperty and NAME_SoftClassProperty to UnrealNames.inl, and added some clarification to the notes about PropertyClass->GetName() vs. Property->GetID(). Fixed TPropertyTypeToFName mapping for FClassProperty and FSoftClassProperty.

Deprecated:

- Added a deprecation warning when using the FileSystem DDC.

- Deprecated TIsArray, TIsBoundedArray and TIsUnboundedArray, and the Templates/IsArray.h header.

- Removed file system cache redirection from DDC.

- Removed DDC.MountPak and DDC.UnmountPak console commands.

- Deprecated GetUtf8Format and SetUtf8Format on FLogRecord. Use GetFormat and SetFormat.

New:

- UnrealAssetStringify now separates json output (stdout) from diagnostic output (stderr), allowing users to read json from stdout without searching through diagnostic messages. The "Asset printed by UnrealAssetStringify" diagnostic has been removed.

New:

- Horde dashboard - Job Step Ref telemetry emissions on skip.

- Horde dashboard - FilterId shortcut is now possible as a URL query param.

Fixes:

- Perf Report Tool - Payload metadata command line option for telemetry flow.

- Horde Server - Issue Step incorrectly valued as span id. Adding span ID for issue span referential bounds and fixing step id.

- Horde dashboard - Project Filter search field reset on close.

- Horde dashboard - Fixing up admin access for installed variants and fixing clipboard related copy context issues.

- Horde dashboard - Project filter search context should work now.

- Horde dashboard - Job Telemetry ID Fix.

New:

- Added initial public release for UnrealInsightsMCP.

- Better support for long descriptions in annotations:

Fixes:

- Fixed $Trace.NewTrace being dispatched after the important events, for traces from runtimes that emit it as a normal event. This broke "Trim and Save As" functionality in UnrealInsights and TraceTrimmer.

- Fixed TraceTrimmer (and also the trace trim functionality in UnrealInsights) dropping the on-connect events and the thread info events emitted before the start time, so trimmed traces had no thread names. The trimmer now also reports the trace writer errors.

- Only highlight a range annotation when double-clicked in its own track row.

Deprecated:

- Disabled UE_INSIGHTS_BACKWARD_COMPATIBILITY_UE54 and UE_INSIGHTS_CORE_BACKWARD_COMPATIBILITY_UE54.

New:

- Added UBACloud (Experimental), which runs Unreal Build Accelerator helpers in your own Google Cloud or AWS account. Use it to move C++ compiles to the cloud when your local cores are not enough, without buying or maintaining build machines. UBACloud starts helper Spot VMs only when a build needs cores and removes them after 5 idle minutes, so you pay for helpers only while you build. One person sets up an install with Engine\Extras\UBACloud\UBACloud.bat setup gcp or setup aws. Each developer then only needs the BuildConfiguration.xml that UBACloud.bat token add prints. UBACloud works with UnrealBuildTool as shipped. Its broker is Horde-compatible, so no engine changes are needed.

- Added r.UbaController.UseTraceChannel which when true uses a per-process-named channel (using the multiprocess ID) when autolaunching visualizers. This allows running visualizer instances on these channels to auto-attach to new sessions when they begin, and prevents tons of visualizer windows from spawning during long-running cooks. Modified naming of traces to use the PID of the host process and a per-process counter instead of a GUID for easy identification/cross referencing with profiling tools.

- Modified UBA visualizer launch mechanism to attach to existing listener on a given channel if one exists.
