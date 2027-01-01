export async function loadProfile(signal) {
  const response = await fetch('/api/v1/profile', { signal, cache: 'no-store' });
  if (response.status === 401) return { expired: true };
  if (!response.ok) throw new Error('Chưa tải được hồ sơ.');
  if (response.status !== 204) return response.json();
  const history = await fetch('/api/v1/measurements', { signal, cache: 'no-store' });
  if (history.status === 401) return { expired: true };
  if (!history.ok) throw new Error('Chưa tải được số đo.');
  const rows = await history.json();
  if (!rows.length) return null;
  const latest = {};
  for (const key of ['weightKg', 'heightCm', 'bodyFatPct']) {
    latest[key] = rows.find(row => row[key] != null)?.[key];
  }
  return { latest };
}

export const goals = {
  LOSE_WEIGHT: 'Giảm cân',
  FAT_LOSS: 'Giảm mỡ',
  GAIN_WEIGHT: 'Tăng cân',
  MUSCLE: 'Tăng cơ',
  RECOMPOSITION: 'Tăng cơ giảm mỡ',
  STRENGTH: 'Tăng sức mạnh',
  MAINTAIN: 'Duy trì vóc dáng',
  HEALTH: 'Cải thiện sức khỏe',
};

export const legacyWeightLabel = 'Quản lý cân nặng';
