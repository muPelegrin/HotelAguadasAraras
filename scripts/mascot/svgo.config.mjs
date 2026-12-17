/** Otimização do SVG da arara: mantém os ids e grupos que o componente anima. */
const config = {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    { name: 'preset-default', params: { overrides: { cleanupIds: false, convertShapeToPath: false, collapseGroups: false, moveGroupAttrsToElems: false, removeHiddenElems: false } } },
  ],
};

export default config;
