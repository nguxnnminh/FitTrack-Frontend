import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PageLayout } from './components/layout/PageLayout.jsx';
import { AuthForm } from './pages/auth/AuthForm.jsx';
import { Measurements } from './pages/profile/Measurements.jsx';
import { ProfilePage } from './pages/profile/ProfilePage.jsx';

import { Home } from './pages/home/Home.jsx';
import { AccountPage } from './pages/account/AccountPage.jsx';
import { AdminDashboard } from './pages/admin/AdminDashboard.jsx';
import { AdminExercises } from './pages/admin/AdminExercises.jsx';
import { Exercises } from './pages/exercises/Exercises.jsx';
import './styles/common/style.css';
import './styles/exercises/exercise-shell.css';
import './styles/profile/profile.css';
import './styles/design.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/so-do" element={<Measurements />} />
      <Route path="/ho-so" element={<ProfilePage />} />
      <Route path="/ke-hoach" element={<ProfilePage plan />} />
      <Route path="/" element={<Home />} />
      <Route path="/bai-tap" element={<Exercises />} />
      <Route path="/bai-tap/:id" element={<Exercises />} />
      <Route path="/quan-tri" element={<AdminDashboard />} />
      <Route path="/quan-tri/bai-tap" element={<AdminExercises />} />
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
