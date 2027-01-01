import { DashboardMenu } from './DashboardMenu.jsx';
import React from 'react';
import { Link, useLocation } from 'react-router';
import { Dumbbell, Home as HomeIcon, LogOut, User } from 'lucide-react';

export function FitTrackLogo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#111111" />
      <g transform="rotate(-30 20 20)" stroke="var(--action)" strokeWidth="3" strokeLinecap="round">
        <path d="M9 20h22M13 13v14M9 16v8M27 13v14M31 16v8" />
      </g>
    </svg>
  );
}

export function PageLayout({
  title,
  subtitle,
  headingRef,
  authenticated = false,
  accountEmail = '',
  onLogout,
  logoutPending = false,
  hideIntro = false,
  exerciseShell = false,
  admin = false,
  children,
}) {
  const { pathname } = useLocation();

  if (exerciseShell) {
    return <div className={admin ? 'fitness-shell fitness-shell-admin' : 'fitness-shell'}>
      <a className="skip-link" href="#main-content">Chuyển đến nội dung chính</a>
      <header className="app-bar">
        <div className="app-bar-inner">
          <Link className="brand" to={admin ? "/quan-tri" : "/"} translate="no"><FitTrackLogo /> {admin ? "FITTRACK ADMIN" : "FITTRACK"}</Link>
          {authenticated && <DashboardMenu admin={admin} onLogout={onLogout} logoutPending={logoutPending} />}
        </div>
      </header>
      <main id="main-content" className="page-main">
        {!hideIntro && <div className="page-intro"><h1 ref={headingRef} tabIndex={-1}>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>}
        {children}
      </main>
    </div>;
  }


  return (
    <>
      <a className="skip-link" href="#main-content">Chuyển đến nội dung chính</a>

      <div className={authenticated ? 'app-shell' : 'app-shell app-shell--auth'}>
        {authenticated && (
          <>
            <div className="mobile-topbar">
              <Link className="brand" to="/" translate="no">
                <FitTrackLogo size={32} />
                FITTRACK
              </Link>
              {onLogout && (
                <button
                  type="button"
                  className="sidebar-logout"
                  style={{ color: 'var(--ink)', borderColor: 'var(--border)' }}
                  onClick={onLogout}
                  disabled={logoutPending}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>{logoutPending ? 'Đang thoát…' : 'Đăng xuất'}</span>
                </button>
              )}
            </div>

            <aside className="app-sidebar" aria-label="Thanh điều hướng">
              <div>
                <Link className="brand" to="/" translate="no">
                  <FitTrackLogo size={34} />
                  FITTRACK
                </Link>

                <nav className="sidebar-nav" aria-label="Điều hướng chính">
                  <Link className="sidebar-link" to="/" aria-current={pathname === '/' ? 'page' : undefined}>
                    <span className="sidebar-icon-badge"><HomeIcon size={16} aria-hidden="true" /></span>
                    <span>Hôm nay</span>
                  </Link>
                  <Link className="sidebar-link" to="/bai-tap"><span className="sidebar-icon-badge"><Dumbbell size={16} aria-hidden="true" /></span><span>Bài tập</span></Link>
                  <Link className="sidebar-link" to="/tai-khoan" aria-current={pathname === '/tai-khoan' ? 'page' : undefined}>
                    <span className="sidebar-icon-badge"><User size={16} aria-hidden="true" /></span>
                    <span>Tài khoản</span>
                  </Link>
                </nav>
              </div>

              <div className="sidebar-footer-card">
                <span className="sidebar-footer-title">Phiên hiện tại</span>
                <span className="sidebar-footer-meta">{accountEmail}</span>
                {onLogout && (
                  <button
                    type="button"
                    className="sidebar-logout"
                    onClick={onLogout}
                    disabled={logoutPending}
                  >
                    <LogOut size={14} aria-hidden="true" />
                    <span>{logoutPending ? 'Đang thoát…' : 'Đăng xuất'}</span>
                  </button>
                )}
              </div>
            </aside>

            <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh">
              <Link className="mobile-nav-item" to="/" aria-current={pathname === '/' ? 'page' : undefined}>
                <HomeIcon size={16} aria-hidden="true" />
                <span>Hôm nay</span>
              </Link>
              <Link className="mobile-nav-item" to="/bai-tap"><Dumbbell size={16} aria-hidden="true" /><span>Bài tập</span></Link>
              <Link className="mobile-nav-item" to="/tai-khoan" aria-current={pathname === '/tai-khoan' ? 'page' : undefined}>
                <User size={16} aria-hidden="true" />
                <span>Tài khoản</span>
              </Link>
            </nav>
          </>
        )}

        <main id="main-content" className="page-main">
          {!hideIntro && (
            <div className="page-intro">
              <h1 ref={headingRef} tabIndex={-1}>{title}</h1>
              {subtitle && <p className="page-subtitle">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>
    </>
  );
}
