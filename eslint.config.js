import importX from 'eslint-plugin-import-x';
import neostandard from 'neostandard';

export default [
  { ignores: ['**/*.min.js'] },
  ...neostandard({
    globals: ['bootstrap', 'React', 'ReactDOM'],
    semi: true
  }),
  {
    plugins: { 'import-x': importX },
    rules: {
      curly: ['error', 'all'],
      'import-x/order': ['error', {
        groups: [['parent', 'sibling', 'index'], ['builtin', 'external', 'unknown']],
        'newlines-between': 'always'
      }],
      'no-restricted-properties': ['error', { property: 'innerText', message: 'Use textContent.' }],
      'no-restricted-syntax': ['error',
        { selector: 'MemberExpression > AwaitExpression.object', message: 'Name the awaited value first.' },
        { selector: 'ImportDeclaration > Literal[value=/^\\..*(?<!\\.js|\\.jsx|\\.json)$/]', message: 'Include the file extension.' }
      ]
    }
  },
  // ssi/head.html pins the hash of docs/global.js, so --fix must not add braces to it
  { files: ['docs/global.js'], rules: { curly: 'off' } },
  {
    files: ['shared/**'],
    ignores: ['shared/category-manager.js'],
    rules: {
      'no-restricted-globals': ['error', 'document', 'window'],
      'no-restricted-imports': ['error', 'fs', 'mongodb', 'path']
    }
  }
];
