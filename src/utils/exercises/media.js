// The local demo may use a separate Vite config with its own public assets.
const localIds = import.meta.env.VITE_GYM_VISUAL_IDS;

export function localGifId(slug) {
  const id = slug?.match(/^gymvisual-(\d+)$/)?.[1];
  return id && (!localIds || localIds.includes(id)) ? id : null;
}
