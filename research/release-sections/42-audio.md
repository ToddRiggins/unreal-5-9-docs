### Audio

New:

- Added logic for a platform that disables threading, but can still create a single audio rendering thread (needed for Wasm).

New:

- Removed option to delete control bus sections directly.

- Bulk audio attach actor also offers component/socket pickers. Changing the bound actor on multiple selected audio sections at once now chains the same component and socket popups that the single-key path uses, applying the chosen component and socket to every selected section.

Fixes:

- Sound assets now update both a section's UI and their own audio playback when saved.

Fixes:

- Fixed a bug that would alias subtitle queue timers, potentially causing them to get stuck onscreen.
