#!/usr/bin/env python3
"""Configure the generated iOS target, without modifying the underlying game."""
import json, plistlib, sys, subprocess, xml.etree.ElementTree as ET
from pathlib import Path

root = Path(sys.argv[1]).resolve()
app = root / "ios/App/App"
plist = app / "Info.plist"
data = plistlib.loads(plist.read_bytes())
version = (root / "version.txt").read_text().strip()
orientations = ["UIInterfaceOrientationLandscapeLeft", "UIInterfaceOrientationLandscapeRight"]
data.update({
    "CFBundleDisplayName": "Riftbound",
    "CFBundleShortVersionString": version,
    "CFBundleVersion": sys.argv[2],
    "UISupportedInterfaceOrientations": orientations,
    "UISupportedInterfaceOrientations~ipad": orientations,
    "UIRequiresFullScreen": True,
    "UIStatusBarHidden": True,
    "UIViewControllerBasedStatusBarAppearance": False,
    "UIUserInterfaceStyle": "Dark",
})
plist.write_bytes(plistlib.dumps(data, sort_keys=False))
iconset = app / "Assets.xcassets/AppIcon.appiconset"
iconset.mkdir(parents=True, exist_ok=True)
iconfile = iconset / "AppIcon-1024.png"
subprocess.run(["sips", "-s", "format", "png", "-z", "1024", "1024",
                str(root / "www/riftbound-mobile-icon.png"), "--out", str(iconfile)], check=True)
(iconset / "Contents.json").write_text(json.dumps({
    "images":[{"filename": iconfile.name, "idiom":"universal", "platform":"ios", "size":"1024x1024"}],
    "info":{"author":"xcode","version":1}
}, indent=2) + "\n")
# Replace the stock Capacitor splash art with a dark launch background.
story = app / "Base.lproj/LaunchScreen.storyboard"
if story.exists():
    tree = ET.parse(story)
    view = tree.find(".//viewController/view")
    if view is not None:
        for child in list(view):
            if child.tag in {"subviews", "constraints"} or (child.tag == "color" and child.attrib.get("key") == "backgroundColor"):
                view.remove(child)
        ET.SubElement(view, "color", {"key":"backgroundColor", "red":"0.0314",
                      "green":"0.0235", "blue":"0.0627","alpha":"1",
                      "colorSpace":"custom","customColorSpace":"sRGB"})
        tree.write(story, encoding="utf-8", xml_declaration=True)
print(f"Configured Riftbound {version} ({sys.argv[2]}) for landscape.")
