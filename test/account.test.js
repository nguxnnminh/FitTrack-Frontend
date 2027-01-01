import assert from 'node:assert/strict';
import test from 'node:test';
import { changePassword, getAccount } from '../src/api/account/account.js';

test('reads own account and handles an expired session', async () => {
  const data = { email: 'testing@example.test', emailVerified: false };
  assert.deepEqual(await getAccount(undefined, async (path) => {
    assert.equal(path, '/api/v1/account/me');
    return Response.json(data);
  }), data);
  assert.equal(await getAccount(undefined, async () => new Response(null, { status: 401 })), null);
});

test('changes only the password fields with a fresh CSRF token', async () => {
  const fields = { currentPassword: 'synthetic previous password', newPassword: 'synthetic next password',
    newPasswordConfirmation: 'synthetic next password' };
  await changePassword(fields, async (path, options) => {
    if (path === '/api/v1/auth/csrf') return Response.json({ headerName: 'X-CSRF-TOKEN', token: 'test' });
    assert.equal(path, '/api/v1/account/password');
    assert.equal(options.headers['X-CSRF-TOKEN'], 'test');
    assert.deepEqual(JSON.parse(options.body), fields);
    return new Response(null, { status: 204 });
  });
});
