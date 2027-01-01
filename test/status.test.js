import assert from 'node:assert/strict';
import test from 'node:test';
import { getConnectionStatus } from '../src/api/common/status.js';

test('reports a healthy backend', async () => {
  const request = async (path) => {
    assert.equal(path, '/actuator/health');
    return Response.json({ status: 'UP' });
  };
  assert.equal(await getConnectionStatus(undefined, request), 'Đã kết nối với máy chủ.');
});

test('reports a failed backend request', async () => {
  const request = async () => new Response(null, { status: 503 });
  assert.equal(await getConnectionStatus(undefined, request), 'Chưa kết nối được với máy chủ.');
});
