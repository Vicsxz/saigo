import { describe, expect, it } from 'vitest';
import { iniciais } from './perfil';

describe('iniciais', () => {
  it('usa a primeira e a última palavra', () => {
    expect(iniciais('Victor Hugo Barreto')).toBe('VB');
    expect(iniciais('maria  souza')).toBe('MS');
  });

  it('com uma palavra só, usa uma letra', () => {
    expect(iniciais('Ana')).toBe('A');
  });

  it('com nome vazio, devolve "?"', () => {
    expect(iniciais('   ')).toBe('?');
  });
});
