import { describe, expect, it } from 'vitest';
import { tempoRelativo } from './tempo';

const agora = new Date(2026, 11, 19, 12, 0, 0);
const antes = (minutos: number) => new Date(agora.getTime() - minutos * 60_000);

describe('tempoRelativo', () => {
  it('trata menos de um minuto como "agora"', () => {
    expect(tempoRelativo(new Date(agora.getTime() - 20_000), agora)).toBe('agora');
  });

  it('usa minutos, horas e dias', () => {
    expect(tempoRelativo(antes(5), agora)).toBe('há 5 min');
    expect(tempoRelativo(antes(180), agora)).toBe('há 3 h');
    expect(tempoRelativo(antes(60 * 24), agora)).toBe('há 1 dia');
    expect(tempoRelativo(antes(60 * 24 * 10), agora)).toBe('há 10 dias');
  });

  it('data no futuro não vira número negativo', () => {
    expect(tempoRelativo(new Date(agora.getTime() + 60_000), agora)).toBe('agora');
  });
});
