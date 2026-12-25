import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Aktuelle Zeit, regelmäßig aufgefrischt und sofort beim Zurückkehren in die App. */
export function useJetzt(taktMs: number): number {
  const [jetzt, setJetzt] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setJetzt(Date.now());
    const timer = setInterval(tick, taktMs);
    const abo = AppState.addEventListener('change', tick);
    return () => {
      clearInterval(timer);
      abo.remove();
    };
  }, [taktMs]);
  return jetzt;
}
