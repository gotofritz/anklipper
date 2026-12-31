// The rules are in the shared files. What is only for this repository goes
// before ...last, which turns off what Prettier decides.
import { domain, extension } from "./eslint.extension.js";
import { first, last } from "./eslint.shared.js";

export default [
  ...first,
  ...extension,
  // `src/platform/` is not here: it is the adapter layer, and the only place that
  // reaches `browser.*`. `src/anki/` is an adapter too, but its outside edge is
  // `fetch`, and what it needs from the browser is injected.
  domain([
    "src/anki/**/*.ts",
    "src/core/**/*.ts",
    "src/lib/**/*.ts",
    "src/manifest/**/*.ts",
    "src/messaging/**/*.ts",
  ]),
  ...last,
];
