import { describe, expect, it } from 'vitest';
import { recorteQuadrado } from './imagem';

describe('recorteQuadrado', () => {
  it('imagem deitada: corta dos lados', () => {
    expect(recorteQuadrado(800, 600)).toEqual({ x: 100, y: 0, lado: 600 });
  });

  it('imagem em pé: corta em cima e embaixo', () => {
    expect(recorteQuadrado(500, 1000)).toEqual({ x: 0, y: 250, lado: 500 });
  });

  it('imagem já quadrada: não corta', () => {
    expect(recorteQuadrado(300, 300)).toEqual({ x: 0, y: 0, lado: 300 });
  });
});
