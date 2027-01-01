import { Difficulty, DifficultyField } from '../../components/exercises/Difficulty.jsx';
import { Toast } from '../../components/common/Toast.jsx';
import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, Eye, EyeOff, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { session, submitAuth } from '../../api/auth/auth.js';

import { API, ADMIN, save } from '../../api/exercises/exercises.js';
import { useResource } from '../../hooks/exercises/useResource.js';
import { muscles, equipment, muscleLabel, muscleOptions, equipmentLabel, equipmentOptions, exerciseTitle } from '../../utils/exercises/labels.js';
import { SelectField } from '../../components/exercises/Editor.jsx';
import { Editor } from '../../components/admin/ExerciseEditor.jsx';
import { MuscleMap } from '../../components/exercises/MuscleMap.jsx';
import { LocalizedExercise } from '../../components/exercises/LocalizedExercise.jsx';
import { EquipmentPhoto } from '../../components/exercises/EquipmentPhoto.jsx';
import { ExerciseAnimation } from '../../components/exercises/ExerciseAnimation.jsx';

export function Exercises({ admin = false }) {
  const [params, setParams] = useSearchParams();
  const { id } = useParams();
  const navigate = useNavigate();
  const [version, refresh] = useState(0);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const page = Number(params.get('page') || '0');
  const query = params.toString().replace(/(^|&)muscle=([^&]*)/g,
    (_, separator, value) => separator + 'muscle=' + value.replace(/%2F/gi, '/'));
  const url = id ? API + '/' + id : (admin ? ADMIN : API) + '?' + query;
  const resource = useResource(url, version);
  useEffect(() => {
    const controller = new AbortController();
    session(controller.signal).then(setAccount).catch(() => {});
    return () => controller.abort();
  }, []);

  async function run(action) {
    if (pending) return;
    setError('');
    setNotice('');
    setPending(true);
    try { await action(); }
    catch (failure) { setError(failure.message); }
    finally { setPending(false); }
  }

  function search(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (value.trim()) next.set(name, value.trim());
    }
    setParams(next);
  }

  function selectMuscle(muscle) {
    const next = new URLSearchParams(params);
    next.delete('page');
    next.set('muscle', muscle);
    setParams(next);
  }

  function turnPage(nextPage) {
    const next = new URLSearchParams(params);
    next.set('page', String(nextPage));
    setParams(next);
  }

  if (resource.error?.status === 401) return <Navigate to="/dang-nhap" replace />;
  if (admin && resource.error?.status === 403) return <Navigate to="/" replace />;
  const title = admin ? 'Quản lý bài tập' : id ? (resource.data ? exerciseTitle(resource.data) : 'Chi tiết bài tập') : 'Danh mục bài tập';

  return <PageLayout title={title} exerciseShell hideIntro={Boolean(id) || !admin} admin={admin} authenticated={Boolean(account)}
    onLogout={() => run(async () => { await submitAuth('logout'); navigate('/dang-nhap', { replace: true }); })}
    logoutPending={pending}>
    <div className={!id && !admin ? "section-stack fitness-library" : "section-stack"}>
      {!id && !admin && account?.role === 'ADMIN' && <Link className="admin-return" to="/quan-tri"><ShieldCheck size={16} aria-hidden="true" /><span>Về trang quản trị</span></Link>}
      {!id && !admin && <form className="card exercise-form fitness-filters" key={params.toString()} onSubmit={search} onChange={event => {
        if (event.target.name !== 'query') event.currentTarget.requestSubmit();
      }}>
        <h1>Tất cả bài tập</h1>
        <label className="field"><span className="fitness-visually-hidden">Tên bài tập</span><input placeholder="Tìm bài tập" name="query" maxLength={150} defaultValue={params.get('query') || ''} /></label>
        <div className="fitness-muscle-mobile"><SelectField name="muscle" label="Nhóm cơ" values={muscleOptions} value={params.get('muscle') || ''} all /></div>
        <details className="fitness-muscle-mobile muscle-map-mobile" open={mapOpen} onToggle={event => setMapOpen(event.currentTarget.open)}>
          <summary>Chọn nhóm cơ trên sơ đồ</summary>
          <MuscleMap primary={params.get('muscle')} onPick={selectMuscle} />
        </details>
        <SelectField name="equipment"  label="Thiết bị" values={equipmentOptions(equipment)} value={params.get('equipment') || ''} all />
        <DifficultyField value={params.get('difficulty')} all />
        <div className="fitness-filter-actions"><button className="btn-primary">Tìm bài tập</button><Link className="text-link" to="/bai-tap">Xóa bộ lọc</Link>
          {['query', 'muscle', 'equipment', 'difficulty'].filter(name => params.get(name)).map(name => {
            const next = new URLSearchParams(params);
            next.delete(name);
            next.delete('page');
            const value = params.get(name);
            const text = name === 'difficulty' ? 'Độ khó: ' + value : name === 'muscle' ? muscleLabel(value) : name === 'equipment' ? equipmentLabel(value) : value;
            return <Link key={name} className="filter-chip" to={'/bai-tap?' + next} aria-label={'Bỏ lọc ' + text}>{text} ×</Link>;
          })}</div>
      </form>}
      <Toast message={error} tone="error" onClose={() => setError('')} />
      <Toast message={notice} onClose={() => setNotice('')} />
      {!resource.data && !resource.error && <p className="skeleton" role="status">Đang tải bài tập…</p>}
      {resource.error && <div className="notice fitness-error" role="alert">{resource.error.message} <button type="button" onClick={() => refresh(version + 1)}>Thử lại</button></div>}
      {id && <>
        <div><Link className="btn-back" to="/bai-tap"><ArrowLeft size={16} aria-hidden="true" /><span>Quay lại thư viện</span></Link></div>
        <div className="fitness-detail-head">
          <h1>{title}</h1>
          {resource.data && !admin && <Link className="btn-primary" to={'/ke-hoach?exercise='+encodeURIComponent(id)}>Thêm vào kế hoạch</Link>}
        </div>
        {resource.data && <div className="fitness-detail-grid">
          <div className="fitness-media-column">
            <section className="card fitness-feature-media">
              <ExerciseAnimation key={resource.data.id} exercise={resource.data} />
            </section>
          </div>
          <dl className="fitness-facts">
            <div className="card"><dt>Thiết bị</dt><dd>{equipmentLabel(resource.data.equipment)}</dd><EquipmentPhoto exercise={resource.data} /></div>
            <div className="card"><dt>Độ khó</dt><dd><Difficulty value={resource.data.difficulty} /></dd></div>
          </dl>
          <div className="fitness-detail-cards">
            {!resource.data.guideCustom && /^(gymvisual|gymplan)-/.test(resource.data.animationSlug)
              ? <LocalizedExercise exercise={resource.data} />
              : <>
                <section className="card"><h2>Cơ tác động</h2><MuscleMap primary={resource.data.muscle} secondary={resource.data.secondaryMuscles} /><p>Cơ chính: {muscleLabel(resource.data.muscle)}</p><p>Cơ phụ: {resource.data.secondaryMuscles || 'Chưa có dữ liệu'}</p></section>
                <section className="card"><h2>Cách thực hiện</h2>{resource.data.preparation && <p><strong>Chuẩn bị</strong> · {resource.data.preparation}</p>}<p style={{ whiteSpace: 'pre-line' }}>{resource.data.instructions}</p></section>
                <section className="card fitness-cues"><h2>Lưu ý</h2><p style={{ whiteSpace: 'pre-line' }}>{resource.data.safety}</p></section>
                {resource.data.tips && <section className="card"><h2>Mẹo</h2><p style={{ whiteSpace: 'pre-line' }}>{resource.data.tips}</p></section>}
                {resource.data.description && <section className="card"><h2>Về bài tập này</h2><p>{resource.data.description}</p></section>}
              </>}
          </div>
        </div>}
      </>}
      {!id && resource.data && <>
        {admin && <div className="admin-toolbar">
          <p role="status"><strong>{resource.data.total}</strong> bài tập trong danh mục</p>
          <button type="button" className="btn-primary" onClick={() => setEditing({})}><Plus size={16} aria-hidden="true" /> Thêm bài tập</button>
        </div>}
        {admin && editing && <Editor key={editing.id || 'new'} item={editing} pending={pending}
          close={() => setEditing(null)} submit={input => run(async () => {
            await save(editing.id ? ADMIN + '/' + editing.id : ADMIN, editing.id ? 'PUT' : 'POST', input);
            setEditing(null);
            setNotice('Đã lưu bài tập.');
            refresh(version + 1);
          })} />}
        {!admin && <aside className="card fitness-muscle-panel" aria-label="Lọc theo nhóm cơ">
          <h2>Nhóm cơ</h2>
          <MuscleMap primary={params.get('muscle')} onPick={selectMuscle} />
          <div className="fitness-muscle-options">
            {['', ...muscles].map(muscle => {
              const next = new URLSearchParams(params);
              next.delete('page');
              if (muscle) next.set('muscle', muscle);
              else next.delete('muscle');
              return <Link key={muscle} to={'/bai-tap?' + next.toString()}
                aria-current={(params.get('muscle') || '') === muscle ? 'true' : undefined}>
                {muscleLabel(muscle) || 'Tất cả'}
              </Link>;
            })}
          </div>
        </aside>}
        <div className="fitness-library-results">
        {(!admin || !resource.data.total) && <p role="status">{resource.data.total ? resource.data.total + ' bài tập' : 'Không tìm thấy bài tập.'}</p>}
        {admin ? <div className="card fitness-admin-table">
          <table>
            <thead><tr><th scope="col">Tên</th><th scope="col">Thông tin</th><th scope="col">Trạng thái</th><th scope="col">Thao tác</th></tr></thead>
            <tbody>{resource.data.items.map(item => <tr key={item.id}>
              <th scope="row">{exerciseTitle(item)}</th>
              <td>{muscleLabel(item.muscle)} · {equipmentLabel(item.equipment)} · <Difficulty value={item.difficulty} /></td>
              <td><span className={item.active ? 'fitness-public-status' : 'fitness-hidden-status'}>{item.active ? 'Đang hiển thị' : 'Đang ẩn'}</span></td>
              <td><div className="exercise-controls">
                <button type="button" onClick={() => setEditing(item)}><Pencil size={15} aria-hidden="true" />Sửa</button>
                {item.active ? <button type="button" disabled={pending} onClick={() => {
                  if (window.confirm('Vô hiệu hóa bài tập này?')) run(async () => {
                    await save(ADMIN + '/' + item.id, 'DELETE');
                    setNotice('Đã ẩn bài tập.');
                    refresh(version + 1);
                  });
                }}><EyeOff size={15} aria-hidden="true" />Ẩn đi</button> : <button type="button" disabled={pending} onClick={() => {
                  if (window.confirm('Hiển thị lại bài tập này?')) run(async () => {
                    await save(ADMIN + '/' + item.id + '/reactivate', 'POST');
                    setNotice('Đã hiển thị lại bài tập.');
                    refresh(version + 1);
                  });
                }}><Eye size={15} aria-hidden="true" />Hiển thị lại</button>}
              </div></td>
            </tr>)}</tbody>
          </table>
        </div> : <div className="fitness-results">
          {resource.data.items.map(item => <article className="card exercise-row" key={item.id}>
            <h2><Link to={'/bai-tap/' + item.id}>{exerciseTitle(item)}</Link></h2>
            <p>{muscleLabel(item.muscle)} · {equipmentLabel(item.equipment)}</p>
            <Difficulty value={item.difficulty} />
            <ExerciseAnimation exercise={item} />
          </article>)}
        </div>}
        <div className="exercise-controls">
          {page > 0 && <button type="button" onClick={() => turnPage(page - 1)}>Trang trước</button>}
          {(page + 1) * 12 < resource.data.total && <button type="button" onClick={() => turnPage(page + 1)}>Trang sau</button>}
        </div>
        </div>
      </>}
    </div>
  </PageLayout>;
}

// Hình người cho thẻ "Cơ tác động".
