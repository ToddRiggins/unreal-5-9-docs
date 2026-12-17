### Memory Snapshot Actor Attribution

With Unreal Engine 5.9, memory snapshots in Unreal Insights report every actor that references a package, directly or indirectly. The full set of owners for a cost is now visible, rather than only the nearest owner on each reference path.

The previous resolver stopped at the first actor it found along a reference path, which hid shared ownership. The new resolver runs faster on large maps and is on by default, with a console variable to switch back. Memory Insights query rules are also available through a public API.
