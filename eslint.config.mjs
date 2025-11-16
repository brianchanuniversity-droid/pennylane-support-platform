import eslintPluginReact from "eslint-plugin-react";
import eslintPluginReactHooks from "eslint-plugin-react-hooks";
import eslintPluginImport from "eslint-plugin-import";
import eslintPluginJsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";
import pluginNext from "@next/eslint-plugin-next";

export default [
  {
    ignores: ["**/node_modules/**", "**/.next/**", "**/dist/**", "**/coverage/**"],
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      react: eslintPluginReact,
      "react-hooks": eslintPluginReactHooks,
      import: eslintPluginImport,
      "jsx-a11y": eslintPluginJsxA11y,
      "@next/next": pluginNext,
    },
    rules: {
      ...tseslint.configs.strictTypeChecked.rules,
      ...eslintPluginReact.configs.recommended.rules,
      ...eslintPluginReactHooks.configs.recommended.rules,
      ...eslintPluginImport.configs.recommended.rules,
      ...eslintPluginJsxA11y.configs.recommended.rules,
      ...pluginNext.configs.recommended.rules,
      "@typescript-eslint/consistent-type-imports": "off",
      "react/react-in-jsx-scope": "off",
      "react-hooks/purity": "off",
      "import/order": "off",
    },
    settings: {
      react: {
        version: "detect",
      },
      "import/resolver": {
        typescript: {
          project: "./tsconfig.json",
        },
      },
    },
  },
];


