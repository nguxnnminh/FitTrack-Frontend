import { DifficultyField } from './Difficulty.jsx';
import React from 'react';
import { adminEquipment, legacyMuscles, muscleOptions, options, equipmentOptions } from '../../utils/exercises/labels.js';

export function SelectField({ name, label, values, value, all = false }) {
  return <label className="field">{label}<select name={name} defaultValue={value}>
    {all && <option value="">Tất cả</option>}
    {Object.entries(values).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
  </select></label>;
}

export function Editor({ item, pending, close, submit }) {
  const fields = { name: ['Tên gốc', 150], alias: ['Tên tiếng Việt', 150], secondaryMuscles: ['Cơ phụ', 200],
    instructions: ['Kỹ thuật', 2000], safety: ['Lưu ý', 500] };
  return <form className="card exercise-form" onSubmit={event => {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    input.bodyweight = input.bodyweight === 'true';
    submit(input);
  }}>
    <h2>{item.id ? 'Sửa bài tập' : 'Thêm bài tập'}</h2>
    {Object.entries(fields).map(([name, [label, maxLength]]) => <label key={name} className="field">
      {label}<input name={name} maxLength={maxLength} required={name !== 'secondaryMuscles'} defaultValue={item[name] || ''} />
    </label>)}
    <SelectField name="muscle" label="Nhóm cơ" values={{ ...options(legacyMuscles), ...muscleOptions }} value={item.muscle} />
    <SelectField name="equipment" label="Thiết bị" values={equipmentOptions(adminEquipment)} value={item.equipment} />
    <DifficultyField value={item.difficulty} />
    <SelectField name="tracking" label="Cách ghi" values={{ REPS: 'Số lần', TIME: 'Thời lượng' }} value={item.tracking} />
    <SelectField name="bodyweight" label="Dùng trọng lượng cơ thể" values={{ false: 'Không', true: 'Có' }} value={String(item.bodyweight ?? false)} />
    <div className="exercise-controls"><button className="btn-primary" disabled={pending}>Lưu bài tập</button>
      <button type="button" onClick={close}>Hủy</button></div>
  </form>;
}
