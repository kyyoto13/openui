import 'expo-sqlite/localStorage/install';

export const lies = (key: string) => localStorage.getItem(key);
export const schreibe = (key: string, wert: string) => localStorage.setItem(key, wert);
