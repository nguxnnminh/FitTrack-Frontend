import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';

// Đường cong mượt đi qua đúng các điểm đo, không vượt quá giá trị hai đầu đoạn
function smoothPath(points) {
  return points.reduce((path, point, index) => {
    if (!index) return `M${point.x} ${point.y}`;
    const previous = points[index - 1];
    const middle = (previous.x + point.x) / 2;
    return `${path} C${middle} ${previous.y} ${middle} ${point.y} ${point.x} ${point.y}`;
  }, '');
}

function recentWeights(rows) {
  const days = new Map();
  // UC2.2 trả về ngày mới nhất trước, lần ghi mới nhất đứng đầu trong ngày.
  for (const row of rows) {
    if (row.weightKg == null || days.has(row.measuredDate)) continue;
    days.set(row.measuredDate, row.weightKg);
    if (days.size === 7) break;
  }
  return Array.from(days, ([date, value]) => ({ date, value })).reverse();
}

function formatDate(date) {
  return date.split('-').reverse().join('/');
}

export function WeightTrend({ fallback }) {
  const [history, setHistory] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/v1/measurements', { signal: controller.signal, cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(rows => setHistory(recentWeights(rows)))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const latest = history?.at(-1);
  const weight = latest?.value ?? fallback;
  const values = history?.map(row => row.value) ?? [];
  const low = Math.min(...values);
  const range = Math.max(Math.max(...values) - low, 1);
  const points = values.length > 1 ? values.map((value, index) => ({
    x: 6 + 228 * index / (values.length - 1),
    y: 58 - (value - low) * 48 / range,
  })) : [];
  const line = smoothPath(points);
  const last = points.at(-1);
  const change = values.length > 1 ? Math.round((values.at(-1) - values[0]) * 10) / 10 : null;
  const kg = value => value.toLocaleString('vi-VN') + ' kg';

  return <>
    <div className="weight-plot">
      {last ? <>
        <svg viewBox="0 0 240 70" preserveAspectRatio="none" role="img"
          aria-label={history.map(row => formatDate(row.date) + ' · ' + kg(row.value)).join(', ')}>
          <path className="weight-area" d={`${line} L234 70 L6 70 Z`} />
          <path className="weight-line" d={line} />
          {points.map((point, index) => <rect key={history[index].date} x={point.x - 8} y="0" width="16" height="70" fill="transparent">
            <title>{formatDate(history[index].date)} · {kg(history[index].value)}</title>
          </rect>)}
        </svg>
        <span className="weight-dot" style={{ left: last.x / 2.4 + '%', top: last.y / .7 + '%' }} aria-hidden="true" />
      </> : <p className="weight-empty">{history === null && !failed ? 'Đang tải lịch sử…' : 'Đo thêm một ngày để thấy xu hướng'}</p>}
    </div>
    <p className="chart-figure">
      <span className="stat-value">{weight == null ? 'Chưa có dữ liệu' : kg(weight)}</span>
      {change !== null && <span className="chart-caption">{change > 0 ? '+' : ''}{kg(change)} qua {values.length} ngày đo</span>}
    </p>
    {latest && <time className="chart-caption" dateTime={latest.date}>Đo ngày {formatDate(latest.date)}</time>}
    {failed && <p role="status">Chưa tải được lịch sử cân nặng.</p>}
  </>;
}