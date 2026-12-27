// The lint half of the style check (`npm run style`). The kit's folders are in the kit's style and
// are left out, as .prettierignore and .flake8 leave them out; an editor's extension may also write
// scripts of its own under .github/ that git ignores and ESLint would not.
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

export default defineConfig([
  globalIgnores([".claude/", ".github/", "dashboard/", "docs/", "site/", "specs/", "tooling/"]),
  js.configs.recommended,
  { files: ["app/**/*.js"], languageOptions: { globals: globals.browser } },
  { files: ["sw.js"], languageOptions: { globals: globals.serviceworker } },
  {
    files: ["tests/**/*.js", "scripts/**/*.js", "app/check-words.js", "eslint.config.js"],
    languageOptions: { globals: globals.node },
  },
]);
