import svelte from "eslint-plugin-svelte";
import globals from "globals";
import ts from "typescript-eslint";

import autoImports from "./.wxt/eslint-auto-imports.mjs";
import svelteConfig from "./svelte.config.js";

// The ESLint settings of every browser extension made with WXT and Svelte. They
// go between the two lists of eslint.shared.js.

const PORTS =
  "The domain layer depends on ports, not on browser APIs. Inject an adapter.";
const NO_UI =
  "The domain layer must not depend on the UI framework. Keep Svelte in components.";

export const extension = [
  { ignores: [".output/", ".wxt/"] },
  ...svelte.configs.recommended,
  {
    // `browser`, `defineBackground`, `storage`, … are injected by WXT rather
    // than imported, so ESLint has to be told they exist.
    languageOptions: {
      globals: { ...globals.browser, ...globals.node, ...autoImports.globals },
    },
  },
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: {
      parserOptions: {
        parser: ts.parser,
        extraFileExtensions: [".svelte"],
        svelteConfig,
      },
    },
  },
];

// Ports and adapters: the domain layer talks to interfaces, never to the browser
// or to a UI framework. Each extension names the files of its own.
export const domain = (files) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          { name: "wxt/browser", message: PORTS },
          { name: "webextension-polyfill", message: PORTS },
          { name: "svelte", message: NO_UI },
        ],
        patterns: [{ group: ["*.svelte"], message: NO_UI }],
      },
    ],
  },
});
