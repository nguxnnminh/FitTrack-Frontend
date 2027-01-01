import { Toast } from '../../components/common/Toast.jsx';
import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { postWithCsrf, submitAuth } from '../../api/auth/auth.js';

const endpoint = '/api/v1/measurements';
const metrics = [
  ['weightKg', 'Cân nặng', 'kg', 25, 350],
  ['heightCm', 'Chiều cao', 'cm', 100, 250],
  ['bodyFatPct', 'Mỡ cơ thể', '%', 0.01, 99.99],
];

export function Measurements() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const [reload, setReload] = useState(0);
  const today = new Date().toLocaleDateString('sv-SE');
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    if (leaving) return;
    setError('');
    setLeaving(true);
    try {
      await submitAuth('logout');
      navigate('/dang-nhap', { replace: true });
    } catch (failure) {
      setError(failure.message);
      setLeaving(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setError('');
      try {
        const result = await fetch(endpoint, { signal: controller.signal, cache: 'no-store' });
        if (result.status === 401) return setExpired(true);
        if (!result.ok) throw new Error();
        setRows(await result.json());
      } catch {
        if (!controller.signal.aborted) setError('Chưa tải được lịch sử số đo.');
      }
    }
    load();
    return () => controller.abort();
  }, [reload]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const data = { measuredDate: values.get('measuredDate') };
    for (const [key] of metrics) {
      if (values.get(key) !== '') data[key] = Number(values.get(key));
    }
    setSaved(false);
    if (Object.keys(data).length === 1) return setError('Nhập ít nhất một số đo.');
    setError('');
    setBusy(true);
    try {
      await postWithCsrf(endpoint, JSON.stringify(data), 'application/json', fetch);
      form.reset();
      setSaved(true);
      setRows(null);
      setReload(n => n + 1);
    } catch (failure) {
      if (failure.status === 401) setExpired(true);
      else setError(failure.status === 400 ? 'Kiểm tra ngày đo và giới hạn từng chỉ số.' : 'Chưa lưu được số đo. Vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  }

  if (expired) return <Navigate to="/dang-nhap" replace state={{returnTo:'/so-do'}} />;
  return <PageLayout title="Số đo và lịch sử" authenticated exerciseShell onLogout={logout} logoutPending={leaving}>
    <div className="section-stack">
      <form className="card profile-form" onSubmit={submit} onChange={() => setSaved(false)}>
        <h2>Ghi số đo</h2>
        <p>Nhập ít nhất một chỉ số.</p>
        <div className="profile-fields">
          <label className="field">Ngày đo<input type="date" name="measuredDate" defaultValue={today} max={today} required /></label>
          {metrics.map(([key, label, unit, min, max]) => <label className="field" key={key}>
            {label} ({unit})
            <input type="number" inputMode="decimal" name={key} min={min} max={max} step="0.01" />
          </label>)}
        </div>
        {error && rows === null && <p role="alert">{error} <button type="button" className="text-link" onClick={() => setReload(n => n+1)}>Thử lại</button></p>}
        {rows !== null && <Toast message={error} tone="error" onClose={() => setError('')} />}
        <Toast message={saved ? 'Đã lưu số đo.' : ''} onClose={() => setSaved(false)} />
        <div className="profile-actions">
          <button className="btn-primary" disabled={busy || rows === null}>{busy ? 'Đang lưu…' : 'Lưu số đo'}</button>
          <Link className="text-link" to="/ho-so">Xem hồ sơ</Link>
        </div>
      </form>
      <section className="card section-stack" aria-label="Lịch sử số đo">
        <h2>Lịch sử số đo</h2>
        {rows === null && !error && <p>Đang tải lịch sử…</p>}
        {rows?.length === 0 && <p>Chưa có dữ liệu</p>}
        {rows?.map((row, index) => <article className="measurement-row" key={index}>
          <time dateTime={row.measuredDate}>{row.measuredDate.split('-').reverse().join('/')}</time>
          {metrics.map(([key, label, unit]) => row[key] != null && <span key={key}>
            {label} <strong>{row[key].toLocaleString('vi-VN')} {unit}</strong>
          </span>)}
        </article>)}
      </section>
    </div>
  </PageLayout>;
}
