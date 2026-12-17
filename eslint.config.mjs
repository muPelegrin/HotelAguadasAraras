import next from 'eslint-config-next';

export default [
  { ignores: ['out/**', '.next/**', 'node_modules/**', 'public/**', 'test-results/**'] },
  ...next,
];
