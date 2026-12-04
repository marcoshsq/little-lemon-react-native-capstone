# Little Lemon

A mobile restaurant menu and profile application built with **Expo and React Native**, for the final capstone of the Meta React Native Developer Professional Certificate on Coursera.

**Coursera submission repository:** [marcoshsq/little-lemon-react-native-capstone](https://github.com/marcoshsq/little-lemon-react-native-capstone) · [Automated checks](https://github.com/marcoshsq/little-lemon-react-native-capstone/actions)

Little Lemon brings a family-owned Mediterranean restaurant in Chicago to your phone: complete a short onboarding form, explore the menu, and personalize your profile. It runs entirely on the device and needs no API key, backend, subscription, or paid service.

## Features

- **Onboarding:** restaurant introduction, logo, first name and email validation, disabled Next until valid, and persisted completion through a valid profile record.
- **Menu:** clickable profile avatar, restaurant hero, bundled food images, six dishes across Starters, Mains, Desserts and Drinks, prices, descriptions, case-insensitive search and multiple category filters.
- **Offline support:** native SQLite menu cache with parameterized writes and transactions; bundled menu, images, fonts and icons. A cache failure displays the bundled catalog with a warning and Retry. Web reads the same bundled catalog directly.
- **Profile:** editable first/last name, email and optional phone; choose/change/remove a picture using Expo ImagePicker; initials when no picture is set; four saved email notification preferences.
- **Reliable editing:** a draft is separate from the saved profile; Save commits only valid data; Discard resets all unsaved fields, photo and preferences; leaving with unsaved changes asks for confirmation.
- **Logout:** confirms intent, removes the complete profile record (including the photo and preferences), resets navigation to onboarding, and cannot return to the old profile through Back.
- **Recovery:** storage read/write failures are visible; failed saves preserve the draft; failed logout preserves the session; corrupt profile storage offers Retry or explicit reset.
- **Accessible layout:** safe areas, scrolling forms, visible field labels/errors, semantic controls, selected states, at least 48-unit button targets, responsive wrapping and reduced-motion-friendly transitions.

This is a local profile experience, not account authentication. Preferences are stored settings; no email, password change, order, checkout, payment or newsletter service is implemented.

## Screenshots

Actual screenshots from the running Expo web companion at a mobile viewport, using fictional test data. They are not native-device screenshots.

| Onboarding | Home | Profile |
| --- | --- | --- |
| ![Onboarding](docs/screenshots/onboarding.png) | ![Menu](docs/screenshots/home.png) | ![Profile](docs/screenshots/profile.png) |

![Notification preferences and profile actions](docs/screenshots/profile-preferences.png)

Additional small-phone, landscape and tablet captures are in [docs/screenshots](docs/screenshots).

## Wireframe

An original grayscale wireframe covers all three screens. Home explicitly labels **Header**, **Hero Section**, **Menu Breakdown** and **Food Menu List**. The Figma file contains editable text, frames, and instances of reusable input/button/menu-item components.

- [Editable SVG](docs/wireframe.svg) — text is preserved, not converted to outlines. Install Karla locally for matching text metrics in an SVG editor.
- [JPG export](docs/wireframe.jpg).
- [Editable Figma design](https://www.figma.com/design/9Ms6iJZpad68IIbYpWfAwB/Little-Lemon-Capstone-Wireframes?node-id=2-13).

![Original low-fidelity wireframes](docs/wireframe.jpg)

No reference images were attached to the project request. The implementation uses the supplied brand specifications and an original layout. The lemon/wordmark is an educational recreation, not a supplied official logo master.

## Visual identity

Theme tokens live in `src/theme.ts`:

| Role | Color |
| --- | --- |
| Primary green | `#495E57` |
| Primary yellow | `#F4CE14` |
| Secondary peach | `#EE9972` |
| Secondary cream | `#FBDABB` |
| Light surface | `#EDEFEE` |
| Text | `#333333` |

**Markazi Text** is used for display headings; **Karla Regular/Bold** is used for body text, labels and controls. Font files are bundled through Expo Google Fonts, so running the app does not contact Google Fonts. The app deliberately uses a light theme.

## Technology stack

| Technology | Pinned version / role |
| --- | --- |
| Expo | 54.0.38 / managed workflow |
| React Native / React | 0.81.5 / 19.1.0 |
| TypeScript | 5.9.3 / strict checks |
| React Navigation | native 7.5.2; native-stack 7.21.1 |
| AsyncStorage | 2.2.0 / versioned local profile |
| Expo SQLite | 16.0.10 / mobile menu cache |
| Expo ImagePicker | 17.0.11 / system photo picker |
| Expo Font / Google Fonts | bundled Markazi Text and Karla |
| Expo Vector Icons | Feather icons |
| Jest / React Native Testing Library | unit and component tests |
| Playwright | browser end-to-end verification |

Exact dependency versions, sources and integrity hashes are recorded in `package-lock.json`. See [DEPENDENCIES.md](docs/DEPENDENCIES.md) for the focused security overrides and Metro compatibility patch.

## Installation

Prerequisites: **Node.js 24 LTS** (validated with 24.18.0), npm, and Git. For the complete test suite, Node 24 supplies the SQLite engine used by the SQL integration tests. A native device or simulator is needed for mobile runtime verification.

```sh
git clone https://github.com/marcoshsq/little-lemon-react-native-capstone.git
cd little-lemon-react-native-capstone
npm ci
npm run setup
```

If using the supplied ZIP, extract it and run the last two commands inside the project folder.

**Run setup after every clean dependency installation.** It applies an explicit, idempotent, one-call-site Metro patch so the security-updated image-size v2 can accept Metro's path input. It fails visibly if the upstream source changes. Dependency lifecycle scripts are disabled by the project's `.npmrc`; this setup script is local, readable and run explicitly. No environment variables or secrets are required.

## Run with Expo

```sh
npm start
```

Scan the QR code with an **Expo Go build compatible with SDK 54**. If the current store version no longer supports SDK 54, use the matching Expo Go release where available, a simulator, or a compatible development build. See [Expo Go releases](https://expo.dev/go?sdkVersion=54&platform=android&device=true). Physical iOS installations are constrained by the Expo Go version distributed by Apple.

```sh
npm run android  # Android device/emulator, with Android SDK/adb installed
npm run ios      # iOS simulator on macOS with Xcode installed
npm run web      # browser companion
```

Keep the phone and development computer on the same network for the default LAN connection. First-time installation needs internet; the running app's data, images, fonts and profile features work without a menu server. Expo's development bundle must already be loaded on the device before disconnecting from the development server.

For a local production web preview:

```sh
npm run export:web
node scripts/serve-web.cjs
```

Open `http://127.0.0.1:4173`. The verification server listens only on loopback and is not a production hosting server.

## Project structure

```text
App.tsx                      Font loading, hydration and conditional stack navigation
index.ts                     Expo entry point
app.json                     Expo and photo-picker configuration
assets/                      Optimized images, recreated logo and app icon
src/
  components/                Reusable UI, hero and confirmation dialog
  context/                   Profile state and persistence coordination
  data/                      Bundled menu and local image references
  screens/                   Onboarding, Home, Profile
  services/                  Profile storage; native/web menu stores
  utils/                     Validation, normalization and menu filtering
  theme.ts                   Colors, fonts, spacing and radii
  types.ts                   Profile, menu and navigation types
tests/                       Validation, storage, context, SQLite and screen tests
e2e/                         Browser flows, recovery and viewport checks
scripts/                     Explicit Metro patch, local web server, asset tooling
docs/                        Wireframes, screenshots, provenance and verification
.github/workflows/checks.yml  Repeatable quality checks
```

## Persistence and validation

One AsyncStorage key, `@little-lemon/profile:v1`, stores a versioned record with all profile fields, an optional avatar data URI, and preferences. A valid record represents completed onboarding; there is no separate completion flag that can drift out of sync. The initial navigation tree is not rendered until hydration completes. Successful logout removes this key, while preserving the nonpersonal menu cache.

Names accept international letters and reject numbers, control characters and angle brackets. First name is required; last name and phone are optional. Email must have a plausible address format. Phone accepts 7–15 digits with normal formatting. These are client-side checks, not email or telephone ownership verification.

The picker accepts JPEG, PNG and WebP. Images are requested with square cropping where supported and lower JPEG quality. Avatar data is saved inside the profile record (rather than a temporary picker path) to survive restarts. Images over roughly 2 MB are rejected with an inline message. Web uses its file chooser and does not offer the native crop UI.

SQLite stores only public menu content and is populated transactionally from the bundled catalog. Search filters the small catalog in memory. The web companion intentionally bypasses the native SQLite bridge; native SQL is additionally exercised against Node's actual SQLite engine in tests. No remote menu fetching is required or configured.

AsyncStorage is local, unencrypted application storage. The app does not collect passwords, tokens or payment information. Avoid entering sensitive information in an educational demo. Logging out removes the app's saved profile; it is not a forensic erasure guarantee for operating-system backups.

## Testing

```sh
npm run typecheck
npm run lint
npm test
npx expo install --check
npx expo-doctor@1.21.9
npm audit
```

Browser checks:

```sh
npm run export:web
npx playwright install chromium
npm run test:e2e
```

If Chromium is already installed in a managed environment, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path; otherwise leave it unset. Playwright runs headless and starts/stops the local server. Screenshots are regenerated in `docs/screenshots` with fictional example data.

Mobile JavaScript compilation (not native app compilation or device execution):

```sh
npx expo export --platform android --platform ios --output-dir dist-native
```

If you use this optional export location, keep `dist-native/` out of Git. See [VERIFICATION.md](docs/VERIFICATION.md) for the actual results and remaining manual device checks.

## Coursera grading rubric compliance checklist

This maps every requirement in the supplied brief and the expected capstone workflow to implementation and evidence. The exact live Coursera peer-review form was not supplied and may differ. A grade or complete official rubric match is **not guaranteed**.

| Requirement | Implementation and evidence | Status |
| --- | --- | --- |
| Restaurant branding, intro, logo | Theme, bundled fonts, Hero and Logo; screenshot review | Implemented; logo master/reference images not supplied |
| Onboarding first name and email | `OnboardingScreen`; validation and screen tests | Verified |
| Next disabled until valid | Button disabled semantics; unit and browser tests | Verified |
| Persist onboarding and user data | Versioned profile; storage/context tests; reload flow | Verified on browser and adapters |
| Stack and initial-screen restoration | Conditional native stack after hydration; browser reload | Verified on browser; native gesture check pending |
| Home logo and clickable avatar | Home header; browser flow | Verified |
| Name, location, description, hero image, search | Hero/Home; captured screens and search tests | Verified |
| Starters, Mains, Desserts, Drinks | Multi-select buttons and bundled catalog | Verified |
| Scrollable food menu with name, description, price, image | FlatList and MenuRow; real screen capture | Verified |
| Search and category filtering | Case-insensitive name/description search; category OR + search AND | Verified |
| Loading, empty, error, retry and fallback | Menu loading; clear filters; cache failure with local catalog | Verified with component tests and browser empty flow |
| SQLite native menu storage | Transactional repository with bound parameters | SQL verified on real SQLite through adapter; Expo bridge pending device check |
| Profile prefilled from onboarding | Profile context and profile screen | Verified |
| Edit first/last name, email, phone | Validation, screen tests and browser persistence | Verified |
| Choose/change/remove profile photo | Expo ImagePicker; persisted data URI | Mocked native picker + real browser file chooser verified; native picker pending |
| Four notification preferences | Order statuses, password changes, special offers, newsletters | Stored/toggled and restored; no email service |
| Save and Discard | Draft state, validation, failure retention | Verified |
| Logout clears profile and returns to onboarding | Key removal and conditional navigation | Verified in browser/context/storage tests |
| Back navigation and unsaved edits | Back control and `usePreventRemove` confirmation | Browser verified; hardware/swipe behavior pending |
| Original three-screen wireframe | Figma editable layers plus SVG/JPG in docs | Created, exported and visually inspected |
| Reusable components and centralized theme | `src/components`, `theme.ts`, typed services | Implemented; typecheck/lint |
| Compatible dependencies, no paid service/credentials | Expo checks, lockfile, local-only app | Verified by available tooling |
| Locally available menu fallback | Static catalog, local photos/fonts | Verified |
| Tests, documentation and screenshots | Jest, Playwright, README and verification report | Delivered |
| GitHub readiness | Public submission repository, main branch, ignore rules, lockfile and CI | Repository linked above; check Actions for hosted results |

## GitHub and Coursera submission

Use this public repository URL in the Coursera capstone submission form:

```text
https://github.com/marcoshsq/little-lemon-react-native-capstone
```

The project uses the `main` branch. The README, screenshots, wireframes and verification report are included in the repository. Open the Actions tab to inspect the hosted checks. Submitting this link to Coursera and completing any additional peer-review fields remain the learner's responsibility.

For future updates from the project checkout:

```sh
git add .
git commit -m "Update Little Lemon capstone"
git push -u origin main
```

The ignore rules exclude dependencies, build output, test traces, local Expo state and `.env` files. Source code is MIT licensed; third-party photographs, fonts, icons and Little Lemon branding retain their own rights. Read [ASSETS.md](docs/ASSETS.md) before reusing the sample imagery outside this educational project.

## Limitations

- No Android/iOS device or emulator was available for runtime testing. Native SQLite integration, system permission flows, image cropping, OS back gestures, keyboard avoidance, screen readers and largest system font settings still need the manual checks documented in `docs/VERIFICATION.md`.
- Screenshots and full-flow interaction tests use the web companion; they are not proof of native OS behavior.
- The exact Coursera grading form and reference attachments were unavailable. The app uses an educational logo recreation and representative menu photos.
- Profiles remain on the current device; there is no account server, cross-device sync, email delivery or real ordering system.
- Expo SDK 54 requires a compatible Expo Go or development build. Current app-store Expo Go versions may target a newer SDK.

## Credits

Little Lemon is the fictional restaurant used in Meta's Coursera coursework. This is an independent educational implementation, not a commercial restaurant service or an official Meta application. Asset sources and licenses are documented in [ASSETS.md](docs/ASSETS.md).
