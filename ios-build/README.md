# Riftbound — unsigned iPhone beta

The workflow builds an offline iOS app from the same game revision as the browser release. It uses a pinned Capacitor runtime, bundles all tracked game assets, sets the existing Riftbound icon, locks iPhone orientation to landscape, and compiles for an actual ARM64 iPhone.

The GitHub Actions workflow uploads an unsigned IPA and build information. Download the artifact ZIP from the successful run and unzip it. Sign and install the IPA using AltStore Classic on your iPhone and AltServer on Windows. This workflow does not request or store your Apple ID, password, signing certificate or provisioning profile. Use the same signing identity and keep the app installed for future updates; refresh before expiry according to AltStore instructions.

Initial beta restrictions: single-player offline only; existing Safari shortcut saves live in a different storage origin and are not copied. Do **not** delete the Safari shortcut or its data.

To request another build, open Actions → Riftbound iOS offline beta → Run workflow. iPhone builds are manual for now while development focuses on the browser game; normal web releases do not trigger an iOS build. Artifacts expire after two days; a new run regenerates one. The web and Fire TV builds are unchanged by this workflow.

Official Windows setup: https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows
