# Denmark Photos

A simple Kiosk Satellite screensaver showing photographs from Denmark:
Nyhavn in Copenhagen, Grenen in Skagen, and Hammershus on Bornholm.
Just photos: no countdown, Christmas animations, captions, or music.
All images are bundled, so the screensaver works offline.

## Installation

[![Install in Kiosk Satellite](https://kiosksatellite.com/img/badges/plugin-add.svg)](https://kiosksatellite.com/redirect/plugin/?repository=JannicSJensen/ks-plugins)

1. In Kiosk Satellite, open **Settings > Plugin Manager** and turn on **Enable Plugins**.
2. Choose **Add plugin**, paste `https://github.com/JannicSJensen/ks-plugins`, and choose **Preview**.
3. Review the plugin, choose **Trust and install**, and enable **Denmark Photos**.
4. Open **Screensaver > Screensaver mode** and choose **Denmark (Denmark Photos)**.
   It can also be selected in a screensaver schedule.

Requires Kiosk Satellite **2026.11.14** or newer and Android **7.0** or newer.
The plugin is not yet listed in the Community Plugins directory.
Kiosk Satellite still handles idle timeout, brightness, dismissal, and stock widgets.
Disable those widgets in Kiosk Satellite if you want only the images.

## Settings

| Setting | Default | Behavior |
| --- | --- | --- |
| Time per photo | 30 seconds | Rotate through the three photos every 5-600 seconds. |
| Photo sizing | Fill | Fill covers the screen and crops edges; Fit shows the whole image on black. |

Settings apply immediately. Rotation pauses while the document is hidden.

## Privacy

The plugin makes no network requests and sends no data anywhere. It only declares
the `screensaver` capability. Photos are included in the verified plugin package.
Kiosk Satellite contacts GitHub to install and update the plugin.

## Photo credits and licenses

The photos retain their own Creative Commons licenses, separate from the code.
Bundled files are Wikimedia Commons 1280-pixel thumbnails, resized with no other
edits. Fill mode crops only the displayed view. Attribution is also included in
the installed package at `assets/denmark/photos/credits.json`.

| Photo / original source | Photographer | License |
| --- | --- | --- |
| [2018 - Nyhavn on sunset](https://commons.wikimedia.org/wiki/File:2018_-_Nyhavn_on_sunset.jpg) | Moahim | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Grenen, Skagen, Dinamarca, 2019-09-09, DD 01](https://commons.wikimedia.org/wiki/File:Grenen,_Skagen,_Dinamarca,_2019-09-09,_DD_01.jpg) | Diego Delso | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| [Hammershus 01](https://commons.wikimedia.org/wiki/File:Hammershus_01.jpg) | aconcagua | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |

## Development and releases

Built from the [Kiosk Satellite plugin starter and SDK](https://github.com/jxlarrea/kiosk-satellite-plugins).
The upstream SDK documentation and examples are retained in `docs/` and `examples/`;
their Hello World examples describe the upstream template, not this plugin.
No code or artwork from the Christmas Village screensaver is used.

With Python 3, Node.js 18+, JDK 17+, and an Android SDK configured:

```sh
python3 tools/test.py
python3 tools/build.py
```

The build produces `dist/denmark-photos-1.0.0.zip`, its SHA-256 checksum,
and `dist/kiosk-satellite-plugin.json`. The package must stay below 4 MiB,
including the photos.

To change photos, replace the bundled JPEGs and update the credits in both
this README and `assets/denmark/photos/credits.json`. Keep the filenames or
update `assets/denmark/slideshow.js`. Only use photos you have permission to distribute.

For a release, update the manifest version and changelog, commit and push,
then publish the matching GitHub release tag, such as `v1.0.0`.
The **Release** GitHub Actions workflow tests and builds the plugin, then attaches
the ZIP, checksum, and manifest. Installable release assets must be built by Actions.

## Code license

[Apache-2.0](LICENSE), including the upstream SDK and build tools.
Photographs are licensed separately as credited above.
