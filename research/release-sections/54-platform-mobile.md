### Platform Mobile

New:

- Added an addNamespace node to UPL so that plugins can declare custom XML namespaces in the Android manifest.

- Added Android native gesture API integration, including a rotation detector with an adjustable angle slope (default 10) to control sensitivity. Input.EnableNativeGestureRecognition is now read-only at runtime.

- Added additionalJavaSrcDirs node to UPL to opt into using module java files directly in gradle.

Fixes:

- Fixed a Vulkan crash on Android PowerVR GPUs by disabling the custom CPU allocator there. Platforms can now opt out of the custom allocator at runtime.

- Fixed a crash on Mali-G68 MP5 (Galaxy A54) with changes to the Android SPIR-V pipeline.

- Better logging of Gradle errors for Android.

- With UBT platform validation now happening earlier, we need to refresh platform validation after AndroidSDK settings are loaded. In this case, only refresh validation if the AndroidSDK settings contain values that would override the Editor's inherited environment.

- Redefined UE's definition of LandscapeRight and LandscapeLeft to match that of Apple (based on Home Button location). Ensured that Android implementation is consistent with this definition. Adjusted Android LandscapeLeft and LandscapeRight mapping to adhere to this same definition.

New:

- Pseudo hardware cursor for iOS. Implemented as a set of UIImageView/Hotspot/Size handles. This reduces latency of cursor on iPad/iPad (Designed for Mac) comparatively to using a software cursor.

Fixes:

- [WKWebsiteDataStore dataStoreForIdentifier:] is only available on iOS 17+. Refactor to provide a fallback to [WKWebsiteDataStore defaultDataStore] on older iOS versions.

- Fixed iOS mobileprovisioning loading. The .mobileprovision DeveloperCertificates section contains DER public certifications and not PKCS#12 private keys. As such LoadPkcs12 was failing due to invalid format. Replaced LoadPkcs12 with LoadCertificate to resolve the issue. This resolves failure of iOS builds from Windows.
