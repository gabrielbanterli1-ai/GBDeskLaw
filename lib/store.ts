import AsyncStorage from '@react-native-async-storage/async-storage';
import { Prazo, Audiencia } from './types';

const PRAZOS_KEY = '@lawdesk:prazos';
const AUDIENCIAS_KEY = '@lawdesk:audiencias';

// ─── PRAZOS ───────────────────────────────────────────────────────────────────

export async function getPrazos(): Promise<Prazo[]> {
  try {
    const raw = await AsyncStorage.getItem(PRAZOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function savePrazos(prazos: Prazo[]): Promise<void> {
  await AsyncStorage.setItem(PRAZOS_KEY, JSON.stringify(prazos));
}

export async function addPrazo(prazo: Prazo): Promise<void> {
  const prazos = await getPrazos();
  prazos.push(prazo);
  await savePrazos(prazos);
}

export async function updatePrazo(id: string, updates: Partial<Prazo>): Promise<void> {
  const prazos = await getPrazos();
  const idx = prazos.findIndex((p) => p.id === id);
  if (idx !== -1) {
    prazos[idx] = { ...prazos[idx], ...updates };
    await savePrazos(prazos);
  }
}

export async function deletePrazo(id: string): Promise<void> {
  const prazos = await getPrazos();
  await savePrazos(prazos.filter((p) => p.id !== id));
}

// ─── AUDIÊNCIAS ───────────────────────────────────────────────────────────────

export async function getAudiencias(): Promise<Audiencia[]> {
  try {
    const raw = await AsyncStorage.getItem(AUDIENCIAS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveAudiencias(audiencias: Audiencia[]): Promise<void> {
  await AsyncStorage.setItem(AUDIENCIAS_KEY, JSON.stringify(audiencias));
}

export async function addAudiencia(audiencia: Audiencia): Promise<void> {
  const audiencias = await getAudiencias();
  audiencias.push(audiencia);
  await saveAudiencias(audiencias);
}

export async function updateAudiencia(id: string, updates: Partial<Audiencia>): Promise<void> {
  const audiencias = await getAudiencias();
  const idx = audiencias.findIndex((a) => a.id === id);
  if (idx !== -1) {
    audiencias[idx] = { ...audiencias[idx], ...updates };
    await saveAudiencias(audiencias);
  }
}

export async function deleteAudiencia(id: string): Promise<void> {
  const audiencias = await getAudiencias();
  await saveAudiencias(audiencias.filter((a) => a.id !== id));
}
