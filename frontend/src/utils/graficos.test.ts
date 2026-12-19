import { describe, expect, it } from 'vitest';
import { caminhoSuave, pontosDoGrafico } from './graficos';

describe('pontosDoGrafico', () => {
  it('espalha os pontos na largura e põe o maior valor no topo', () => {
    expect(pontosDoGrafico([0, 50, 100], 200, 100, 0)).toEqual([
      { x: 0, y: 100 },
      { x: 100, y: 50 },
      { x: 200, y: 0 },
    ]);
  });

  it('respeita a margem do topo', () => {
    expect(pontosDoGrafico([100], 200, 100, 10)).toEqual([{ x: 0, y: 10 }]);
  });

  it('com tudo zerado, a linha fica na base', () => {
    const pontos = pontosDoGrafico([0, 0, 0], 100, 80);
    expect(pontos.every((p) => p.y === 80)).toBe(true);
  });
});

describe('caminhoSuave', () => {
  it('sem pontos, devolve texto vazio', () => {
    expect(caminhoSuave([])).toBe('');
  });

  it('com um ponto, só posiciona', () => {
    expect(caminhoSuave([{ x: 10, y: 20 }])).toBe('M 10 20');
  });

  it('liga dois pontos com uma curva de tangentes horizontais', () => {
    expect(
      caminhoSuave([
        { x: 0, y: 100 },
        { x: 100, y: 0 },
      ]),
    ).toBe('M 0 100 C 50 100 50 0 100 0');
  });
});
