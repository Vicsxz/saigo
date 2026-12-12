import { describe, expect, it } from 'vitest';
import { formatarPreco } from './formatarPreco';

describe('formatarPreco', () => {
  it('formata centavos em reais', () => {
    expect(formatarPreco(12990)).toBe('R$\u00a0129,90');
  });

  it('usa ponto como separador de milhar', () => {
    expect(formatarPreco(129990)).toBe('R$\u00a01.299,90');
  });

  it('formata zero', () => {
    expect(formatarPreco(0)).toBe('R$\u00a00,00');
  });
});
