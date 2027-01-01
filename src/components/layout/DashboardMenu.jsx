import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Calendar, Dumbbell, Home, LogOut, Menu, Scale, Settings, User, Utensils } from 'lucide-react';

const shortcuts = [
  ['/ke-hoach', 'Kế hoạch', Calendar],
  ['/bai-tap', 'Bài tập', Dumbbell],
  ['/ho-so', 'Hồ sơ', Scale],
  ['/so-do', 'Số đo', Calendar],
];
const account = ['/tai-khoan', 'Tài khoản', User];
const userItems = [['/', 'Trang chủ', Home], ...shortcuts, account];
const adminItems = [
  ['/quan-tri', 'Tổng quan quản trị', Settings],
  ['/quan-tri/bai-tap', 'Quản lý bài tập', Dumbbell],
  ['/', 'Xem giao diện người dùng', Home],
];

export function DashboardMenu({ admin, onLogout, logoutPending }) {
  const { pathname } = useLocation();
  const currentPath = pathname;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const items = admin ? adminItems : userItems;
  const primary = admin ? ['/quan-tri', '/quan-tri/bai-tap', '/'] : ['/', '/bai-tap'];
  const more = items.filter(([path]) => !primary.includes(path));
  const logout = onLogout && <button type="button" className="nav-pill nav-secondary" disabled={logoutPending} onClick={onLogout}>
    <LogOut size={16} aria-hidden="true" /><span>{logoutPending ? 'Đang thoát…' : 'Đăng xuất'}</span>
  </button>;
  return <nav className="app-nav" aria-label="Điều hướng chính" onKeyDown={event => event.key === 'Escape' && setOpen(false)}>
    {items.map(([path, label, Icon]) => (
      <Link key={path} to={path}
        aria-current={currentPath === path || (path !== '/quan-tri' && currentPath.startsWith(path + '/')) ? 'page' : undefined}
        className={'nav-pill' + (Icon === Utensils ? ' food-nav-link' : '') + (primary.includes(path) ? '' : ' nav-secondary')}>
        <Icon size={16} aria-hidden="true" /><span>{label}</span>
      </Link>
    ))}
    {logout}
    <button type="button" className="nav-pill nav-more" aria-expanded={open} onClick={() => setOpen(!open)}
      aria-current={more.some(([path]) => currentPath.startsWith(path)) ? 'page' : undefined}>
      <Menu size={16} aria-hidden="true" /><span>Tôi</span>
    </button>
    {open && <div className="nav-sheet">
      {more.map(([path, label, Icon]) => <Link key={path} to={path} className="nav-pill" onClick={() => setOpen(false)}>
        <Icon size={16} aria-hidden="true" /><span>{label}</span></Link>)}
      {logout}
    </div>}
  </nav>;
}

export function DashboardShortcuts() {
  return <nav className="quick-actions" aria-label="Lối tắt chức năng">
    {shortcuts.map(([path, label, Icon]) => (
      <Link className="quick-action-card" key={path} to={path}>
        <span className="quick-action-icon"><Icon size={18} aria-hidden="true" /></span>
        <span>{label}</span>
      </Link>
    ))}
  </nav>;
}
