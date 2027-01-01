import { Toast } from '../../components/common/Toast.jsx';
import React, {useEffect, useState, useRef} from 'react';
import { CalendarDays, ChevronRight, Dumbbell, Target, TrendingUp, Play, RefreshCw, Timer, X } from 'lucide-react';
import {postWithCsrf} from '../../api/auth/auth.js';
import {goals} from '../../api/profile/profile.js';
import {exerciseTitle} from '../../utils/exercises/labels.js';
import {ExerciseAnimation} from '../../components/exercises/ExerciseAnimation.jsx';
import {LocalizedExercise} from '../../components/exercises/LocalizedExercise.jsx';
import {MuscleMap} from '../../components/exercises/MuscleMap.jsx';
import gymplan from '../../components/exercises/gymplan.json';
import { localGifId } from '../../utils/exercises/media.js';
import './weekly.css';

const api = '/api/v1/workout-plans';
const week = ['T2','T3','T4','T5','T6','T7','CN'];
const phases = {WARMUP:'Khởi động',MAIN:'Bài tập chính',COOLDOWN:'Thả lỏng'};
const usesTime = exercise => exercise.tracking === 'TIME';
const blank = () => ({name:'',days:[]});
const amount = item => item.sets + ' × ' + (item.seconds != null ? item.seconds + ' giây' : item.reps + (item.maxReps ? '–' + item.maxReps : ''));
function MuscleChips({ primary, secondary }) {
  const others = String(secondary || '').split(',').map(name => name.trim()).filter(Boolean);
  return <ul className="wp-chips" aria-label="Nhóm cơ">
    <li className="wp-chip-primary">{primary}</li>
    {others.map(name => <li key={name}>{name}</li>)}
  </ul>;
}
function ExerciseThumbnail({ exercise }) {
  const slug = exercise?.animationSlug;
  const gif = localGifId(slug);
  const video = gymplan[slug]?.video;
  const image = video ? 'gymplan/' + video : gif && 'gymvisual/' + gif;
  return <div className="wp-thumbnail">
    {image ? <img src={import.meta.env.BASE_URL + image + '.jpg'} alt="" loading="lazy" />
      : <span>Chưa có ảnh</span>}
  </div>;
}
async function read(url) {
  const response = await fetch(url, {signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new Error('Không tải được dữ liệu. Vui lòng tải lại trang.');
  return response.json();
}
async function catalog() {
  const url = '/api/v1/exercises?page=';
  const first = await read(url+0);
  if (!first.items.length) return [];
  const rest = await Promise.all(Array.from({length:Math.ceil(first.total/first.items.length)-1},(_,i)=>read(url+(i+1))));
  return first.items.concat(rest.flatMap(page=>page.items));
}

export function WeeklyPlan({exercise,profile,onExerciseAdded}) {
  const [plans,setPlans] = useState([]);
  const [library,setLibrary] = useState(null);
  const [plan,setPlan] = useState(blank);
  const [day,setDay] = useState(1);
  const [panel,setPanel] = useState(null);
  const [query,setQuery] = useState('');
  const [preview,setPreview] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [dirty,setDirty] = useState(false);
  const [sessionCount,setSessionCount] = useState('');
  const modal = useRef(null);
  useEffect(()=>{
    let alive=true;
    Promise.all([read(api),catalog()]).then(async ([list,items])=>{
      const latest=list.length ? await read(api+'/'+list[0].id) : null;
      if (!alive) return;
      if (latest) showPlan(latest);
      setPlans(list);
      setLibrary(items);
    }).catch(err=>{if (alive) setMessage(err.message);});
    return ()=>{alive=false;};
  },[]);
  useEffect(()=>{
    if (panel && !modal.current.open) modal.current.showModal();
  },[panel]);
  function dismiss() {
    const dialog = modal.current;
    if (!dialog?.open || dialog.dataset.closing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dialog.close();
    dialog.dataset.closing = 'true';
    setTimeout(() => dialog.close(), 200);
  }
  const sessionDays = plan.days.filter(d=>d.items.length || d.selected);
  const canSaveSchedule = !sessionCount || plan.days.filter(d=>d.items.length).length === sessionCount;
  const scheduleLocked = Boolean(sessionCount) || plan.days.some(d=>d.selected) || preview && Boolean(plan.id);
  const isTrainingDay = weekday => sessionDays.some(d=>d.day===weekday);
  const canEditDay = !scheduleLocked || isTrainingDay(day);
  const current=plan.days.find(d=>d.day===day) || {day,name:'',items:[]};
  const items=current.items;
  const dayExerciseIds = new Set(items.map(item=>item.exerciseId));
  function edit(patch) {
    setDirty(true);
    setMessage('');
    setPlan({...plan,...patch});
  }
  function update(patch) {
    edit({days:[...plan.days.filter(d=>d.day!==day),{...current,...patch}]});
  }
  function change(index,patch) {
    update({items:items.map((item,i)=>i===index?{...item,...patch}:item)});
  }
  function move(index,offset) {
    const next=[...items];
    next.splice(index+offset,0,...next.splice(index,1));
    update({items:next});
  }
  function selectExercise(e,phase,index) {
    const old=items[index];
    if (!canEditDay || dayExerciseIds.has(e.id) || (!old && items.length>=30)) return;
    const timed=usesTime(e);
    const defaults={sets:3,reps:timed?null:10,maxReps:null,seconds:timed?30:null,rest:60};
    const sameUnit=old && (old.seconds != null) === timed;
    const item={...(sameUnit?old:defaults),phase,exerciseId:e.id,name:exerciseTitle(e),muscle:e.muscle,active:true};
    if(old) change(index,item);
    else update({items:[...items,item].sort((a,b)=>Object.keys(phases).indexOf(a.phase)-Object.keys(phases).indexOf(b.phase))});
    if (!old && Number(exercise)===e.id) onExerciseAdded();
    if (modal.current?.open) dismiss(); else setPanel(null);
    setMessage(old && !sameUnit ? 'Đơn vị đã đổi. Hãy kiểm tra lại chỉ tiêu mới.'
      : (old ? 'Đã đổi sang ' : 'Đã thêm ') + item.name + '. Nhớ lưu kế hoạch.');
  }
  function showPlan(data) {
    setPlan(data);
    setDay(data.days[0]?.day || 1);
    setSessionCount(data.days.length || '');
    setPreview(Boolean(data.id));
    setDirty(false);
  }
  async function open(id) {
    if(dirty && !window.confirm('Bỏ thay đổi chưa lưu?')) return;
    setBusy(true);
    try {
      const data=id?await read(api+'/'+id):blank();
      showPlan(data); setMessage('');
    } catch(err) {setMessage(err.message);}
    finally {setBusy(false);}
  }
  async function archive() {
    if (busy || !plan.id) return;
    setBusy(true);
    try {
      const signal=AbortSignal.timeout(10000);
      await postWithCsrf(api + '/' + plan.id + '/archive', undefined, undefined,
        (url,options)=>fetch(url,{...options,signal}));
      const remaining=plans.filter(p=>p.id!==plan.id);
      setPlans(remaining);
      showPlan(blank());
      modal.current.close();
      setMessage('Đã xóa kế hoạch khỏi danh sách.');
      if (remaining.length) {
        try {
          showPlan(await read(api+'/'+remaining[0].id));
        } catch {
          setMessage('Đã xóa kế hoạch khỏi danh sách. Hãy chọn lại kế hoạch cần mở.');
        }
      }
    } catch(err) {
      setPanel({...panel,error:err.status===409
        ? 'Kế hoạch đã thay đổi. Hãy tải lại trang và chọn phiên bản mới nhất.'
        : err.name==='TimeoutError'
          ? 'Máy chủ phản hồi chậm. Bạn có thể thử lại hoặc đóng hộp và tải lại danh sách.'
          : err.message});
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if(busy) return;
    const days=plan.days.filter(d=>d.items.length).map(d=>({
      day:d.day,name:d.name.trim() || week[d.day-1],
      items:d.items.map(({exerciseId,phase,sets,reps,maxReps,seconds,rest})=>({exerciseId,phase,sets,reps,maxReps,seconds,rest}))
    }));
    if (!canSaveSchedule) return;
    const inRange=(value,min,max)=>Number.isInteger(value) && value>=min && value<=max;
    const invalid=days.find(d=>d.items.some(i=>
      !inRange(i.sets,1,20) || !inRange(i.rest,0,3600) ||
      (i.seconds!=null ? !inRange(i.seconds,1,3600) : !inRange(i.reps,1,999)) ||
      (i.maxReps!=null && !inRange(i.maxReps,i.reps,999))));
    if(invalid || !plan.name.trim()) {
      if(invalid) setDay(invalid.day);
      setPreview(false); setMessage('Kiểm tra tên kế hoạch, số hiệp, khoảng lặp và thời gian nghỉ.'); return;
    }
    setBusy(true);
    try {
      let result;
      await postWithCsrf(plan.id?api+'/'+plan.id+'/versions':api,JSON.stringify({name:plan.name.trim(),sessionsPerWeek:sessionCount || null,days}),'application/json',
        async (url,options)=>{
          const response=await fetch(url,options);
          if(options.method==='POST' && response.ok) result=await response.clone().json();
          return response;
        });
      const saved={...plan,days:plan.days.filter(d=>d.items.length),id:result.id,version:(plan.version || 0)+1,name:plan.name.trim()};
      setPlans([saved,...plans.filter(p=>p.id!==plan.id)]);
      setPlan(saved); setDirty(false); setPreview(true); setMessage('Đã lưu kế hoạch.');
    } catch(err) {
      setMessage(err.status===400 ? 'Kiểm tra chỉ tiêu và trạng thái bài tập.'
        : err.status===409 ? 'Kế hoạch đã thay đổi. Hãy tải lại phiên bản mới nhất.'
        : err.status ? err.message : 'Chưa kết nối được với máy chủ. Vui lòng thử lưu lại.');
    }
    finally {setBusy(false);}
  }
  if(!library) return <p role="status">{message || 'Đang tải lịch và thư viện…'}</p>;
  const find=id=>library.find(e=>e.id===Number(id));
  const picked=find(exercise);
  const candidates=library.filter(e=>!dayExerciseIds.has(e.id)
    && (!panel?.old || e.muscle===panel.old.muscle)
    && [exerciseTitle(e),e.muscle,e.equipment].join(' ').toLowerCase().includes(query.toLowerCase()));
  const today = (new Date().getDay() + 6) % 7;
  const dayMuscles = [...new Set(items.filter(i=>i.phase==='MAIN').map(i=>i.muscle))].join(', ');
  return <section className="weekly">
    <div className="wp-actions">
      <select aria-label="Kế hoạch đã lưu" disabled={busy} value={plan.id || ''} onChange={e=>open(e.target.value)}>
        <option value="">Kế hoạch mới</option>
        {plans.map(p=><option key={p.id} value={p.id}>{p.name} · v{p.version}</option>)}
      </select>
      <button disabled={busy} onClick={()=>open(null)}>+ Tạo mới</button>
      {plan.id && <button disabled={busy} onClick={()=>setPanel({archive:true})}>Xóa khỏi danh sách</button>}
    </div>
    <header className="wp-head">
      <p className="wp-tags">
        <span><Target size={16} aria-hidden="true"/>{goals[plan.goal || profile.goal]}</span>
        <span><TrendingUp size={16} aria-hidden="true"/>{{BEGINNER:"Mới bắt đầu",REGULAR:"Tập thường xuyên",ADVANCED:"Nhiều kinh nghiệm"}[plan.experience || profile.experience]}</span>
      </p>
      {preview?<h2 className="wp-title">{plan.name}</h2>:<label>Tên kế hoạch<input maxLength={100} value={plan.name} onChange={e=>edit({name:e.target.value})}/></label>}
      <p className="wp-meta"><Dumbbell size={16} aria-hidden="true"/>Lịch {sessionCount || sessionDays.length} buổi/tuần · {plan.days.reduce((sum,d)=>sum+d.items.length,0)} bài mỗi tuần</p>
    </header>
    <div className="wp-week">{week.map((label,i)=>{
      const d=plan.days.find(v=>v.day===i+1);
      const training = isTrainingDay(i+1);
      const disabled = scheduleLocked && !training;
      return <button key={label} data-rest={!training || undefined} disabled={disabled} aria-pressed={!disabled && day===i+1} onClick={()=>setDay(i+1)}>
        <span>{i===today ? 'Hôm nay' : i===6 ? 'Chủ nhật' : 'Thứ ' + (i+2)}</span><small>{d?.items.length ? d.name || d.items.length+' bài' : training ? 'Chưa xếp bài' : 'Nghỉ'}</small>
      </button>;
    })}</div>
    {!preview && <div className="wp-actions">
      <button type="button" onClick={()=>setPanel({schedule:true,count:sessionCount,
        selected:sessionDays.map(d=>d.day)})}><CalendarDays size={16} aria-hidden="true"/>Ngày tập</button>
      {sessionCount ? <span>{sessionDays.length}/{sessionCount} ngày đã chọn</span> : null}
    </div>}
    {!canEditDay ? <p>Nghỉ</p> : preview?<h2 className="wp-day-title">{current.name || week[day-1]} <small>{items.length} bài{dayMuscles && ' · ' + dayMuscles}</small></h2>:<label>Tên buổi tập<input value={current.name} maxLength={100} placeholder="Ví dụ · Thân trên A" onChange={e=>update({name:e.target.value})}/></label>}
    {picked && canEditDay && !dayExerciseIds.has(picked.id) && <div className="wp-actions">
      <button type="button" disabled={busy || items.length>=30} onClick={()=>{
        setPreview(false);
        selectExercise(picked,'MAIN');
      }}>Thêm {exerciseTitle(picked)} vào bài tập chính · {day===7 ? 'Chủ nhật' : 'Thứ '+(day+1)}</button>
    </div>}
    {!items.length && <p>Chưa xếp bài</p>}
    {Object.entries(phases).map(([phase,title])=><section key={phase}>
      {(!preview || items.some(i=>i.phase===phase)) && <div className="wp-actions"><h3>{title}</h3>
        {!preview && <button disabled={items.length>=30 || !canEditDay} onClick={()=>{setQuery(''); setPanel({phase});}}>+ Thêm bài</button>}</div>}
      {items.map((item,index)=>{
        if(item.phase!==phase) return null;
        const e=find(item.exerciseId);
        function number(key,label,min,max,optional=false) {
          return <label>{label}<input type="number" min={min} max={max} required={!optional} value={item[key]??''}
            onChange={ev=>change(index,{[key]:ev.target.value===''?null:Number(ev.target.value)})}/></label>;
        }
        const openGuide=()=>setPanel({guide:e,phase,index,old:item});
        const openSwap=()=>{setQuery('');setPanel({phase,index,old:item});};
        const title=e?exerciseTitle(e):item.name+' · Đã ẩn';
        if (preview && phase!=='MAIN') return <button type="button" className="wp-compact" key={index} disabled={!e} onClick={openGuide}>
          <ExerciseThumbnail exercise={e}/><strong>{title}</strong><span>{amount(item)}</span><ChevronRight size={18} aria-hidden="true"/>
        </button>;
        const order=items.slice(0,index+1).filter(i=>i.phase===phase).length;
        return <article className="card wp-card" key={index}>
          <div className="wp-row">
            <button type="button" className="wp-thumbnail-button" disabled={!e} onClick={openGuide} aria-label={'Xem hướng dẫn ' + item.name}>
              <ExerciseThumbnail exercise={e}/><span className="wp-order" aria-hidden="true">{order}</span>
            </button>
            <div className="wp-body">
              <h3>{title}</h3>
              {preview || !e
                ? <p className="wp-target"><strong>{amount(item)}</strong><span><Timer size={16} aria-hidden="true"/>Nghỉ {item.rest} giây</span></p>
                : <div className="wp-values">{number('sets','Hiệp',1,20)}
                  {usesTime(e)?number('seconds','Giây',1,3600):<>{number('reps','Lần',1,999)}{number('maxReps','Tối đa',item.reps,999,true)}</>}
                  {number('rest','Nghỉ (giây)',0,3600)}</div>}
              <MuscleChips primary={item.muscle} secondary={e?.secondaryMuscles}/>
              {e?.equipment && <p className="wp-equipment">{e.equipment}</p>}
              <div className="wp-actions">
                <button type="button" onClick={openSwap}><RefreshCw size={16} aria-hidden="true"/>Đổi bài</button>
                {e && <button type="button" className="wp-ghost" onClick={openGuide}><Play size={16} aria-hidden="true"/>Hướng dẫn</button>}
                {!preview && <>
                  {[-1,1].map(dir=><button type="button" className="wp-ghost" key={dir} disabled={items[index+dir]?.phase!==phase} onClick={()=>move(index,dir)}>{dir<0?'Lên':'Xuống'}</button>)}
                  <button type="button" className="wp-ghost" onClick={()=>update({items:items.filter((_,i)=>i!==index)})}>Bỏ bài</button></>}
              </div>
            </div>
            {e && <div className="wp-map"><MuscleMap primary={e.muscle} secondary={e.secondaryMuscles}/></div>}
          </div>
        </article>;
      })}
    </section>)}
    <Toast message={message} tone={message.startsWith('Đã ') ? 'success' : message.startsWith('Đơn vị') ? 'info' : 'error'} onClose={()=>setMessage('')}/>
    <div className="wp-actions">{!preview && (items.length>0 || current.selected) && <button onClick={()=>{
      const remaining=plan.days.filter(d=>d.day!==day);
      edit({days:remaining});
      setDay(remaining.find(d=>d.items.length || d.selected)?.day || 1);
    }}>Bỏ ngày tập</button>}<button onClick={()=>setPreview(!preview)}>{preview?'Chỉnh sửa':'Xem trước'}</button>
      <button className="btn-primary" disabled={busy || !dirty || !canSaveSchedule} onClick={save}>{busy && !panel?.archive?'Đang lưu…':'Lưu kế hoạch'}</button></div>
    {panel && <dialog className={panel.schedule || panel.archive ? "wp-schedule-dialog" : undefined} ref={modal} aria-labelledby="wp-panel-title" onClose={()=>setPanel(null)} onCancel={event=>{event.preventDefault(); if (!busy) dismiss();}}
      onClick={event=>{if(!busy && event.target===event.currentTarget) dismiss();}}>
      <div className="wp-panel">
      <header className="wp-panel-header">
        <h2 id="wp-panel-title">{panel.archive ? 'Xóa khỏi danh sách' : panel.schedule ? 'Ngày tập' : panel.guide ? exerciseTitle(panel.guide) : panel.old ? 'Đổi bài ' + panel.old.name : 'Thêm bài · ' + phases[panel.phase]}</h2>
        <button className="wp-close" type="button" aria-label="Đóng" disabled={busy} onClick={()=>dismiss()}><X size={20} aria-hidden="true"/></button>
      </header>
      {panel.archive ? <>
        <p>Ẩn kế hoạch <strong>{plan.name}</strong> khỏi danh sách. Các phiên bản đã lưu và dữ liệu dùng cho lịch sử vẫn được giữ.</p>
        {dirty && <p>Thay đổi chưa lưu trong trình chỉnh sửa sẽ bị bỏ.</p>}
        {panel.error && <p role="alert">{panel.error}</p>}
        <div className="wp-actions wp-dialog-actions">
          <button type="button" autoFocus disabled={busy} onClick={()=>dismiss()}>Hủy</button>
          <button type="button" className="btn-primary" disabled={busy} onClick={archive}>
            {busy ? 'Đang xử lý…' : 'Xác nhận xóa khỏi danh sách'}
          </button>
        </div>
      </> : panel.schedule ? <>
        <label>Số buổi mỗi tuần <select value={panel.count} onChange={e=>setPanel({...panel,count:Number(e.target.value) || ''})}>
          <option value="">Linh hoạt</option>
          {week.map((_,i)=><option key={i} value={i+1}>{i+1} buổi</option>)}
        </select></label>
        <p aria-live="polite">{panel.count ? 'Đã chọn ' + panel.selected.length + '/' + panel.count + ' ngày' : 'Đã chọn ' + panel.selected.length + ' ngày'}</p>
        <div className="wp-day-choices" role="group" aria-label="Chọn ngày tập">
          {week.map((label,i)=>{
            const weekday=i+1;
            const selected=panel.selected.includes(weekday);
            const hasExercises=plan.days.some(d=>d.day===weekday && d.items.length);
            return <button type="button" key={label} aria-pressed={selected}
              disabled={selected ? hasExercises : Boolean(panel.count && panel.selected.length>=panel.count)}
              onClick={()=>setPanel({...panel,selected:selected ? panel.selected.filter(d=>d!==weekday) : [...panel.selected,weekday]})}>
              {label}
            </button>;
          })}
        </div>
        <div className="wp-actions wp-dialog-actions">
          <button type="button" onClick={()=>dismiss()}>Hủy</button>
          <button type="button" className="btn-primary" disabled={Boolean(panel.count && panel.selected.length!==panel.count)}
            onClick={()=>{
              setSessionCount(panel.count);
              edit({days:panel.selected.map(weekday=>({
                ...(plan.days.find(d=>d.day===weekday) || {day:weekday,name:'',items:[]}),selected:true
              }))});
              if (panel.selected.length && !panel.selected.includes(day)) setDay(panel.selected[0]);
              setMessage('Đã cập nhật ngày tập. Nhớ lưu kế hoạch.');
              dismiss();
            }}>Lưu ngày tập</button>
        </div>
      </> : panel.guide?<>
        <div className="wp-guide-summary">
          <MuscleMap primary={panel.guide.muscle} secondary={panel.guide.secondaryMuscles}/>
          <div><MuscleChips primary={panel.guide.muscle} secondary={panel.guide.secondaryMuscles}/><p className="wp-equipment">{panel.guide.equipment}</p></div>
        </div>
        {panel.guide.animationSlug?<><ExerciseAnimation exercise={panel.guide}/><LocalizedExercise exercise={panel.guide} collapsible/></>:<><h3>Lưu ý về form</h3><p>{panel.guide.safety}</p><details><summary>Cách thực hiện</summary><p>{panel.guide.instructions}</p></details></>}
        <button type="button" className="wp-wide" onClick={()=>{setQuery('');setPanel({...panel,guide:null});}}><RefreshCw size={16} aria-hidden="true"/>Đổi bài khác</button></>:
        <>{panel.old && <p className="wp-meta">Cùng nhóm cơ chính · {panel.old.muscle}</p>}
        <input aria-label="Tìm bài" placeholder="Tên bài, nhóm cơ, dụng cụ" value={query} onChange={ev=>setQuery(ev.target.value)}/>
        {!candidates.length && <p>Chưa có bài phù hợp.</p>}
        {candidates.map(e=><article className="wp-option" key={e.id}>
          <ExerciseThumbnail exercise={e}/>
          <div><strong>{exerciseTitle(e)}</strong><small>{e.muscle} · {e.equipment} · {usesTime(e) ? 'Theo thời lượng' : 'Theo số lần (rep)'}</small>
          {plan.days.filter(d=>d.items.some(i=>i.exerciseId===e.id)).map(d=><small key={d.day}> Đã có ở {week[d.day-1]}</small>)}
          </div><button type="button" aria-label={'Chọn ' + exerciseTitle(e)} onClick={()=>selectExercise(e,panel.phase,panel.index)}>Chọn bài này</button>
        </article>)}</>}
      </div>
    </dialog>}
  </section>;
}
