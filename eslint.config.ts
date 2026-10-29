import eslint from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettierConfig from 'eslint-config-prettier';
import importHelpers from 'eslint-plugin-import-helpers';
import prettier from 'eslint-plugin-prettier';
import unusedImports from 'eslint-plugin-unused-imports';

const config = [
  {
    ignores: [
      'node_modules',
      '.next/**',
      'out/**',
      'build/**',
      '.data/**',
      '.agents/**',
      '.claude/**',
      '.cursor/**',
    ],
  },
  eslint.configs.recommended,
  ...nextVitals,
  ...nextTs,
  {
    files: ['**/*.ts', '**/*.tsx'],
    plugins: {
      'import-helpers': importHelpers,
      'unused-imports': unusedImports,
      prettier,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          disallowTypeAnnotations: true,
          fixStyle: 'inline-type-imports',
          prefer: 'type-imports',
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',

      'import/no-duplicates': 'error',
      'unused-imports/no-unused-imports': 'error',
      'import-helpers/order-imports': [
        'error',
        {
          newlinesBetween: 'always',
          groups: [
            '/^node:/',
            'module',
            '/^@//',
            ['parent', 'sibling', 'index'],
          ],
          alphabetize: {
            ignoreCase: true,
            order: 'asc',
          },
        },
      ],

      'prettier/prettier': ['error', {}, { usePrettierrc: true }],

      'curly': ['error', 'multi-line'],
      'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
      'no-useless-return': 'error',
      'no-unused-vars': 'off',
      'no-useless-rename': 'error',
      'no-debugger': 'error',
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': ['error', 'always'],
      'eqeqeq': ['error', 'always', { null: 'ignore' }],
    },
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['**/opengraph-image.tsx', '**/twitter-image.tsx', '**/icon.tsx'],
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
  prettierConfig,
];

export default config;
