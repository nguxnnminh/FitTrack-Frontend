export const API = '/api/v1/exercises';
export const ADMIN = '/api/v1/admin/exercises';
export async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const messages = { 400: 'Thông tin bài tập chưa hợp lệ.', 401: 'Vui lòng đăng nhập.', 403: 'Bạn không có quyền thực hiện thao tác này.', 404: 'Không tìm thấy bài tập.' };
    const conflict = response.status === 409 ? await response.json().catch(() => null) : null;
    const error = new Error(conflict?.message || messages[response.status] || 'Yêu cầu chưa thành công. Vui lòng thử lại.');
    error.status = response.status;
    throw error;
  }
  return response.status === 200 ? response.json() : null;
}

export async function save(url, method, input) {
  const csrf = await request('/api/v1/auth/csrf');
  return request(url, {
    method,
    headers: { [csrf.headerName]: csrf.token, 'Content-Type': 'application/json' },
    body: input ? JSON.stringify(input) : undefined,
  });
}
