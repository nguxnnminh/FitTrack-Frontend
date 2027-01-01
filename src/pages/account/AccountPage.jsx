import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ArrowLeft, KeyRound, Mail, ShieldCheck, User } from 'lucide-react';
import { changePassword, getAccount } from '../../api/account/account.js';
import { submitAuth } from '../../api/auth/auth.js';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { validNewPassword } from '../../password-policy.js';
import { PasswordField } from '../../components/auth/PasswordField.jsx';

export function AccountPage() {
  const navigate = useNavigate();
  const heading = useRef(null);
  const alert = useRef(null);
  const [account, setAccount] = useState(undefined);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [pending, setPending] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);

  useEffect(() => {
    heading.current?.focus();
    const controller = new AbortController();
    function loadAccount() {
      getAccount(controller.signal).then(setAccount).catch(() => {
        if (!controller.signal.aborted) setError('Chưa tải được tài khoản. Vui lòng thử lại.');
      });
    }
    loadAccount();
    window.addEventListener('pageshow', loadAccount);
    return () => {
      controller.abort();
      window.removeEventListener('pageshow', loadAccount);
    };
  }, []);

  useEffect(() => { if (error) alert.current?.focus(); }, [error]);
  useEffect(() => { if (fieldError) document.getElementById(fieldError.field)?.focus(); }, [fieldError]);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setFieldError(null);
    const input = Object.fromEntries(new FormData(event.currentTarget));
    if (!validNewPassword(input.newPassword)) {
      setFieldError({ field: 'newPassword', message: 'Mật khẩu mới cần 8–128 ký tự, có ít nhất một chữ số và một ký tự đặc biệt.' });
      return;
    }
    if (input.newPassword !== input.newPasswordConfirmation) {
      setFieldError({ field: 'newPasswordConfirmation', message: 'Mật khẩu xác nhận chưa khớp.' });
      return;
    }
    if (input.newPassword === input.currentPassword) {
      setFieldError({ field: 'newPassword', message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' });
      return;
    }
    setPending(true);
    try {
      await changePassword(input);
      navigate('/dang-nhap', { replace: true, state: { passwordChanged: true } });
    } catch (failure) {
      if (failure.status === 401) {
        navigate('/dang-nhap', { replace: true });
      } else {
        setError(failure instanceof TypeError ? 'Chưa kết nối được với máy chủ. Vui lòng thử lại.' : failure.message);
      }
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    if (logoutPending) return;
    setLogoutPending(true);
    try {
      await submitAuth('logout');
      navigate('/dang-nhap', { replace: true });
    } catch (failure) {
      setError(failure instanceof TypeError ? 'Chưa kết nối được với máy chủ. Vui lòng thử lại.' : failure.message);
    } finally {
      setLogoutPending(false);
    }
  }

  if (account === null) return <Navigate to="/dang-nhap" replace />;

  const initial = account?.email?.[0]?.toUpperCase() ?? 'F';

  return (
    <PageLayout
      title="Tài khoản"
      subtitle="Quản lý thông tin đăng nhập và bảo mật mật khẩu."
      headingRef={heading}
      exerciseShell
      authenticated={Boolean(account)}
      accountEmail={account?.email}
      onLogout={logout}
      logoutPending={logoutPending}
    >
      <div className="section-stack">
        {account === undefined && !error && <p className="notice" role="status">Đang tải tài khoản…</p>}

        {account && (
          <div className="account-grid">
            <section className="card" aria-labelledby="account-details-title">
              <div className="card-header">
                <span className="card-icon"><User size={20} aria-hidden="true" /></span>
                <h2 id="account-details-title">Thông tin tài khoản</h2>
              </div>

              <div className="profile-summary">
                <span className="avatar-circle" aria-hidden="true">{initial}</span>
                <div>
                  <strong>{account.email}</strong>
                  <div style={{ marginTop: 6 }}>
                    <span className="status-tag">
                      <ShieldCheck size={14} aria-hidden="true" />
                      {account.emailVerified ? 'Đã xác minh' : 'Chưa xác minh'}
                    </span>
                  </div>
                </div>
              </div>

              <dl className="account-details">
                <div className="detail-row">
                  <dt><Mail size={14} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 6 }} />Email</dt>
                  <dd>{account.email}</dd>
                </div>
                <div className="detail-row">
                  <dt>Trạng thái email</dt>
                  <dd>{account.emailVerified ? 'Đã xác minh' : 'Chưa xác minh'}</dd>
                </div>
              </dl>
            </section>

            <section className="card" aria-labelledby="change-password-title">
              <div className="card-header">
                <span className="card-icon"><KeyRound size={20} aria-hidden="true" /></span>
                <h2 id="change-password-title">Đổi mật khẩu</h2>
              </div>

              <form onSubmit={submit} aria-busy={pending}>
                <PasswordField
                  id="currentPassword"
                  name="currentPassword"
                  label="Mật khẩu hiện tại"
                  autoComplete="current-password"
                />

                <PasswordField
                  id="newPassword"
                  name="newPassword"
                  label="Mật khẩu mới"
                  autoComplete="new-password"
                  helpId="new-password-help"
                  helpText="Dùng 8–128 ký tự, có ít nhất một chữ số và một ký tự đặc biệt."
                  errorId="new-password-error"
                  error={fieldError?.field === 'newPassword' ? fieldError.message : undefined}
                />

                <PasswordField
                  id="newPasswordConfirmation"
                  name="newPasswordConfirmation"
                  label="Xác nhận mật khẩu mới"
                  autoComplete="new-password"
                  errorId="new-password-confirmation-error"
                  error={fieldError?.field === 'newPasswordConfirmation' ? fieldError.message : undefined}
                />

                {error && <p className="notice" role="alert" ref={alert} tabIndex={-1}>{error}</p>}
                <button className="btn-primary" disabled={pending}>
                  {pending ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}
                </button>
              </form>
            </section>
          </div>
        )}

        {!account && error && <p className="notice" role="alert" ref={alert} tabIndex={-1}>{error}</p>}

        <div>
          <Link className="btn-back" to="/">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Về trang chủ</span>
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
