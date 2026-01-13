import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default [
    js.configs.recommended,
    ...tseslint.configs.recommended,
    prettier,
    {
        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.es2021
            }
        },
        files: ["src/**/*.ts", "tests/**/*.ts"],
        ignores: ["dist/**", "node_modules/**"],
    },
];
