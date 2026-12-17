### Online

New:

- Allowed users to override which actor channel type is used for a BeaconClient.

New:

- Populated the offer LongDescription field with the system-provided Description string for the App Store (iOS).

- Populated the offer LongDescription field with the system-provided Description string for Google Play.

Fixes:

- Respected the default [OnlineSubsystemGoogle] bEnabled=false ini setting when the OnlineSubsystemGoogle plugin is enabled. This currently isn't the case and yields a JNI error loading accessing the com.epicgames.unreal.GoogleLogin Java class as this Java source gets excluded by the plugin's Android UPL script.

Fixes:

- Fixed a black screen in UE Remote caused by signalling server CORS filtering, and fixed RemoteSession Pixel Streaming connections falling back to MJPEG in the editor and standalone PIE.
