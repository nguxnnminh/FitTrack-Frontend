import React from 'react';

// Mỗi vùng: [tên, nhóm lọc trong app, từ khóa nhận diện cơ phụ, nét vẽ nửa trái (được lật sang phải)]
const NECK = ['Cổ', 'Cổ', /cổ(?! tay| chân)/, 'M54 29L59 30V39L54 36Z'];
const FOREARM = ['Cẳng tay', 'Cẳng tay', /cẳng tay|cổ tay/, 'M24 91Q30 88 32 93L25 126L18 124Z'];
const HAND = ['Bàn tay', 'Bàn tay', /bàn tay/, 'M18 129L24 130L21 143L15 141Z'];
const FOOT = ['Bàn chân', 'Bàn chân', /bàn chân/, 'M43 239H51L52 249H39Z'];
const OUTER = ['Hông ngoài', 'Abductors (hông ngoài)', /abductor|hông ngoài/, 'M38 117L42 112L44 128L38 137Z'];
const FRONT = [NECK,
  ['Cơ thang', 'Cơ thang', /cầu vai|cơ thang/, 'M53 36L59 41H44Z'],
  ['Vai', 'Vai', /(?<!cầu )vai(?! sau)|delta/, 'M43 42Q30 42 28 58Q34 64 37 58L45 45Z'],
  ['Ngực', 'Ngực', /ngực(?! sau)/, 'M45 43H59V61Q50 69 38 60L39 52Z'],
  ['Tay trước', 'Tay trước', /tay trước|nhị đầu/, 'M29 63Q35 60 36 66L32 88L25 86Z'],
  FOREARM, HAND,
  ['Bụng', 'Bụng', /bụng(?! chéo)|cơ lõi/, 'M51 68H59V78H51ZM51 80H59V90H51ZM51 92H59V102H51ZM51 104H59V121L53 114Z'],
  ['Liên sườn', 'Obliques', /liên sườn|cơ chéo|oblique/, 'M40 66L49 69L49 106L43 112L42 92Z'],
  ['Cơ gập hông', 'Hip flexors', /gập hông|hip flexor/, 'M43 115L55 123L53 133L44 126Z'],
  OUTER,
  ['IT band', 'IT band', /it band|dải chậu/, 'M38 139L42 132L43 177L39 179Z'],
  ['Đùi trước', 'Đùi trước', /đùi trước|tứ đầu/, 'M44 132L52 137L52 176Q48 184 45 178Z'],
  ['Đùi trong', 'Adductors (đùi trong)', /đùi trong|cơ khép|adductor/, 'M54 137L59 140L56 170L53 165Z'],
  ['Cẳng chân trước', 'Tibialis', /chày|cẳng chân|tibialis/, 'M43 192Q48 188 49 198L48 232L44 228Z'],
  ['Bắp chân', 'Bắp chân', /bắp chân|bắp chuối/, 'M51 192Q56 198 53 216L51 212Z'],
  FOOT];
const BACK = [NECK,
  ['Cơ thang', 'Cơ thang', /cầu vai|cơ thang/, 'M59 31L53 38L44 42L53 52L59 68Z'],
  ['Vai sau', 'Vai sau', /vai sau|delta sau/, 'M43 43Q30 43 28 58Q34 65 37 58L45 46Z'],
  ['Lưng trên', 'Lưng trên', /lưng trên|lưng(?! dưới| giữa)/, 'M45 47L51 53L54 63L40 61L47 56Z'],
  ['Xô', 'Xô', /xô|lưng(?! dưới| trên| giữa)/, 'M38 64L50 67L52 94L48 101L42 88Z'],
  ['Rotator cuff', 'Rotator cuff', /rotator cuff|chóp xoay/, 'M38 49L44 47L46 56L39 59Z'],
  ['Cột sống ngực', 'Cột sống ngực', /cột sống ngực/, 'M57 69H60V95H57Z'],
  ['Lưng giữa', 'Lưng giữa', /lưng giữa|trám/, 'M51 67L56 69V95L53 97Z'],
  ['Lưng dưới', 'Lưng dưới', /lưng dưới|thắt lưng|dựng sống/, 'M50 104L59 97V116H51Z'],
  ['Tay sau', 'Tay sau', /tay sau|tam đầu/, 'M29 63Q35 60 36 66L32 89L25 86Z'],
  FOREARM, HAND,
  ['Mông', 'Mông', /mông/, 'M45 119Q52 112 59 121V138Q49 148 43 136Z'],
  OUTER,
  ['Đùi sau', 'Đùi sau', /đùi sau|gân kheo/, 'M44 145L51 148L58 145L55 180L51 184L45 180Z'],
  ['Bắp chân', 'Bắp chân', /bắp chân|bắp chuối/, 'M44 193Q49 188 55 198L53 215L49 220Q42 214 43 204Z'],
  FOOT];
const SILHOUETTE = 'M60 27H53V36L38 40Q27 44 26 58L22 90L16 126L13 142Q17 149 22 143L27 128L34 94L38 72L41 100L41 120L38 134L39 180L42 190L41 214L43 236L37 251H53V238L57 210L56 190L58 172L60 140Z';
const MIRROR = 'translate(120 0) scale(-1 1)';


const backGroups = ['Lưng trên', 'Lưng giữa', 'Lưng dưới', 'Xô'];

export function MuscleMap({ primary, secondary, onPick }) {
  const others = (secondary || '').toLowerCase();
  const wholeBody = primary === 'Full body & cardio' || primary === 'Tim mạch';

  function region([name, group, words, d], mirrored) {
    const active = wholeBody || primary === group ||
      (primary === 'Lưng/xô' && backGroups.includes(group));
    const state = wholeBody && words.test(others) ? 'secondary' : active ? 'primary' : words.test(others) ? 'secondary' : 'idle';
    const fill = { primary: '#f4631f', secondary: '#f6b08f', idle: '#b9b9b5' }[state];
    const path = <path d={d} fill={fill} data-muscle={group} data-state={state}>
      <title>{name}</title>
    </path>;
    const attrs = { 'aria-label': group, tabIndex: mirrored ? -1 : 0 };
    return onPick
      ? <g key={name} {...attrs} role="button" aria-pressed={primary === group}
          onClick={() => onPick(group)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onPick(group);
            }
          }}>{path}</g>
      : <g key={name}>{path}</g>;
  }

  return <div className="muscle-map-wrap">
    <div className="muscle-map">
      {[['mặt trước', FRONT], ['mặt sau', BACK]].map(([side, regions]) =>
        <svg key={side} viewBox="0 0 120 260" aria-label={'Hình cơ thể ' + side}>
          <ellipse cx="60" cy="16" rx="10" ry="12" fill="#dededb" />
          {[undefined, MIRROR].map(transform => <g key={transform || 'left'} transform={transform}>
            <path d={SILHOUETTE} fill="#dededb" />
            {regions.map(item => region(item, Boolean(transform)))}
          </g>)}
        </svg>)}
    </div>
  </div>;
}
