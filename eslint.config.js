import neostandard from 'neostandard';

export default [
  { ignores: ['**/*.min.js'] },
  ...neostandard({
    globals: ['bootstrap', 'React', 'ReactDOM'],
    semi: true
  })
];
