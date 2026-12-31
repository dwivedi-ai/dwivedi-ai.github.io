export default {
  rules: {
    'block-no-empty': true,
    'color-no-invalid-hex': true,
    'declaration-block-no-duplicate-properties': true,
    'declaration-block-no-duplicate-custom-properties': true,
    'declaration-property-value-disallowed-list': {
      '/.*/': [String.raw`/[-.0-9]+(?:px|rem|em|ch|vw|vh)\b/`],
    },
  },
  overrides: [
    {
      files: ['src/styles/theme.css'],
      rules: { 'declaration-property-value-disallowed-list': null },
    },
  ],
};
