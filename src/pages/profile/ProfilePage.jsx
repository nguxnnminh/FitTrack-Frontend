import { WeeklyPlan } from './WeeklyPlan.jsx';
import { goals, legacyWeightLabel, loadProfile } from '../../api/profile/profile.js';
import { Toast } from '../../components/common/Toast.jsx';
import React, { useEffect, useState } from 'react';
import { Activity, Armchair, ArrowLeft, ArrowRight, Bike, Check, Dumbbell, Flame, Footprints, HeartPulse, Repeat, Scale, ShieldCheck, Sprout, Target, TrendingUp, Trophy, User, Zap } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { PageLayout } from '../../components/layout/PageLayout.jsx';
import { postWithCsrf, submitAuth } from '../../api/auth/auth.js';

const fields = [
  ['birthDate','Ngày sinh','date'],
  ['formulaSex','Giới tính dùng để tính năng lượng',[['MALE','Nam'],['FEMALE','Nữ']]],
  ['heightCm','Chiều cao (cm)','number',100,250],
  ['weightKg','Cân nặng (kg)','number',25,350],
  ['bodyFatPct','Tỉ lệ mỡ cơ thể (%) · tùy chọn','number',0.01,99.99],
  ['activityLevel','Mức hoạt động',[[1,'Ít vận động'],[2,'Nhẹ'],[3,'Vừa'],[4,'Cao'],[5,'Rất cao']]],
  ['goal','Mục tiêu',Object.entries(goals)],
  ['targetWeightKg','Cân nặng mục tiêu (kg) · tùy chọn','number',25,350],
  ['targetBodyFatPct','BF% mục tiêu · tùy chọn','number',0.01,99.99],
  ['experience','Kinh nghiệm tập',[['BEGINNER','Mới bắt đầu'],['REGULAR','Tập thường xuyên'],['ADVANCED','Nhiều kinh nghiệm']]]
];
const groups = [
  ['Mục tiêu', ['goal','targetWeightKg','targetBodyFatPct']],
  ['Kinh nghiệm tập', ['experience']],
  ['Thông tin sức khỏe', ['birthDate','formulaSex','heightCm','weightKg','bodyFatPct','activityLevel']],
];

// Biểu tượng và mô tả ngắn cho từng thẻ chọn
const choiceInfo = {
  goal: { LOSE_WEIGHT:[Scale,'Giảm số cân trên cơ thể'], FAT_LOSS:[Flame,'Giảm mỡ, giữ cơ'], GAIN_WEIGHT:[TrendingUp,'Tăng cân có kiểm soát'],
    MUSCLE:[Dumbbell,'Cơ to và săn hơn'], RECOMPOSITION:[Dumbbell,'Tăng cơ đồng thời giảm mỡ'], STRENGTH:[Zap,'Nâng được nặng hơn'], MAINTAIN:[ShieldCheck,'Giữ phong độ hiện tại'],
    HEALTH:[HeartPulse,'Khỏe và dẻo dai hơn'], WEIGHT:[Scale,'Theo dõi cân nặng'] },
  experience: { BEGINNER:[Sprout,'Mới làm quen với việc tập'], REGULAR:[Repeat,'Đã có lịch tập đều'], ADVANCED:[Trophy,'Tập lâu, nắm vững kỹ thuật'] },
  activityLevel: { 1:[Armchair,'Ngồi nhiều, hầu như không tập'], 2:[Footprints,'Vận động nhẹ trong tuần'], 3:[Bike,'Vận động đều trong tuần'],
    4:[Activity,'Vận động nhiều, gần như mỗi ngày'], 5:[Flame,'Lao động hoặc tập cường độ cao'] },
  formulaSex: { MALE:[User], FEMALE:[User] },
};
const picks = [['goal', Target, 0], ['experience', Trophy, 1], ['activityLevel', Activity, 2]];

export function ProfilePage({ plan = false }) {
  const location = useLocation();
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState({});
  const [summary,setSummary] = useState(undefined);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [expired,setExpired] = useState(false);
  const [saving,setSaving] = useState(false);
  const [retry,setRetry] = useState(0);
  const navigate = useNavigate();
  const [leaving,setLeaving] = useState(false);
  async function logout() {
    if (leaving) return;
    setError(''); setLeaving(true);
    try { await submitAuth('logout'); navigate('/dang-nhap', { replace: true }); }
    catch (failure) { setError(failure.message); setLeaving(false); }
  }
  async function read(signal) {
    const data = await loadProfile(signal);
    if (data?.expired) setExpired(true);
    else setSummary(data);
  }
  useEffect(() => {
    const controller = new AbortController();
    setError('');
    read(controller.signal).catch(() => { if (!controller.signal.aborted) setError('Chưa tải được hồ sơ.'); });
    return () => controller.abort();
  },[retry]);
  async function save(event) {
    event.preventDefault();
    if (saving) return;
    const validationScope = step === groups.length - 1
      ? event.currentTarget
      : event.currentTarget.querySelectorAll('[data-profile-step]')[step];
    const invalid = validationScope.querySelector('input:invalid');
    if (invalid) {
      setStep(Number(invalid.closest('[data-profile-step]').dataset.profileStep));
      requestAnimationFrame(() => invalid.reportValidity());
      return;
    }
    if (step < groups.length - 1) {
      setStep(step + 1);
      return;
    }
    const input = Object.fromEntries(new FormData(event.currentTarget));
    for (const key of ['heightCm','weightKg','bodyFatPct','targetWeightKg','targetBodyFatPct','activityLevel'])
      input[key] = input[key] === '' ? null : Number(input[key]);
    setSaving(true); setError(''); setNotice('');
    try {
      await postWithCsrf('/api/v1/profile',JSON.stringify(input),'application/json', fetch);
      await read();
      setNotice('Đã lưu hồ sơ.');
      setStep(0);
    } catch (failure) {
      if (failure.status === 401) setExpired(true);
      else setError(failure.message);
    } finally { setSaving(false); }
  }
  if (expired) return <Navigate replace to="/dang-nhap" state={{returnTo:location.pathname + location.search}} />;
  const exercise = new URLSearchParams(location.search).get('exercise');
  function clearExercise() {
    const params = new URLSearchParams(location.search);
    params.delete('exercise');
    navigate({pathname:location.pathname,search:params.toString()}, {replace:true});
  }
  const latest = new Date();
  latest.setFullYear(latest.getFullYear()-18);
  const maxDate = [latest.getFullYear(),String(latest.getMonth()+1).padStart(2,'0'),String(latest.getDate()).padStart(2,'0')].join('-');
  const profile = summary?.profile;
  const kcal = value => value == null ? 'Chưa có dữ liệu' : value.toLocaleString('vi-VN') + ' kcal/ngày';
  function field([name,label,type,min,max]) {
    if (Array.isArray(type)) {
      const options = name === 'goal' && profile?.goal === 'WEIGHT'
        ? [...type, ['WEIGHT', legacyWeightLabel]]
        : type;
      return <fieldset key={name} className="profile-choice-group">
        <legend>{label}</legend>
        <div className="profile-choice-grid">
          {options.map(([key, text]) => {
            const [Icon, hint] = choiceInfo[name]?.[key] ?? [];
            return <label key={key} className="profile-choice">
              <input type="radio" name={name} value={key} required aria-label={text}
                checked={String(choices[name] ?? profile?.[name] ?? '') === String(key)}
                onChange={() => setChoices(current => ({ ...current, [name]: key }))} />
              {Icon && <span className="choice-icon" aria-hidden="true"><Icon size={20} /></span>}
              <span className="choice-text"><strong>{text}</strong>{hint && <small>{hint}</small>}</span>
              <span className="choice-check" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
            </label>;
          })}
        </div>
      </fieldset>;
    }
    return <label key={name} className="field">{label}
      <input name={name} type={type} min={min} max={type==='date' ? maxDate : max}
        step={type==='number' ? '0.01' : undefined}
        defaultValue={profile?.[name] ?? summary?.latest?.[name] ?? ''}
        required={!['bodyFatPct','targetWeightKg','targetBodyFatPct'].includes(name)} />
    </label>;
  }
  return <PageLayout title={plan ? 'Kế hoạch' : 'Hồ sơ và mục tiêu'} exerciseShell authenticated onLogout={logout} logoutPending={leaving}>
    <div className="section-stack">
      {!plan && <div><Link className="text-link" to="/so-do">Số đo và lịch sử</Link></div>}
      {error && summary === undefined && <div className="notice" role="alert">{error} <button className="text-link" onClick={() => setRetry(retry+1)}>Thử lại</button></div>}
      {summary !== undefined && <Toast message={error} tone="error" onClose={() => setError('')} />}
      <Toast message={notice} onClose={() => setNotice('')} />
      {summary === undefined && !error && <p className="notice" role="status">Đang tải hồ sơ…</p>}
      {profile && !plan && <section className="profile-stats" aria-label="Năng lượng ước tính">
        <div className="card"><h2>Chuyển hóa cơ bản (BMR)</h2><p className="stat-value">{kcal(summary.bmr)}</p></div>
        <div className="card"><h2>Tổng năng lượng tiêu hao (TDEE)</h2><p className="stat-value">{kcal(summary.tdee)}</p></div>
      </section>}
      {plan && profile ? <WeeklyPlan profile={profile} exercise={exercise} onExerciseAdded={clearExercise}/> : summary !== undefined &&
        <form className="profile-form" onSubmit={save} noValidate>
          {plan && <p className="notice">Hoàn tất hồ sơ để vào kế hoạch.</p>}
          <div className="profile-main">
            <div className="step-head">
              <p aria-live="polite">Bước {step + 1} / {groups.length} · {groups[step][0]}</p>
              <progress className="fitness-visually-hidden" aria-label="Tiến độ hồ sơ" value={step + 1} max={groups.length} />
              <ol className="step-rail" aria-hidden="true">
                {groups.map(([title], index) => <li key={title} data-done={index <= step || undefined}>{title}</li>)}
              </ol>
            </div>
            {groups.map(([title,names], index) => <fieldset key={title} className="card" hidden={step !== index} data-profile-step={index}>
              <legend className="fitness-visually-hidden">{title}</legend>
              <h2 aria-hidden="true">{title}</h2>
              <div className="profile-fields">{fields.filter(([name]) => names.includes(name)).map(field)}</div>
            </fieldset>)}
            <div className="profile-actions">
              <button type="button" className="btn-back" hidden={step === 0} disabled={saving} onClick={() => setStep(step - 1)}>
                <ArrowLeft size={16} aria-hidden="true" /><span>Quay lại</span>
              </button>
              <Link className="text-link quiet-link" to="/">Để sau</Link>
              <button className="btn-primary profile-next" disabled={saving}>
                <span>{saving ? 'Đang lưu…' : step === groups.length - 1 ? 'Lưu hồ sơ' : 'Tiếp tục'}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <aside className="choice-panel" aria-label="Lựa chọn hồ sơ">
            <h2>Lựa chọn của bạn</h2>
            <ul>{picks.map(([name, Icon, target]) => {
              const [, label, options] = fields.find(item => item[0] === name);
              const value = choices[name] ?? profile?.[name];
              const text = options.find(([key]) => key === value)?.[1]
                ?? (name === 'goal' && value === 'WEIGHT' ? legacyWeightLabel : undefined);
              return <li key={name} data-empty={text ? undefined : true}>
                <button type="button" disabled={saving} aria-current={step === target ? 'step' : undefined} onClick={() => setStep(target)}>
                  <span className="choice-icon" aria-hidden="true"><Icon size={18} /></span>
                  <span><small>{label}</small><strong>{text ?? 'Chưa chọn'}</strong></span>
                </button>
              </li>;
            })}</ul>
          </aside>
        </form>}
    </div>
  </PageLayout>;
}
