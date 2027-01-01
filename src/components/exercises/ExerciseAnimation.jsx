import React, { useEffect, useRef, useState } from 'react';
import gymplan from './gymplan.json';
import { localGifId } from '../../utils/exercises/media.js';

export function ExerciseAnimation({ exercise }) {
  const gif = exercise.mediaSource === "GYMPLAN" ? null : localGifId(exercise.animationSlug);
  const video = exercise.mediaSource === "GIF" ? null : gymplan[exercise.animationSlug]?.video;
  const [useVideo, setUseVideo] = useState(Boolean(video));
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const player = useRef(null);

  const path = import.meta.env.BASE_URL + (useVideo ? 'gymplan/' + video : 'gymvisual/' + gif);
  const playing = expanded && !failed;
  const action = playing ? 'Dừng minh họa' : 'Phát minh họa';
  useEffect(() => {
    const element = player.current;
    if (!playing || !useVideo || !element) return;
    // Switching from GIF can mount the video outside Chrome's autoplay viewport.
    element.play().catch(error => {
      if (error.name !== 'AbortError' && player.current === element) setFailed(true);
    });
  }, [playing, useVideo, path]);

  if (!gif && !video) return <p className="exercise-preview exercise-preview--empty">Chưa có minh họa</p>;

  function toggle() {
    setFailed(false);
    setExpanded(!playing);
  }

  return <div className={useVideo ? 'exercise-preview exercise-preview--wide' : 'exercise-preview'}>
    <button type="button" className="exercise-media-toggle" aria-pressed={playing}
      aria-label={action + ' ' + exercise.name} onClick={toggle}>
      {playing && useVideo
        ? <video ref={player} className="exercise-media-image" src={path + '.mp4'} autoPlay muted loop playsInline
            aria-label={'Video ' + exercise.name} onError={() => setFailed(true)} />
        : <img className="exercise-media-image" loading="lazy" alt=""
            src={path + (playing ? '.gif' : '.jpg')} onError={playing ? () => setFailed(true) : undefined} />}
      <span>{action}</span>
    </button>
    {gif && video && <button type="button" className="text-link" onClick={() => {
      setUseVideo(!useVideo);
      setFailed(false);
      setExpanded(true);
    }}>{useVideo ? 'Xem GIF Gym Visual' : 'Xem video GymPlan'}</button>}
    {failed && <p role="status">Chưa tải được minh họa. Bấm phát để thử lại.</p>}
    <p className="exercise-credit">{useVideo
      ? <a href="https://github.com/namnq/workout-free-videos">GymPlan · CC0</a>
      : <a href="https://gymvisual.com/">Gym Visual</a>}</p>
  </div>;
}
