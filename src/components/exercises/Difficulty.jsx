import React, { useState } from 'react';
import { Star } from 'lucide-react';

const levels = [1, 2, 3, 4, 5];
const legacy = { BEGINNER: 1, INTERMEDIATE: 3, ADVANCED: 5 };

function rating(value) {
  return legacy[value] ?? Number(value);
}

function icon(level, selected) {
  return <Star aria-hidden="true" size={18} fill="currentColor" strokeWidth={0}
    className={level <= selected ? 'star-filled' : 'star-empty'} />;
}

export function Difficulty({ value }) {
  const selected = rating(value);
  if (!levels.includes(selected)) return 'Chưa có dữ liệu';
  return <span className="difficulty-stars" role="img" aria-label={`Độ khó ${selected} trên 5`}>
    {levels.map(level => <span key={level}>{icon(level, selected)}</span>)}
  </span>;
}

export function DifficultyField({ value, all = false }) {
  const [selected, setSelected] = useState(rating(value) || (all ? 0 : 1));
  return <div className="field difficulty-field" role="radiogroup" aria-label="Độ khó">
    <span>Độ khó</span>
    <div className="difficulty-stars">
      {levels.map(level => <label key={level}>
        <input type="radio" name="difficulty" value={level} checked={selected === level}
          aria-label={`Độ khó ${level} trên 5`} onChange={() => setSelected(level)} />
        {icon(level, selected)}
      </label>)}
    </div>
  </div>;
}
