import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { session, submitAuth } from '../../api/auth/auth.js';

export function AdminDashboard() {
  const [account, setAccount] = useState(undefined);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    session(controller.signal).then(value => {
      if (!controller.signal.aborted) setAccount(value);
    }).catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, []);

  if (account === null) return <Navigate to="/dang-nhap" replace />;
  if (account && account.role !== 'ADMIN') return <Navigate to="/" replace />;

  async function logout() {
    setPending(true);
    try {
      await submitAuth('logout');
      navigate('/dang-nhap', { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return <PageLayout title="Tổng quan quản trị" exerciseShell admin
    authenticated={account?.role === 'ADMIN'} onLogout={logout} logoutPending={pending}>
    {error && <p role="alert">{error}</p>}
    {account === undefined && !error && <p role="status">Đang kiểm tra phiên đăng nhập…</p>}
    {account?.role === 'ADMIN' && <section className="card section-stack">
      <h2>Danh mục bài tập</h2>
      <p>Thêm bài, cập nhật nội dung và quản lý trạng thái hiển thị.</p>
      <div><Link className="btn-primary" to="/quan-tri/bai-tap">Quản lý bài tập</Link></div>
    </section>}
  </PageLayout>;
}
