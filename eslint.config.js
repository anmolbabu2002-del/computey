// Only rules that catch real crashes; style is up to you.
const hooks = require('eslint-plugin-react-hooks');
module.exports = [{
  files: ['src/**/*.{ts,tsx}', 'App.tsx'],
  languageOptions: { parser: require('@typescript-eslint/parser'), parserOptions: { ecmaFeatures: { jsx: true } } },
  linterOptions: { reportUnusedDisableDirectives: false },
  plugins: { 'react-hooks': hooks },
  rules: { 'react-hooks/rules-of-hooks': 'error', 'no-dupe-keys': 'error', 'no-dupe-else-if': 'error', 'no-unreachable': 'error', 'no-self-assign': 'error', 'no-unsafe-finally': 'error', 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-cond-assign': 'error', 'no-constant-condition': ['error', { checkLoops: false }], 'use-isnan': 'error', 'valid-typeof': 'error', 'no-compare-neg-zero': 'error', 'no-sparse-arrays': 'error', 'no-loss-of-precision': 'error', 'no-unused-expressions': 'off' },
}];
