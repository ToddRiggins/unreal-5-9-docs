### Common UI and Input Routing (Beta)

In UE 5.9, activatable widgets change which Enhanced Input modes are active as they come and go, so input routing follows the UI state instead of being managed alongside it.

Additional improvements include:

- Editor Keybind Pass-Through: Projects choose which editor keybinds still pass through while a session is playing.

- Menu Mode Input: The player controller can keep receiving input while the game is in menu mode.

- Input Type Locks: Console commands manage input type locks.

- Focus Diagnostics: Blueprints can read why a widget received focus.

- Gamepad Input Thread: An optional dedicated input thread for gamepads is available and is off by default.
