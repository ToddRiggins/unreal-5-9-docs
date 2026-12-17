### Foundation

Upgrade Notes:

- Some boot time optimizations.

- Fixed potential assert during shutdown on certain platforms.

- Shut down the loader before the UObject system to avoid race conditions that could happen otherwise.

- Fixed potential use-after-free when multiple piped tasks have the same prerequisites.

- Fixed some serialization functions thread-safety.

- Migrated file system caches to Unreal Zen Storage Server or Unreal Cloud DDC. The deprecation warning can be disabled in config for now.

- Removed file system cache redirection in favor of direct references to Unreal Zen Storage Server caches.

API Change:

- The best way to mount pak file caches is by including a ReadPak node in the cache graph, generally before any read/write caches. This approach ensures these fast local read-only caches are queried first, and avoids writing data from the pak file cache(s) into the read/write caches. An arbitrary number of ReadPak nodes can be included, referencing files that may not exist.

- Added FManualPipe where launched tasks are queued in the pipe when ready but requires manual pumping to execute.

- Added FTickingPipe which additionally will pump itself at every tick from the game thread.
