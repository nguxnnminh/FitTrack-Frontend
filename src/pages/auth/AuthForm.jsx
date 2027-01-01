import { Toast } from '../../components/common/Toast.jsx';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Activity, ArrowRight, Dumbbell, Utensils } from 'lucide-react';
import { submitAuth } from '../../api/auth/auth.js';
import { FitTrackLogo, PageLayout } from '../../components/layout/PageLayout.jsx';
import { registrationPasswordHint, registrationPasswordStrength, validNewPassword } from '../../password-policy.js';
import { PasswordField } from '../../components/auth/PasswordField.jsx';

export function AuthForm({ registering = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const heading = useRef(null);
  const errorMessage = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [strength, setStrength] = useState(0);
  const [welcome, setWelcome] = useState(() => location.state?.passwordChanged ? 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.'
    : location.state?.registered ? 'Đã đăng ký. Bạn có thể đăng nhập bằng email và mật khẩu.' : '');
  const title = registering ? 'Đăng ký' : 'Đăng nhập';

  useEffect(() => heading.current?.focus(), []);
  useEffect(() => { if (error) errorMessage.current?.focus(); }, [error]);
  useEffect(() => { if (fieldError) document.getElementById(fieldError.field)?.focus(); }, [fieldError]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setFieldError(null);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (registering) {
      if (!validNewPassword(data.password)) {
        setFieldError({ field: 'password', message: registrationPasswordHint });
        return;
      }
      if (data.password !== data.passwordConfirmation) {
        setFieldError({ field: 'passwordConfirmation', message: 'Mật khẩu xác nhận chưa khớp.' });
        return;
      }
    }
    setPending(true);
    try {
      await submitAuth(registering ? 'register' : 'login', data);
      const returnTo = location.state?.returnTo;
      const destination = ['/ho-so', '/so-do'].includes(returnTo?.split('?')[0])
        ? returnTo : '/';
      navigate(registering ? '/dang-nhap' : destination, {
        replace: true,
        state: registering ? { registered: true } : undefined,
      });
    } catch (failure) {
      setError(failure instanceof TypeError ? 'Chưa kết nối được với máy chủ. Vui lòng thử lại.' : failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <PageLayout title={title} hideIntro>
      <div className="auth-shell">
        <aside className="auth-showcase" aria-label="Giới thiệu FitTrack">
          <div>
            <div className="brand" translate="no">
              <FitTrackLogo size={36} />
              FITTRACK
            </div>
            <h2 style={{ fontSize: '1.75rem', marginTop: 24, color: 'var(--surface)' }}>
              Theo dõi sức khỏe của bạn
            </h2>
            <p className="showcase-copy">
              Thiết lập mục tiêu và theo dõi số đo cơ thể theo ngày.
            </p>
          </div>
          <ul className="feature-list">
            <li className="feature-item">
              <Dumbbell size={18} aria-hidden="true" />
              <div>
                <strong>Hồ sơ cá nhân</strong>
                <span>Nhập chiều cao, cân nặng và mức vận động.</span>
              </div>
            </li>
            <li className="feature-item">
              <Utensils size={18} aria-hidden="true" />
              <div>
                <strong>Nhu cầu năng lượng</strong>
                <span>Xem BMR và TDEE ước tính từ hồ sơ.</span>
              </div>
            </li>
            <li className="feature-item">
              <Activity size={18} aria-hidden="true" />
              <div>
                <strong>Tiến độ nhất quán</strong>
                <span>Xem lịch sử số đo và biểu đồ cân nặng.</span>
              </div>
            </li>
          </ul>
        </aside>

        <section className="card" aria-label={title}>
          <div className="page-intro" style={{ marginBottom: 0 }}>
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
            <p className="page-subtitle">
              {registering ? 'Tạo tài khoản FitTrack mới bằng email của bạn.' : 'Đăng nhập để tiếp tục hành trình tập luyện.'}
            </p>
          </div>

          <Toast message={welcome} onClose={() => setWelcome('')} />

          <form onSubmit={handleSubmit} aria-busy={pending}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="username" spellCheck={false} maxLength={254} required />
            </div>

            <PasswordField
              id="password"
              name="password"
              label="Mật khẩu"
              autoComplete={registering ? 'new-password' : 'current-password'}
              helpId="password-help"
              helpText={registering ? registrationPasswordHint : 'Dùng mật khẩu hiện tại của tài khoản.'}
              onChange={registering ? event => setStrength(registrationPasswordStrength(event.target.value)) : undefined}
              errorId="password-error"
              error={fieldError?.field === 'password' ? fieldError.message : undefined}
            />

            {registering && <div className="password-strength" role="status" aria-live="polite">
              <span>{strength ? 'Độ mạnh: ' + ['Yếu', 'Trung bình', 'Mạnh'][strength - 1] : 'Độ mạnh: Chưa nhập'}</span>
              <div className="password-strength-track" aria-hidden="true">
                {[1, 2, 3].map(step => <span key={step} data-filled={strength >= step} />)}
              </div>
            </div>}

            {registering && (
              <PasswordField
                id="passwordConfirmation"
                name="passwordConfirmation"
                label="Xác nhận mật khẩu"
                autoComplete="new-password"
                errorId="confirmation-error"
                error={fieldError?.field === 'passwordConfirmation' ? fieldError.message : undefined}
              />
            )}

            {error && <p className="notice" role="alert" ref={errorMessage} tabIndex={-1}>{error}</p>}
            <button className="btn-primary" disabled={pending}>
              <span>{pending ? 'Đang gửi…' : title}</span>
              {!pending && <ArrowRight size={18} aria-hidden="true" />}
            </button>
          </form>

          <div className="form-footer">
            <span>{registering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}</span>
            <Link className="text-link" to={registering ? '/dang-nhap' : '/dang-ky'}>
              <span>{registering ? 'Đăng nhập ngay' : 'Đăng ký tài khoản'}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
