import { describe, expect, it } from 'vitest';
import { ehCategoria, rotuloCategoria } from './categorias';

describe('ehCategoria', () => {
  it('aceita categorias válidas', () => {
    expect(ehCategoria('tenis')).toBe(true);
  });

  it('recusa texto inválido e ausente', () => {
    expect(ehCategoria('sapatos')).toBe(false);
    expect(ehCategoria(null)).toBe(false);
  });
});

describe('rotuloCategoria', () => {
  it('devolve o nome com acento para exibir', () => {
    expect(rotuloCategoria('acessorios')).toBe('Acessórios');
  });
});
