import { DifficultyField } from '../exercises/Difficulty.jsx';
import React, { useState } from 'react';
import gymplan from '../exercises/gymplan.json';
import { ExerciseAnimation } from '../exercises/ExerciseAnimation.jsx';
import { localGifId } from '../../utils/exercises/media.js';
import { useResource } from '../../hooks/exercises/useResource.js';

// Cuộn tới biểu mẫu khi mở, vì nút Sửa có thể nằm cuối bảng
const reveal = node => node?.scrollIntoView({ block: 'start' });

const videos = Object.entries(gymplan).filter(([, entry]) => entry.video);

import { adminEquipment, legacyMuscles, muscleOptions, options, equipmentOptions } from '../../utils/exercises/labels.js';

import { SelectField } from '../exercises/Editor.jsx';

export function Editor({ item, pending, close, submit }) {
  const [media, setMedia] = useState(item.mediaSource ? item.mediaSource + ':' + item.animationSlug : item.id ? 'KEEP' : '');
  const sourceGuide = gymplan[item.animationSlug];
  const needsGuide = !sourceGuide && !item.guideCustom && item.animationSlug?.startsWith('gymvisual-');
  const { data: guides, error } = useResource(needsGuide || import.meta.env.VITE_GYM_VISUAL_IDS?.length
    ? import.meta.env.BASE_URL + 'gymvisual/vi.json' : null);
  const guide = item.guideCustom ? null : sourceGuide ?? guides?.[item.animationSlug?.slice(10)];
  const gifs = (import.meta.env.VITE_GYM_VISUAL_IDS ?? []).filter(id => localGifId('gymvisual-' + id) && guides?.[id]);
  const [previewSource, previewSlug] = media.split(':', 2);
  if (needsGuide && !guides && !error) return <p role="status">Đang tải nội dung bài tập…</p>;
  const fields = { name: ['Tên gốc', 150], alias: ['Tên tiếng Việt', 150], secondaryMuscles: ['Cơ phụ', 200] };
  return <form className="card exercise-form admin-editor" ref={reveal} onSubmit={event => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    input.bodyweight = input.bodyweight === 'true';
    if (media === 'KEEP') delete input.media;
    submit(input);
  }}>
    <h2>{item.id ? 'Sửa bài tập' : 'Thêm bài tập'}</h2>
    <fieldset><legend>Thông tin</legend>
    {Object.entries(fields).map(([name, [label, maxLength]]) => <label key={name} className="field">
      {label}<input name={name} maxLength={maxLength} required={name !== 'secondaryMuscles'} defaultValue={item[name] || ''} />
    </label>)}
    </fieldset>
    <fieldset><legend>Minh họa</legend>
    <label className="field admin-wide">Nguồn minh họa
      <select name="media" value={media} onChange={event => setMedia(event.target.value)}>
        {item.id && <option value="KEEP">Giữ nguồn hiện tại</option>}
        <option value="">Không có minh họa</option>
        <optgroup label="Video GymPlan">
          {videos.map(([slug, entry]) => <option key={slug} value={'GYMPLAN:' + slug}>{entry.name}</option>)}
        </optgroup>
        {gifs.length > 0 && <optgroup label="GIF Gym Visual local">
          {gifs.map(id => <option key={id} value={'GIF:gymvisual-' + id}>{guides[id].name || item.name || 'GIF ' + id} · {id}</option>)}
        </optgroup>}
        {media.startsWith('GIF:') && !gifs.includes(previewSlug.slice(10)) &&
          <option value={media}>GIF hiện tại · chưa có trên máy</option>}
      </select>
    </label>
    {(previewSlug || media === 'KEEP' && item.animationSlug) && <ExerciseAnimation key={media}
      exercise={{ ...item, name: item.name || 'Bài tập', animationSlug: previewSlug || item.animationSlug, mediaSource: previewSlug ? previewSource : item.mediaSource }} />}
    </fieldset>
    <fieldset><legend>Nội dung hướng dẫn</legend>
    {[
      ['instructions', 'Cách thực hiện', 2000, guide?.steps?.join('\n') || item.instructions],
      ['safety', 'Lưu ý về form', 500, Array.isArray(guide?.cues) ? guide.cues.join('\n') : guide?.cues || item.safety],
      ['preparation', 'Chuẩn bị', 1000, item.preparation ?? guide?.setup],
      ['tips', 'Mẹo', 2000, item.tips ?? guide?.tips?.join('\n')],
      ['description', 'Về bài tập này', 2000, item.description ?? guide?.description],
    ].map(([name, label, limit, value]) => <label className={name === 'instructions' ? 'field admin-wide' : 'field'} key={name}>{label}
      <textarea name={name} maxLength={limit} defaultValue={value || ''}
        required={name === 'instructions' || name === 'safety'} />
    </label>)}
    </fieldset>
    <fieldset><legend>Phân loại</legend>
    <SelectField name="muscle" label="Nhóm cơ" values={{ ...options(legacyMuscles), ...muscleOptions }} value={item.muscle} />
    <SelectField name="equipment" label="Thiết bị" values={equipmentOptions(adminEquipment)} value={item.equipment} />
    <DifficultyField value={item.difficulty} />
    <SelectField name="tracking" label="Cách ghi" values={{ REPS: 'Số lần', TIME: 'Thời lượng' }} value={item.tracking} />
    <SelectField name="bodyweight" label="Dùng trọng lượng cơ thể" values={{ false: 'Không', true: 'Có' }} value={String(item.bodyweight ?? false)} />
    </fieldset>
    <div className="exercise-controls admin-editor-actions">
      <button type="button" onClick={close}>Hủy</button>
      <button className="btn-primary" disabled={pending}>{pending ? 'Đang lưu…' : 'Lưu bài tập'}</button>
    </div>
  </form>;
}