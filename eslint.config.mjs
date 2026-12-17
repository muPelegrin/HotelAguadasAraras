import next from 'eslint-config-next';

const config = [
  { ignores: ['out/**', '.next/**', 'node_modules/**', 'public/**', 'test-results/**'] },
  ...next,
];

export default config;
