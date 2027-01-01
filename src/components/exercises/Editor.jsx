import React from 'react';

export function SelectField({ name, label, values, value, all = false }) {
  return <label className="field">{label}<select name={name} defaultValue={value}>
    {all && <option value="">Tất cả</option>}
    {Object.entries(values).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
  </select></label>;
}

