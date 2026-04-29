import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatTime,
  diasRestantes,
  urgencyColor,
  urgencyLabel,
  isHoje,
  getDaysInMonth,
  getFirstDayOfMonth,
  generateId,
} from '../lib/dateUtils';

describe('dateUtils', () => {
  it('formatDate deve formatar data ISO para pt-BR', () => {
    const result = formatDate('2026-05-15T00:00:00');
    expect(result).toContain('15');
    expect(result).toContain('05');
    expect(result).toContain('2026');
  });

  it('formatTime deve retornar hora no formato HH:MM', () => {
    const result = formatTime('2026-05-15T14:30:00');
    expect(result).toContain('14');
    expect(result).toContain('30');
  });

  it('diasRestantes deve calcular corretamente para data futura', () => {
    const futuro = new Date();
    futuro.setDate(futuro.getDate() + 7);
    const iso = futuro.toISOString();
    const dias = diasRestantes(iso);
    expect(dias).toBeGreaterThanOrEqual(6);
    expect(dias).toBeLessThanOrEqual(8);
  });

  it('diasRestantes deve retornar negativo para data passada', () => {
    const passado = new Date();
    passado.setDate(passado.getDate() - 5);
    const iso = passado.toISOString();
    const dias = diasRestantes(iso);
    expect(dias).toBeLessThan(0);
  });

  it('urgencyColor deve retornar error para dias negativos', () => {
    expect(urgencyColor(-1)).toBe('error');
    expect(urgencyColor(-10)).toBe('error');
  });

  it('urgencyColor deve retornar error para 3 dias ou menos', () => {
    expect(urgencyColor(0)).toBe('error');
    expect(urgencyColor(1)).toBe('error');
    expect(urgencyColor(3)).toBe('error');
  });

  it('urgencyColor deve retornar warning para 4-7 dias', () => {
    expect(urgencyColor(4)).toBe('warning');
    expect(urgencyColor(7)).toBe('warning');
  });

  it('urgencyColor deve retornar success para mais de 7 dias', () => {
    expect(urgencyColor(8)).toBe('success');
    expect(urgencyColor(30)).toBe('success');
  });

  it('urgencyLabel deve retornar label correto', () => {
    expect(urgencyLabel(0)).toBe('Vence hoje');
    expect(urgencyLabel(1)).toBe('Vence amanhã');
    expect(urgencyLabel(5)).toBe('5 dias restantes');
    expect(urgencyLabel(-3)).toContain('Vencido há 3 dia');
  });

  it('isHoje deve retornar true para data de hoje', () => {
    const hoje = new Date().toISOString();
    expect(isHoje(hoje)).toBe(true);
  });

  it('isHoje deve retornar false para data de ontem', () => {
    const ontem = new Date();
    ontem.setDate(ontem.getDate() - 1);
    expect(isHoje(ontem.toISOString())).toBe(false);
  });

  it('getDaysInMonth deve retornar 31 para janeiro', () => {
    expect(getDaysInMonth(2026, 0)).toBe(31);
  });

  it('getDaysInMonth deve retornar 28 para fevereiro 2026', () => {
    expect(getDaysInMonth(2026, 1)).toBe(28);
  });

  it('getDaysInMonth deve retornar 29 para fevereiro 2024 (bissexto)', () => {
    expect(getDaysInMonth(2024, 1)).toBe(29);
  });

  it('getFirstDayOfMonth deve retornar dia da semana correto', () => {
    // 1 de janeiro de 2026 é uma quinta-feira (4)
    expect(getFirstDayOfMonth(2026, 0)).toBe(4);
  });

  it('generateId deve retornar string não vazia', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('generateId deve retornar IDs únicos', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});
