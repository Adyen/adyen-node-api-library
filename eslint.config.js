const path = require("path");
const tsParser = require("@typescript-eslint/parser");
const tsPlugin = require("@typescript-eslint/eslint-plugin");
const unusedImports = require("eslint-plugin-unused-imports");
const nodeSecurity = require("eslint-plugin-node-security");

module.exports = [
  {
    ignores: ["examples/**"],
  },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "off",
    },
  },
  // Set up parser and plugins for all TS files
  {
    files: ["**/*.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2018,
        sourceType: "module",
        project: path.resolve(__dirname, "./tsconfig.json"),
        tsconfigRootDir: __dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      "unused-imports": unusedImports,
      "node-security": nodeSecurity.default ?? nodeSecurity,
    },
  },
  // Override for src/typings/**/*.ts — only unused-imports
  {
    files: ["src/typings/**/*.ts"],
    rules: {
      "unused-imports/no-unused-imports": "warn",
    },
  },
  // Default rule set for everything else
  {
    files: ["**/*.ts"],
    ignores: ["src/typings/**/*.ts"],
    rules: {
      quotes: ["error", "double"],
      semi: ["error", "always"],
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unsafe-function-type": "error",
      "@typescript-eslint/no-wrapper-object-types": "error",
      "unused-imports/no-unused-imports": "warn",
      "no-dupe-class-members": "off",

      // Nexo cloud-device crypto: these lock the choices src/security already
      // makes, so a future edit cannot quietly weaken them.
      "node-security/no-timing-unsafe-compare": "error",
      "node-security/no-weak-hash-algorithm": "error",
      "node-security/no-weak-cipher-algorithm": "error",
      "node-security/no-deprecated-cipher-method": "error",
      "node-security/no-ecb-mode": "error",
      "node-security/no-static-iv": "error",
      "node-security/no-math-random-crypto": "error",
      "node-security/no-insecure-rsa-padding": "error",
      "node-security/require-aead-tag-verification": "error",
      "node-security/no-dynamic-algorithm-selection": "error",
    },
  },
  // Test fixtures generate throwaway identifiers with Math.random(), which is
  // fine there and is not what no-math-random-crypto is aimed at. The last
  // matching config wins, so this has to sit after the general *.ts block.
  {
    files: ["src/__tests__/**/*.ts"],
    rules: {
      "node-security/no-math-random-crypto": "off",
    },
  },
];
