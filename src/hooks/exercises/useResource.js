import { useEffect, useState } from 'react';
import { request } from '../../api/exercises/exercises.js';

export function useResource(url, version) {
  const [result, setResult] = useState({ url });
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setResult({ url });
    request(url, { signal: controller.signal }).then(data => setResult({ url, data })).catch(error => {
      if (!controller.signal.aborted) setResult({ url, error });
    });
    return () => controller.abort();
  }, [url, version]);
  return result.url === url ? result : {};
}
