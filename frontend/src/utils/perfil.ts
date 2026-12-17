/** "Victor Hugo Barreto" vira "VB"; nome de uma palavra só vira a inicial dela. */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primeira = partes.at(0) ?? '';
  const ultima = partes.length > 1 ? (partes.at(-1) ?? '') : '';
  return `${primeira.charAt(0)}${ultima.charAt(0)}`.toUpperCase();
}
