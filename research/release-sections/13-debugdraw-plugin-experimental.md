### DebugDraw Plugin (Experimental)

With Unreal Engine 5.9, we introduce the DebugDraw plugin, which draws debug shapes and text after tonemapping through a lock-free pipeline. This keeps heavy debug visualization legible and inexpensive at high volume.

The plugin is built for cases that draw very large numbers of lines and shapes, such as crowd and AI debugging. Because drawing happens after tonemapping, debug shapes keep their colors instead of being altered by post-processing.

The Rewind Debugger's Visual Logger track draws through DebugDraw. The Visual Logger window can as well, behind a console variable that is off by default.
