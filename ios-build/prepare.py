#!/usr/bin/env python3
"""Produce a self-contained Capacitor workspace from one exact Git commit."""
import argparse, json, os, re, shutil, subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("output", type=Path)
args = parser.parse_args()
repo = Path(__file__).resolve().parents[1]
output = args.output.resolve()
if output.exists():
    raise SystemExit(f"Refusing to replace existing output directory: {output}")
if output == repo or repo in output.parents:
    raise SystemExit("Use a temporary output location outside the checkout.")
web = output / "www"
web.mkdir(parents=True)
tracked = subprocess.check_output(["git", "-C", str(repo), "ls-files", "-z"]).split(b"\0")
excluded = {"README.md", "START-HERE.txt", "ios-build", ".github"}
files = total = 0
for raw in tracked:
    if not raw:
        continue
    path = Path(os.fsdecode(raw))
    if path.parts[0].startswith(".") or path.parts[0] in excluded:
        continue
    source = repo / path
    if not source.is_file() or source.is_symlink() or repo not in source.resolve().parents:
        raise SystemExit(f"Unexpected asset path: {path}")
    dest = web / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, dest)
    files += 1
    total += source.stat().st_size
for p in ["index.html", "startup826/game.js", "riftbound-mobile-icon.png"]:
    if not (web / p).is_file():
        raise SystemExit(f"Missing required game asset: {p}")
engine = web / "startup826/game.js"
html = web / "index.html"
source = engine.read_text(encoding="utf-8")
v = re.search(r"boot826\.engineVersion='(\d+\.\d+\.\d+)'", source)
if not v or v.group(1) not in html.read_text(encoding="utf-8"):
    raise SystemExit("Engine and HTML version mismatch.")
version = v.group(1)
# Native local origin differs from the public web origin. Keep server restrictions intact.
# Multiplayer is explicitly disabled in this first native-only build.
marker = "function mpPanel8614(){if(mode!=='world')return;"
if source.count(marker) != 1:
    raise SystemExit("Multiplayer entry point changed. Review native offline policy before shipping.")
source = source.replace(marker, marker + "say('Multiplayer is unavailable in this offline iPhone build. Use the hosted web version for online play.');return;", 1)
engine.write_text(source, encoding="utf-8")
(output / "version.txt").write_text(version + "\n")
package = {
    "name": "riftbound-ios", "version": version, "private": True,
    "dependencies": {"@capacitor/core": "7.6.11", "@capacitor/ios": "7.6.11"},
    "devDependencies": {"@capacitor/cli": "7.6.11"}
}
(output / "package.json").write_text(json.dumps(package, indent=2) + "\n")
config = {
    "appId": "com.riftbound.ios", "appName": "Riftbound", "webDir": "www",
    "backgroundColor": "#080610",
    "server": {"hostname":"localhost","iosScheme":"capacitor"},
    "ios": {"contentInset": "never", "scrollEnabled": False,
            "preferredContentMode": "mobile", "allowsLinkPreview": False,
            "webContentsDebuggingEnabled": False, "backgroundColor": "#080610"}
}
(output / "capacitor.config.json").write_text(json.dumps(config, indent=2) + "\n")
commit = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip()
print(f"Riftbound {version}: {files:,} assets, {total/1048576:.1f} MiB from {commit}")
