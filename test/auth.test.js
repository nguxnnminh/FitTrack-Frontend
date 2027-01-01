import assert from 'node:assert/strict';
import test from 'node:test';
import { submitAuth } from '../src/api/auth/auth.js';

test('fetches a fresh CSRF token and submits login as form data', async () => {
  const calls = [];
  const request = async (url, options) => {
    calls.push([url, options]);
    return calls.length === 1
      ? Response.json({ headerName: 'X-CSRF-TOKEN', token: 'synthetic' })
      : new Response(null, { status: 204 });
  };
  await submitAuth('login', { email: 'user@example.test', password: 'synthetic password' }, request);
  assert.equal(calls[0][0], '/api/v1/auth/csrf');
  assert.equal(calls[1][0], '/api/v1/auth/login');
  assert.equal(calls[1][1].headers['X-CSRF-TOKEN'], 'synthetic');
  assert.equal(calls[1][1].body.get('email'), 'user@example.test');
});

test('returns the Vietnamese error from a rejected authentication request', async () => {
  const request = async (url) => url.endsWith('/csrf')
    ? Response.json({ headerName: 'X-CSRF-TOKEN', token: 'synthetic' })
    : Response.json({ message: 'Email hoặc mật khẩu không đúng.' }, { status: 401 });
  await assert.rejects(submitAuth('login', {}, request), /Email hoặc mật khẩu không đúng/);
});
