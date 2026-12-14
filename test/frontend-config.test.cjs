const test = require('node:test');
const assert = require('node:assert/strict');
const { parseFrontendConfig } = require('../scripts/frontend-config.js');

test('reads the multiline config.js produced by the frontend image', () => {
  const text = `window.__APP_CONFIG__ = {
  "apiUrl": "https://api.example.org",
  "network": "testnet",
  "sentryDsn": ""
};
`;
  assert.deepEqual(parseFrontendConfig(text), {
    network: 'testnet',
    apiBase: 'https://api.example.org',
  });
});

test('supports the legacy assignment and field aliases', () => {
  const expected = { network: 'testnet', apiBase: 'https://api.example.org' };
  for (const data of [expected, { NETWORK: expected.network, API_BASE: expected.apiBase }]) {
    assert.deepEqual(parseFrontendConfig('window.APP_CONFIG = ' + JSON.stringify(data)), expected);
  }
});

test('rejects malformed JSON, unrelated assignments and trailing JavaScript', () => {
  for (const text of [
    'window.__APP_CONFIG__ = {"network":"testnet",};',
    'window.OTHER = {"network":"testnet"};',
    'window.__APP_CONFIG__ = {}; run();',
    'window.__APP_CONFIG__ = {"network": getNetwork()};',
  ]) {
    assert.throws(() => parseFrontendConfig(text), /frontend config\.js/);
  }
});
