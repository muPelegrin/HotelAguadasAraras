export default {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    { name: 'preset-default', params: { overrides: { cleanupIds: false, convertShapeToPath: false, collapseGroups: false, moveGroupAttrsToElems: false, removeHiddenElems: false } } },
  ],
};
