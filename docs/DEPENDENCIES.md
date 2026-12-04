# Dependency provenance and security

Checked 2026-12-04. Packages are scoped to this project. No global installation, account authentication, paid plan, cloud service, credentials or dependency lifecycle scripts were required.

## Sources

| Packages | Maintainer/source |
| --- | --- |
| expo, expo-asset, expo-font, expo-sqlite, expo-image-picker, expo-status-bar, jest-expo, eslint-config-expo | [Expo](https://github.com/expo/expo) |
| @expo-google-fonts/karla, @expo-google-fonts/markazi-text | [Expo Google Fonts](https://github.com/expo/google-fonts) |
| @expo/vector-icons | [Expo Vector Icons](https://github.com/expo/vector-icons) |
| react, react-dom, react-test-renderer | [React](https://github.com/facebook/react) |
| react-native | [React Native](https://github.com/facebook/react-native) |
| @react-navigation/native, native-stack | [React Navigation](https://github.com/react-navigation/react-navigation) |
| AsyncStorage | [React Native Async Storage](https://github.com/react-native-async-storage/async-storage) |
| safe-area-context, screens | [App & Flow](https://github.com/AppAndFlow/react-native-safe-area-context), [Software Mansion](https://github.com/software-mansion/react-native-screens) |
| TypeScript, Playwright | [Microsoft](https://github.com/microsoft) |
| Jest, React Native Testing Library | [Jest](https://github.com/jestjs/jest), [Callstack](https://github.com/callstack/react-native-testing-library) |
| ESLint, Prettier | [ESLint](https://github.com/eslint/eslint), [Prettier](https://github.com/prettier/prettier) |
| sharp (development asset tooling) | [Lovell Fuller](https://github.com/lovell/sharp) |

All exact installed versions, registry tarball URLs and integrity hashes are in `package-lock.json`. npm registry releases were used, not Git checkouts; upstream source commits were not independently pinned. Declaration packages retain their package metadata provenance. Expo Doctor 1.21.9 was executed from the official npm package for verification and is not an application dependency.

## Security overrides

The initial Expo SDK 54 dependency tree reported advisories. Execution of affected tools was paused, affected transitive packages were upgraded, and build/test checks were then run. The final npm audit reports zero known vulnerabilities at verification time. Audit results are time-sensitive and do not guarantee security.

Pinned overrides:

- `postcss` 8.5.34
- `tar` 8.1.2
- `minimatch` 11.0.10
- `glob@13.0.7` replaced with 15.0.0
- `image-size` 2.3.0

Some overrides cross a major-version boundary. Web/Android/iOS bundling, Expo checks, typecheck, lint and the test suites cover the tools exercised here; they do not certify every unused Expo CLI command.

## Explicit Metro patch

Metro 0.83 expects image-size v1's path-string input in `getAssetData`. Patched image-size v2 accepts image bytes. `scripts/patch-metro.cjs` changes that single call to read a path into a Buffer first. Other asset behavior is unchanged.

Run `npm run setup` after `npm ci`. The script is idempotent and checks the expected source text before editing. It stops if a future Metro version changes the call site. The patch is deliberately explicit rather than an unreviewed postinstall. Do not remove the image-size override to work around a build error.

The sharp binary shipped as an optional platform package worked with lifecycle scripts disabled. Its build script was inspected and was not run. Microsoft Defender command-line scanning was not available through the current PowerShell tool inventory; no antivirus settings were changed.
