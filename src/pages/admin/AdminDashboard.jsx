import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { session, submitAuth } from '../../api/auth/auth.js';
import { ArrowRight, Dumbbell, Eye } from 'lucide-react';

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
    {account?.role === 'ADMIN' && <div className="admin-cards">
      <section className="card admin-card">
        <span className="admin-card-icon" aria-hidden="true"><Dumbbell size={22} /></span>
        <h2>Danh mục bài tập</h2>
        <p>Thêm bài, cập nhật nội dung và quản lý trạng thái hiển thị.</p>
        <Link className="btn-primary" to="/quan-tri/bai-tap">Quản lý bài tập <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
      <section className="card admin-card">
        <span className="admin-card-icon" aria-hidden="true"><Eye size={22} /></span>
        <h2>Giao diện người dùng</h2>
        <p>Xem ứng dụng đúng như người tập đang thấy.</p>
        <Link className="admin-button" to="/">Mở giao diện <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </div>}
  </PageLayout>;
}