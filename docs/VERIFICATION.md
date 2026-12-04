# Verification report

Verified on **2026-12-04** with Windows, Node.js 24.18.0 and npm 11.16.0. No native device, Android SDK/adb, Java toolchain or macOS/iOS simulator was available in the inspected command inventory.

## Results

| Check | Observed result |
| --- | --- |
| `npm run typecheck` | Passed, strict TypeScript including tests |
| `npm run lint` | Passed, no errors or warnings |
| `npm test` | 57 tests passed across 6 suites |
| `npm run test:e2e` | 3 full browser scenarios passed; Chromium headless |
| `npx expo install --check` | Dependencies up to date |
| `expo-doctor` 1.21.9 | 18/18 checks passed |
| `npm audit` | 0 known vulnerabilities in the final dependency tree |
| Web production export | Passed |
| Android JavaScript/Hermes export | Passed |
| iOS JavaScript/Hermes export | Passed |
| Wireframe | Figma layers visually inspected; SVG and JPG exported; SVG has 58 editable text elements |
| Screen review | Onboarding, home, profile, profile preferences, 375px phone, 844px landscape and 768px tablet inspected |

The local Jest run used `--cacheDirectory ../../work/jest-cache` because the execution sandbox restricts the normal OS temp directory. Metro/browser tooling required local execution access for caches and child processes. No security controls were disabled. Bundling after the security overrides uses the explicit Metro compatibility patch described in `DEPENDENCIES.md`.

## Test evidence by feature

- **Validation:** Unicode names, required fields, malformed emails, optional formatted phones, normalization and immutable preferences.
- **Storage:** versioned profile/notifications/photo round trip, malformed state, failed writes, failed logout, profile deletion and preservation of unrelated storage.
- **Context:** initial hydration, restoration in a new provider, failed-save/logout state preservation, explicit corrupt-state reset.
- **SQLite:** the production repository creates/seeds/queries a real Node SQLite database through an Expo-shaped adapter; open/write failure propagation and connection cleanup are tested. This checks actual SQL, not the Expo native bridge.
- **Screens:** Next enablement, onboarding save failure with retained input, profile field/preference save, discard, mocked photo selection/cancel/error/removal, confirmed logout, menu loading, combined search/category filters, empty reset, avatar navigation, cache failure/fallback and retry.
- **Browser flow 1:** fresh onboarding, category + search filtering, empty state, profile edits/discard/save, switch persistence, reload, real file chooser, photo persistence/removal, unsaved-back cancel/discard, confirmed logout, storage deletion and onboarding after another reload. No browser page exceptions were observed in this flow.
- **Browser flow 2:** real screen captures at 390×844, reduced motion enabled, 375×812, 844×390 landscape and 768×1024 layouts; no document-level horizontal overflow detected.
- **Browser flow 3:** corrupt saved profile recovery and explicit reset.

Browser coverage uses the platform-specific web menu implementation. It does not exercise Expo SQLite on a phone. Native photo selection is mocked in component tests, while the browser file chooser is real.

## Visual and accessibility review

The specified palette and bundled Markazi/Karla fonts are used. Normal text uses green/ink/muted colors on white, white on green, and ink on yellow; disabled controls intentionally use reduced emphasis. Fields have persistent labels and inline errors; meaningful images have labels; icon controls and category selection have semantic states. Buttons have a 48-unit minimum target, and switches have expanded native hit areas. Forms and lists scroll; content uses safe areas and a 640-unit maximum width. The hero switches to a vertical arrangement on very narrow screens or larger native font scales. Navigation animations are disabled, including modal confirmation animations, so no motion is required to understand a transition.

This is not an accessibility certification. VoiceOver/TalkBack, native Dynamic Type extremes, hardware keyboards and all native touch targets have not been measured on a device. Dark mode is intentionally not implemented; Expo is configured for the light theme.

## Manual device acceptance checklist

These are **pending**, not completed:

- [ ] Install/open with a compatible Expo SDK 54 client on Android and iOS.
- [ ] Complete onboarding; force-close/relaunch; verify Home and the original data.
- [ ] Open Profile; edit each field and all four preferences; save; force-close/relaunch; verify values.
- [ ] Select a photo in the native library, crop it where available, save and force-close/relaunch. Change/remove it and repeat. Try cancellation, permission denial, HEIC conversion and an oversized image.
- [ ] Check native SQLite creation/cache and restart behavior. Simulate unavailable storage and confirm local menu + Retry.
- [ ] Check Android hardware Back and iOS swipe-back with clean and dirty profile drafts.
- [ ] Check both keyboards, focused-input visibility, device safe areas, largest text settings, portrait and landscape.
- [ ] Check labels/focus order and modal navigation with TalkBack and VoiceOver.
- [ ] Log out, force-close/relaunch, and confirm all profile fields/photo/preferences are gone and Back cannot expose the old session.

## Grading and distribution limits

Every requirement supplied in the project request is mapped in the README rubric checklist. The current Coursera peer-review form and reference images were not provided, so exact official grading alignment remains unverified. The logo is an educational recreation and the dessert photo is representative. The public submission repository is [marcoshsq/little-lemon-react-native-capstone](https://github.com/marcoshsq/little-lemon-react-native-capstone), on `main`. The results above describe local verification; hosted workflow results are available separately in the repository's Actions tab.
