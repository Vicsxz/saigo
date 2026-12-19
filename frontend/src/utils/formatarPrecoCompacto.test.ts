import { describe, expect, it } from 'vitest';
import { formatarPrecoCompacto } from './formatarPreco';

describe('formatarPrecoCompacto', () => {
  it('abrevia milhares', () => {
    expect(formatarPrecoCompacto(120000)).toMatch(/1,2\s*mil/);
  });

  it('valores pequenos ficam como estão, sem centavos', () => {
    expect(formatarPrecoCompacto(5000)).toMatch(/50/);
    expect(formatarPrecoCompacto(0)).toMatch(/0/);
  });
});
