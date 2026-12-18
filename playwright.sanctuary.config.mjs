import base from './playwright.config.mjs';

export default {
  ...base,
  testMatch: ['foobow.water.spec.mjs'],
  outputDir: 'test-results-sanctuary',
};
