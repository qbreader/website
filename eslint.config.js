import neostandard from 'neostandard';

export default [
  { ignores: ['**/*.min.js'] },
  ...neostandard({
    globals: ['bootstrap', 'React', 'ReactDOM'],
    semi: true
  }),
  {
    rules: {
      curly: ['error', 'all'],
      'no-restricted-properties': ['error', { property: 'innerText', message: 'Use textContent.' }],
      'no-restricted-syntax': ['error',
        { selector: 'MemberExpression > AwaitExpression.object', message: 'Name the awaited value first.' },
        { selector: 'ImportDeclaration > Literal[value=/^\\..*(?<!\\.js|\\.jsx|\\.json)$/]', message: 'Include the file extension.' }
      ]
    }
  },
  {
    files: ['shared/**'],
    ignores: ['shared/category-manager.js'],
    rules: {
      'no-restricted-globals': ['error', 'document', 'window'],
      'no-restricted-imports': ['error', 'fs', 'mongodb', 'path']
    }
  }
];
