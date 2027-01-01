export const registrationPasswordHint = 'Dùng 8–128 ký tự, có ít nhất một chữ số và một ký tự đặc biệt.';

export function validNewPassword(password) {
  const length = [...password].length;
  return length >= 8 && length <= 128 && /\p{Nd}/u.test(password) && /[\p{P}\p{S}]/u.test(password);
}

export function registrationPasswordStrength(password) {
  if (!password) return 0;
  if (!validNewPassword(password)) return 1;
  const characters = [...password];
  return characters.length >= 14 && new Set(characters).size >= 8 ? 3 : 2;
}
