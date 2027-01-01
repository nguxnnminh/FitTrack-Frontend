import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Link, Route, Routes } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PageLayout } from './components/layout/PageLayout.jsx';
import { AuthForm } from './pages/auth/AuthForm.jsx';

import { AccountPage } from './pages/account/AccountPage.jsx';
import './styles/common/style.css';
import './styles/exercises/exercise-shell.css';
import './styles/design.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Navigate to="/tai-khoan" replace />} />
      <Route path="/tai-khoan" element={<AccountPage />} />
      <Route path="/dang-ky" element={<AuthForm key="register" registering />} />
      <Route path="/dang-nhap" element={<AuthForm key="login" />} />
      <Route
        path="*"
        element={(
          <PageLayout title="Không tìm thấy trang" subtitle="Liên kết bạn mở không tồn tại hoặc đã thay đổi.">
            <div>
              <Link className="btn-primary" to="/">
                <span>Về trang chủ</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </PageLayout>
        )}
      />
    </Routes>
  </BrowserRouter>,
);
