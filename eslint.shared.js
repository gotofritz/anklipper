import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import ts from "typescript-eslint";

// The ESLint rules of every TypeScript project. What one project does
// differently goes in its eslint.config.js, between these two lists.

export const first = [
  { ignores: ["coverage/", "dist/", "node_modules/", ".claude/"] },
  js.configs.recommended,
  ...ts.configs.recommended,
];

// Last: turns off every rule Prettier already decides.
export const last = [prettier];
