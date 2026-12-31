import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/', '.astro/', '.verification/', 'ankit-dwivedi/', 'archive/']),
  { files: ['**/*.{js,mjs,ts,astro}'], extends: [js.configs.recommended] },
  { files: ['**/*.ts'], extends: [ts.configs.recommended] },
  ...astro.configs.recommended,
  {
    files: ['**/*.astro'],
    languageOptions: { parserOptions: { parser: ts.parser } },
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: String.raw`Literal[value=/[a-z]-\x5b[^\x5d]*[0-9](px|rem|em|ch|vw|vh)\b/]`,
          message: 'Use a theme token or spacing utility for this dimension.',
        },
      ],
    },
    plugins: { '@typescript-eslint': ts.plugin },
  },
  { files: ['src/**/*.ts', '*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: ['src/scripts/**/*.ts', '**/*.astro/*.{js,ts}'],
    languageOptions: { globals: globals.browser },
  },
);
