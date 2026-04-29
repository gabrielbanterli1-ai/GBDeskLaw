export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function diasRestantes(isoDate: string): number {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const venc = new Date(isoDate);
  venc.setHours(0, 0, 0, 0);
  return Math.round((venc.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

export function isHoje(isoDate: string): boolean {
  const hoje = new Date();
  const d = new Date(isoDate);
  return (
    hoje.getFullYear() === d.getFullYear() &&
    hoje.getMonth() === d.getMonth() &&
    hoje.getDate() === d.getDate()
  );
}

export function isMesmoMes(isoDate: string, year: number, month: number): boolean {
  const d = new Date(isoDate);
  return d.getFullYear() === year && d.getMonth() === month;
}

export function isMesmoDia(isoDate: string, year: number, month: number, day: number): boolean {
  const d = new Date(isoDate);
  return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
}

export function urgencyColor(diasRestantes: number): 'success' | 'warning' | 'error' {
  if (diasRestantes < 0) return 'error';
  if (diasRestantes <= 3) return 'error';
  if (diasRestantes <= 7) return 'warning';
  return 'success';
}

export function urgencyLabel(dias: number): string {
  if (dias < 0) return `Vencido há ${Math.abs(dias)} dia${Math.abs(dias) !== 1 ? 's' : ''}`;
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  return `${dias} dias restantes`;
}

export function formatMonthYear(year: number, month: number): string {
  const d = new Date(year, month, 1);
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
