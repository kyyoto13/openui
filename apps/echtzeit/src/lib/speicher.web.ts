// Im Browser kann localStorage gesperrt sein. Dann läuft die App ohne Speichern weiter.
export function lies(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export function schreibe(key: string, wert: string) {
  try {
    localStorage.setItem(key, wert);
  } catch {}
}
