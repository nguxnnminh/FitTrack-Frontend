const AUTH = '/api/v1/auth';

export async function session(signal) {
  const response = await fetch(AUTH + '/session', { signal, cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Chưa kiểm tra được phiên đăng nhập. Vui lòng thử lại.');
  return response.json();
}

export async function submitAuth(action, input, request = fetch) {
  let body;
  let contentType;
  if (action === 'register') {
    contentType = 'application/json';
    body = JSON.stringify(input);
  }
  if (action === 'login') body = new URLSearchParams(input);
  return postWithCsrf(AUTH + '/' + action, body, contentType, request);
}

export async function postWithCsrf(path, body, contentType, request) {
  const response = await request(AUTH + '/csrf', { cache: 'no-store' });
  if (!response.ok) {
    const error = new Error('Chưa kết nối được với máy chủ. Vui lòng thử lại.');
    error.status = response.status;
    throw error;
  }
  const csrf = await response.json();
  const headers = { [csrf.headerName]: csrf.token };
  if (contentType) headers['Content-Type'] = contentType;
  const result = await request(path, { method: 'POST', headers, body });
  if (!result.ok) {
    const fallback = 'Yêu cầu chưa thành công. Vui lòng thử lại.';
    const content = await result.json().catch(() => null);
    const error = new Error(content?.message || fallback);
    error.status = result.status;
    throw error;
  }
}
