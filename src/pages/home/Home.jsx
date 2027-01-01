import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { goals, legacyWeightLabel, loadProfile } from '../../api/profile/profile.js';
import { session, submitAuth } from '../../api/auth/auth.js';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { WeightTrend } from '../../components/home/OverviewCharts.jsx';
import { Zap } from 'lucide-react';

export function Home() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(undefined);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    function loadSession() {
      setAccount(undefined);
      setError('');
      session(controller.signal).then(setAccount).catch((failure) => {
        if (!controller.signal.aborted) setError(failure instanceof TypeError
          ? 'Chưa kết nối được với máy chủ. Vui lòng thử lại.' : failure.message);
      });
    }
    loadSession();
    window.addEventListener('pageshow', loadSession);
    return () => {
      controller.abort();
      window.removeEventListener('pageshow', loadSession);
    };
  }, []);

  const [summary, setSummary] = useState();
  const [profileError, setProfileError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    setSummary(undefined);
    setProfileError(false);
    if (!account) return;
    const controller = new AbortController();
    loadProfile(controller.signal).then(data => {
      if (controller.signal.aborted) return;
      if (data?.expired) setAccount(null);
      else setSummary(data);
    }).catch(() => {
      if (!controller.signal.aborted) setProfileError(true);
    });
    return () => controller.abort();
  }, [account, retry]);

  const profile = summary?.profile;
  const latest = profile ?? summary?.latest;
  const metric = (value, unit) => value == null ? 'Chưa có dữ liệu' : value.toLocaleString('vi-VN') + ' ' + unit;

  async function logout() {
    if (pending) return;
    setError('');
    setPending(true);
    try {
      await submitAuth('logout');
      navigate('/dang-nhap', { replace: true });
    } catch (failure) {
      setError(failure instanceof TypeError ? 'Chưa kết nối được với máy chủ. Vui lòng thử lại.' : failure.message);
    } finally {
      setPending(false);
    }
  }

  if (account === null) return <Navigate to="/dang-nhap" replace />;

  return (
    <PageLayout
      title="Hồ sơ sức khỏe"
      hideIntro={Boolean(account)}
      exerciseShell
      authenticated={Boolean(account)}
      accountEmail={account?.email}
      onLogout={logout}
      logoutPending={pending}
    >
      <div className="section-stack">
        {error && <p className="notice" role="alert">{error}</p>}
        {account === undefined && !error && <p className="notice" role="status">Đang kiểm tra phiên đăng nhập…</p>}

        {account && (
          <>
            <div className="overview-top">
              <div className="overview-left">
                <div>
                  <h1>Hồ sơ sức khỏe</h1>
                  <p className="page-subtitle" style={{ marginTop: 6 }}>Xin chào <Link to="/tai-khoan">{account.email}</Link></p>
                </div>

                <section className="session-banner" aria-label="Mục tiêu cá nhân">
                  <div className="session-banner-row">
                    <span className="goal-badge" aria-hidden="true"><Zap size={20} fill="currentColor" /></span>
                    {profileError ? <>
                      <span role="alert">Chưa tải được hồ sơ.</span>
                      <button className="btn-primary" onClick={() => setRetry(n => n + 1)}>Thử lại</button>
                    </> : summary === undefined ? <span role="status">Đang tải hồ sơ…</span> : <>
                      <div>
                        <strong>{profile ? goals[profile.goal] ?? legacyWeightLabel : 'Chưa thiết lập mục tiêu'}</strong>
                        {profile?.targetWeightKg != null && <p>Cân nặng mục tiêu · {metric(profile.targetWeightKg, 'kg')}</p>}
                        {profile?.targetBodyFatPct != null && <p>BF% mục tiêu · {metric(profile.targetBodyFatPct, '%')}</p>}
                      </div>
                      <Link className="btn-primary" to={'/ho-so'}>
                        {profile ? 'Cập nhật hồ sơ' : 'Thiết lập hồ sơ'}
                      </Link>
                    </>}
                  </div>
                  
                </section>
              </div>

            </div>

            <section className="section-stack" aria-labelledby="overview-heading">
              <h2 id="overview-heading">Tổng quan</h2>
              {summary !== undefined && <div className="overview-bottom">
                <article className="card">
                  <h3>Năng lượng ước tính</h3>
                  <dl className="stat-list">
                    <div><dt>Chuyển hóa cơ bản (BMR)</dt><dd>{metric(summary?.bmr, 'kcal/ngày')}</dd></div>
                    <div><dt>Tổng tiêu hao (TDEE)</dt><dd>{metric(summary?.tdee, 'kcal/ngày')}</dd></div>
                  </dl>
                  <Link className="text-link overview-link" to="/ho-so">Xem hồ sơ</Link>
                </article>
                
                <article className="card card--dark">
                  <h3>Cân nặng</h3>
                  <WeightTrend fallback={latest?.weightKg} />
                  <p>Chiều cao · {metric(latest?.heightCm, 'cm')}</p>
                  <p>Mỡ cơ thể · {metric(latest?.bodyFatPct, '%')}</p>
                  <div className="profile-actions">
                    <Link className="overview-link" style={{ color: 'inherit' }} to="/so-do">Số đo và lịch sử</Link>
                    <Link className="overview-profile-link" style={{ color: 'inherit' }} to="/ho-so">Cập nhật hồ sơ</Link>
                  </div>
                </article>
              </div>}
            </section>
          </>
        )}
      </div>
    </PageLayout>
  );
}
