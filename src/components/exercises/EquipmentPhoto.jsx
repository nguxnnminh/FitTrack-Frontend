import React, { useState } from 'react';
import { equipmentLabel } from '../../utils/exercises/labels.js';

const photos = import.meta.glob('../../assets/repdb/equipment/*.webp', {
  eager: true, query: '?url', import: 'default',
});

const byEquipment = {
  'Barbell & rack': 'barbell',
  'Dumbbell': 'dumbbell',
  'Cable': 'cable',
  'EZ bar': 'ez-bar',
  'Pull-up bar': 'pull-up-bar',
  'Chest press machine': 'chest-fly-machine',
  'Bench': 'flat-bench',
  'Ab wheel': 'ab-wheel',
  'Decline bench': 'decline-bench',
  'BOSU ball': 'bosu-ball',
  'Kettlebell': 'kettlebell',
  'Plyo box': 'plyo-box',
  'Rowing machine': 'rower',
  'Smith machine': 'smith-machine',
};

// Specific variants override generic equipment labels.
const byMovement = {
  'machine-chest-fly': 'chest-fly-machine',
  'banded-lateral-walk': 'loop-band',
  'bench-leg-pull-in': 'flat-bench',
  'gymvisual-0574': null,
  'gymplan-c07': 'chest-fly-machine',
  'gymplan-k02': 'smith-machine',
  'gymplan-cd01': 'rower',
  'gymplan-rd01': null,
  'gymplan-u05': null,
  'gymplan-g02': null,
  'gymplan-v06': null,
};

const labels = {
  'pull-up-bar': 'Pull-up bar',
  'decline-bench': 'Decline bench',
  'flat-bench': 'Flat bench',
  'barbell': 'Barbell & rack',
  'rower': 'Rowing machine',
  'smith-machine': 'Smith machine',
  'dumbbell': 'Dumbbell',
  'chest-fly-machine': 'Pec deck',
  'loop-band': 'Resistance band',
  'ab-wheel': 'Ab wheel',
  'ez-bar': 'EZ bar',
  'cable': 'Cable',
  'bosu-ball': 'BOSU ball',
  'kettlebell': 'Kettlebell',
  'plyo-box': 'Plyo box',
};

export function EquipmentPhoto({ exercise }) {
  const [failed, setFailed] = useState(false);
  const slug = Object.hasOwn(byMovement, exercise.animationSlug)
    ? byMovement[exercise.animationSlug]
    : byEquipment[exercise.equipment.split(', ')[0]];
  const url = photos['../../assets/repdb/equipment/' + slug + '.webp'];
  if (!url || failed) return null;

  return <dd className="equipment-photo">
    <img src={url} alt={labels[slug] || exercise.equipment} loading="lazy" onError={() => setFailed(true)} />
    {labels[slug] && labels[slug] !== equipmentLabel(exercise.equipment) && <span>{labels[slug]}</span>}
    <small>Ảnh: <a href="https://repdb.co">RepDB</a> · <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></small>
  </dd>;
}
