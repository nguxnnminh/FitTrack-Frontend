export async function getConnectionStatus(signal, request = fetch) {
  const unavailable = 'Chưa kết nối được với máy chủ.';
  try {
    const response = await request('/actuator/health', { signal });
    if (!response.ok) return unavailable;
    const health = await response.json();
    return health.status === 'UP' ? 'Đã kết nối với máy chủ.' : unavailable;
  } catch {
    return unavailable;
  }
}
