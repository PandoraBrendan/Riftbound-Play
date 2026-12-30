# Taurewild accounts / cloud saves - engineering stage
**Not a live account service or a published privacy policy.** Real sign-in, cloud collection, and customer accounts are disabled. Existing local save slots, recoveries, guest play and offline experience remain unchanged. No OAuth secrets, Firebase Admin credentials, real player data, payment account, or API token belongs in this repository.

## Current foundation
- Optional account screen in title Options. It clearly reports that online accounts are not enabled.
- Three independent slots; explicit linking; local-first save commit; automatic uploads throttled to at least two minutes and only after opt-in, reauthentication, and an existing link.
- SHA-256 local link digests, saved expedition lineage, revision compare-and-swap, verified recovery before replacing a local checkpoint, conflict resolution that keeps the other version in an unused slot, and no automatic overwrite of divergent saves.
- Local guest data never uploads. Sign-out and cloud deletion do not silently erase local expeditions. Device metadata stores only hashed owner IDs, slot revision, checksum and lineage (no provider passwords or refresh tokens).
- Account transport supports Google and Apple via supported browser OAuth, but native WebViews and TV remain off until native system-browser / phone pairing and session storage are securely built and tested.
- Current production config gates (enabled, backendReady, legalReady, appleDeletionReady) are all false. There is no Firebase SDK or App Check network load on guest startup.
- The separate Firebase project is provisioned on Spark ($0), without Analytics, Gemini setup, scheduled backups or billing, in standard Firestore London (europe-west2). Database is empty and currently **deny all**. Staged repository rules are NOT deployed.
- Legal/data disclosures for the existing offline Android app remain unchanged.

## Verification as of 2026-12-30
- 55 pure client coordinator assertions.
- 96 exact-source original provider adapter checks and 102 Render-compatible adapter checks.
- 51 exact-source backend simulation checks.
- 34 real local Firestore rules-emulator assertions (Firebase CLI 15.40.0, Java 21, separate demo project, localhost). Real provider login, live backend, actual Android/Apple/Fire TV pairing and account deletion are not verified.
- Disabled guest title/menu and original local-save entry-point fixture passed: three slots, no network, no new local storage metadata or sync timers.
- Existing save format validation is reused, including size, species and pending-trade safeguards. Oversize or unsupported saves stay local; nothing deletes or truncates the primary save.

## Required launch gates (not legal advice)
1. Verify an approved no-cost trusted backend, or obtain separate explicit approval before switching to a chargeable service. Spark does not deploy managed Cloud Functions; a free Render-compatible alternative is under development. No payment arrangement has been enabled. Keep real sign-ins disabled until this gate passes.
2. Deploy and test account deletion (all cloud save contents, account identity, sessions, Apple token revocation, and retry/fencing) and an accessible external deletion-request route, with actual provider tests. Backups/temporary deletion markers must have accurate disclosed retention. No real user data in tests.
3. Complete a data inventory, UK GDPR DPIA/Children's Code assessment, ICO registration-fee assessment, processor/transfer review, and appropriate age safeguards; pilot adult-only online accounts only if reviewed. Guest gameplay retains existing 13+ audience choice. An age gate alone is not a legal determination or substitute for appropriate child safeguards.
4. Publish a reviewed accurate privacy notice and update Google Play Data safety and Apple App Privacy disclosures before any account collection. Keep analytics and advertising tracking off. Only collect essential account identity and chosen gameplay save data. Explicitly disclose local device persistence, signout, recovery, deletion, service providers, retention, lawful basis, rights and contact. App store ratings alone do not resolve child-data duties.
5. Native Android/iOS login must use approved system/native login, not an embedded WebView. TV phone pairing needs a trusted service, one-use random code, short expiry, rate limit, confirmation, and device token secured by OS. Never pass credentials/saves in URL.
6. Apple Developer membership and Sign in with Apple configuration may require a paid subscription; obtain explicit approval separately. Google and Apple accounts must not be automatically merged based on email.
7. Test account switching, offline/save conflicts, unsupported saves, fresh install and restores of all three slots, manual device loss, deletion/revocation, no network before player opt-in, and physical Android/iPhone/Fire TV. Keep cloud launch switches off until all relevant gates pass.

Primary references:
- [Firebase pricing](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Firebase security checklist](https://firebase.google.com/support/guides/security-checklist)
- [Google Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Google Play user data](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google OAuth policies](https://developers.google.com/identity/protocols/oauth2/policies)
- [Apple App Review guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Apple account deletion](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/)
- [ICO Children's Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/introduction-to-the-childrens-code)
- [ICO fee assessment](https://ico.org.uk/for-organisations/data-protection-fee/data-protection-fee-self-assessment/)
