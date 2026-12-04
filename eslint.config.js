const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");
module.exports = defineConfig([
  expo,
  {
    ignores: [
      "dist/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    files: ["scripts/*.cjs"],
    languageOptions: { globals: { __dirname: "readonly", Buffer: "readonly" } },
  },
  {
    files: ["tests/setup.ts"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
]);
