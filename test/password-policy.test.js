import assert from 'node:assert/strict';
import test from 'node:test';
import { validNewPassword, registrationPasswordStrength } from '../src/password-policy.js';

test('registration counts Unicode code points and requires a digit and a symbol', () => {
  for (const value of ['aaaaa1!', 'aaaaaaaa!', 'aaaaaaaa1 ', '😀'.repeat(127) + '1!']) {
    assert.equal(validNewPassword(value), false);
  }
  for (const value of ['aaaaaa1!', 'é'.repeat(126) + '٣?', '   abc1!']) {
    assert.equal(validNewPassword(value), true);
  }
});
test('registration meter distinguishes weak, medium and strong inputs', () => {
  assert.equal(registrationPasswordStrength('abc'), 1);
  assert.equal(registrationPasswordStrength('aaaaaa1!'), 2);
  assert.equal(registrationPasswordStrength('tập luyện qua 3 mùa hè!'), 3);
});
