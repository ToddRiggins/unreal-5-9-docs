### Media

New:

- TMV transcodes in the editor no longer stall the editor: The transcoder's media player now runs on its own media clock and decodes on a background thread. Code can also create its own media clock and run a media player on it; players keep the global clock by default.

- Updated OpenAPV, the Advanced Professional Video (APV) library behind Tiled Mipmap Video (TMV), to 1.1.3 with added support for decoding selected tiles. TMV playback now decodes the mip levels it needs from a frame in a single pass and reads tiles in place from the file in memory. The settings "r.TmvMedia.ApvBatchMipDecode", "r.TmvMedia.ApvStageTileOutput" and "r.TmvReader.MapAccessUnits" turn these off.

- Advanced Professional Video (APV), the codec used by Tiled Mipmap Video (TMV), now decodes on Linux and Mac, in TMV files and in MP4 files. Also fixed a TMV decoding thread that could stop responding, which caused playback stalls.

- Added a Media Metadata Component that passes the metadata a media player receives to Blueprint.

- Media I/O:

- NDI:

- Added a warning when the input signal does not match the requested pixel format.

- Enabled the runtime modules on iOS, and exposed the resolved leaf media output to Blueprint.

- Added 10-bit RGB 4:4:4 SDI input and output using DeckLink r210. The RGB10_444 source and PF_10BIT_RGB_444 output options are now available. Fill and Key output is not supported with r210.

- Added support for 10-bit RGB (r210) media samples, with shader conversion that uses SMPTE video levels, to support RGB 4:4:4 capture with Blackmagic cards.

- Added the CVar r.Media.HDR.PrecisionMode, which sets the precision of ST2084 and HLG conversion intermediates. Mode 0 uses PF_FloatRGB and mode 1 uses PF_FloatRGBA. Texture Quality Low, Medium, and High select mode 0, and Epic and Cinematic select mode 1.

- Behavior change: Electra, AJA, and Blackmagic HDR-tagged 10-bit input at Epic or Cinematic Texture Quality now uses twice the intermediate memory on RHI paths where PF_FloatRGB is R11G11B10.

- Added support for playing back unsigned BC6H-compressed DDS image sequences as HDR. Frames stay on the GPU and the hardware decodes them at sample time, which allows instant seeking and reduces footage size by roughly 6x compared to EXR. Signed BC6H is not supported.

Fixes:

- Fixed the TMV Transcoder failing on a single very large frame, such as one 16K image, and encoding it on only a few CPU cores. The transcode commandlet also no longer times jobs from engine start, which made "-JobTimeoutSeconds" cancel the first job right away.

- Fixed Tiled Mipmap Video (TMV) transcodes of EXR images losing precision before encoding, which made 12-bit output less accurate and larger. HDR values above full scale are now clamped instead of causing artifacts in highlights.

- Tiled Mipmap Video (TMV) files and APV MP4 files now include the decoder configuration that the Advanced Professional Video (APV) file format requires, so other applications that follow the format can open them.

- Fixed Tiled Mipmap Video (TMV) playback of clips using the Advanced Professional Video (APV) codec: clips small enough to fit in one tile caused a fatal error, and monochrome clips showed false colors. When the shared tile pool reaches its 4 GB limit, the error is now logged once and playback no longer stalls retrying.

- Fixed a Level Sequence freezing for about 10 seconds when a media section playing through Protron was paused and played again within the same frame.

- Fixed Tiled Mipmap Video (TMV) on D3D11: Transcoding could lose the graphics device, and playback showed blank or outdated frames.

- Fixed the Protron player ending playback before its last frame was shown. Also fixed H.264 and H.265 playback on D3D11 after a seek, when frames could be copied to a texture created for the previous decoder.

- The TMV Transcoder now fails a job as soon as the media player finds no video track it can decode, for example a VP9 WebM file without the VPx decoder plugin enabled. The error names the source and suggests enabling a decoder plugin, instead of a timeout after about 15 seconds.

- The Thumbnail button in the media source editor no longer writes a black thumbnail for tiled or mipmapped sources, such as EXR image sequences and Tiled Mipmap Video (TMV) files, and media source thumbnails use less memory. On Linux, the TMV Transcoder can now write EXR image sequences.

- Fixed Tiled Mipmap Video (TMV) clips of about 8K and up rendering black on Vulkan. Smaller clips were not affected.

- Fixed color conversion of 10-bit YUV samples by applying matrices and offsets that match the sample packing while preserving the source colorimetry.

- Blackmagic:

- Fixed color conversion of 10-bit YUV sources, including v210 and NDI P216/PA16, by using correct 10-bit narrow-range matrices.

- Media I/O:

- NDI Media no longer reports an error when the NDI runtime library can't load, for example on a Linux machine without the Avahi runtime. NDI is reported as unavailable with a warning, so commandlets and automated builds on those machines no longer fail, and NDI sources no longer risk a crash in that state.

Fixed crashes when a TMV transcode was canceled, timed out or failed while frames were still being encoded. A canceled job now finishes its work in progress before the next job starts.

Fixed separate interlaced fields, alpha, PA16 color, and HDR conversion selection, and added support for interleaved input frames.

Fixed a crash when the output device is null.

Fixed stream teardown, worker synchronization, and CUDA resource lifetime issues.

Deprecated:

- Removed the Process EXR panel from the Img Media plugin. To make tiled EXR image sequences with mips, right-click a media source and choose Transcode to EXR, which sets up the job in the TMV Transcoder.

- Removed support for building mip pyramids from multi-folder image sequences. Image sequences now need a format with embedded mips, such as TMV, multi-mip EXR, or DDS.

Legacy multi-folder mip sequences still load at base resolution, and now log a one-time warning.

Fixes:

- The Editor Viewports group in the Media Viewer library no longer flickers or crashes when several viewports are open.
