import { postWithCsrf } from '../auth/auth.js';

export async function getAccount(signal, request = fetch) {
  const response = await request('/api/v1/account/me', { signal, cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Chưa tải được tài khoản.');
  return response.json();
}

export function changePassword(input, request = fetch) {
  return postWithCsrf('/api/v1/account/password', JSON.stringify(input), 'application/json', request);
}
