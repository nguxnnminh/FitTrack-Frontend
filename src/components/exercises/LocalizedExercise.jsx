import React from 'react';
import gymplan from './gymplan.json';
import { useResource } from '../../hooks/exercises/useResource.js';
import { muscleLabel } from '../../utils/exercises/labels.js';
import { MuscleMap } from './MuscleMap.jsx';

function GuideSection({ title, collapsible, children }) {
  return collapsible
    ? <details><summary>{title}</summary>{children}</details>
    : <section className="card fitness-info-card"><h2>{title}</h2>{children}</section>;
}

export function LocalizedExercise({ exercise, collapsible = false }) {
  const current = gymplan[exercise.animationSlug];
  const { data, error } = useResource(current ? null : import.meta.env.BASE_URL + 'gymvisual/vi.json');
  const details = current ?? data?.[exercise.animationSlug.slice('gymvisual-'.length)];
  if (!details) return <p role="status">{error || data
    ? 'Chưa tải được nội dung tiếng Việt. Bạn có thể tải lại trang.'
    : 'Đang tải nội dung tiếng Việt…'}</p>;

  const formNotes = <section className="card fitness-info-card fitness-cues">
    <h2>{current || collapsible ? 'Lưu ý về form' : 'Lưu ý kỹ thuật'}</h2>
    {Array.isArray(details.cues)
      ? <ul>{details.cues.map(note => <li key={note}>{note}</li>)}</ul>
      : <p>{details.cues}</p>}
  </section>;

  return <div className={collapsible ? 'wp-guide' : undefined} style={collapsible ? undefined : { display: 'contents' }}>
    {!collapsible && !current && details.description && <p>{details.description}</p>}
    {!collapsible && <section className="card fitness-info-card">
      <h2>{details.target === 'Hệ tim mạch' ? 'Vận động tim mạch' : 'Cơ tác động'}</h2>
      <div className="exercise-targets">
        <MuscleMap primary={exercise.muscle} secondary={details.secondary.join(', ')} />
      <div><p><strong>Nhóm cơ tác động</strong> {muscleLabel(details.target)}</p>
      {details.secondary.length > 0 && <p><strong>Cơ hỗ trợ</strong> {details.secondary.join(', ')}</p>}
      {current && <p><strong>Trình độ</strong> {current.level}</p>}</div>
      </div>
    </section>}
    <div className={collapsible ? undefined : 'guide-column'}>
    {collapsible && formNotes}
    {details.steps?.length > 0 && <GuideSection title="Cách thực hiện" collapsible={collapsible}>
      {details.setup && details.equipment === exercise.equipment && <p><strong>Chuẩn bị</strong> · {details.setup}</p>}
      <ol className="exercise-steps">
        {details.steps.map((step, index) => <li key={index}>{step}</li>)}
      </ol>
      {details.reference?.startsWith('https://gymnha.com/exercises/') &&
        <small className="exercise-source">FitTrack biên soạn · Đối chiếu với{' '}
          <a href={details.reference} target="_blank" rel="noreferrer">GymNha</a>
        </small>}
    </GuideSection>}
    </div>
    <div className={collapsible ? undefined : 'guide-column'}>
    {!collapsible && formNotes}
    {current && <>
      <GuideSection title="Mẹo" collapsible={collapsible}>
        <ul>{current.tips.map((tip, index) => <li key={index}>{tip}</li>)}</ul>
      </GuideSection>
    </>}
    {(current || collapsible && details.description) && <GuideSection title="Về bài tập này" collapsible={collapsible}>
        <p>{details.description}</p>
        {current && <small className="exercise-source">Nguồn{' '}
          <a href={current.reference} target="_blank" rel="noreferrer">GymPlan · CC0</a>
        </small>}
      </GuideSection>}
    </div>
  </div>;
}