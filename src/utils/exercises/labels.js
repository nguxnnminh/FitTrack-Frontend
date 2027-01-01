import gymplan from '../../components/exercises/gymplan.json';
export const legacyMuscles = ['Ngực', 'Lưng/xô', 'Vai', 'Tay trước', 'Tay sau', 'Bụng', 'Đùi trước', 'Mông', 'Đùi sau', 'Bắp chân', 'Tim mạch', 'Cẳng tay', 'Hông', 'Đùi trong', 'Đùi ngoài', 'Cẳng chân', 'Cổ', 'Bàn tay', 'Bàn chân'];

export const muscles = ["Abductors (hông ngoài)", "Adductors (đùi trong)", "Bàn chân", "Bàn tay", "Bắp chân", "Bụng", "Cơ thang", "Cẳng tay", "Cổ", "Cột sống ngực", "Full body & cardio", "Hip flexors", "IT band", "Lưng dưới", "Lưng giữa", "Lưng trên", "Lưng/xô", "Mông", "Ngực", "Obliques", "Rotator cuff", "Tay sau", "Tay trước", "Tibialis", "Vai", "Vai sau", "Xô", "Đùi sau", "Đùi trước"];
export const adminEquipment = ["Ab wheel", "BOSU ball", "Barbell & rack", "Barbell & rack, Bench", "Bench", "Bodyweight", "Cable", "Cable, Bench", "Chest press machine", "Decline bench", "Dip bars", "Dumbbell", "Dumbbell, Bench", "Dumbbell, Stability ball", "EZ bar", "EZ bar, Bench", "Foam roller", "Jump rope", "Kettlebell", "Machine", "Massage ball", "Plate", "Plyo box", "Pull-up bar", "Resistance band", "Rowing machine", "Smith machine", "Stability ball", "Stationary bike", "Treadmill"];
export const equipment = adminEquipment.filter(value => !value.includes(","));
export const equipmentLabel = value => value;
export const equipmentOptions = values => Object.fromEntries(values.map(value => [value, equipmentLabel(value)]));
export const muscleLabel = value => value === 'Tim mạch' ? 'Cardio' : value;
export const muscleOptions = Object.fromEntries(muscles.map(value => [value, muscleLabel(value)]));
export const options = values => Object.fromEntries(values.map(value => [value, value]));

const shortTitleWords = new Set(['a', 'an', 'and', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);

export function exerciseTitle(exercise) {
  if (exercise.guideCustom) return exercise.alias;
  if (gymplan[exercise.animationSlug]) return gymplan[exercise.animationSlug].name;
  if (!exercise.animationSlug?.startsWith('gymvisual-')) return exercise.alias;

  const words = exercise.name.split(/(\s+|-)/);
  return words.map((word, index) => {
    const lower = word.toLowerCase();
    if (/^(ez|jm|bosu|rpe)$/i.test(word)) return word.toUpperCase();
    if (index > 0 && index < words.length - 1 && shortTitleWords.has(lower)) return lower;
    return lower.replace(/[a-z]/, letter => letter.toUpperCase());
  }).join('');
}

