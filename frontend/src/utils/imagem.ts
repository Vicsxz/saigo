/** Lado, em pixels, da foto de perfil depois de reduzida. */
export const LADO_AVATAR = 256;

const TAMANHO_MAX_BYTES = 5 * 1024 * 1024;
const COR_FUNDO = '#f5f3ef'; // aparece no lugar das partes transparentes de um PNG

/** Maior quadrado centralizado que cabe na imagem. */
export function recorteQuadrado(
  largura: number,
  altura: number,
): { x: number; y: number; lado: number } {
  const lado = Math.min(largura, altura);
  return { x: Math.round((largura - lado) / 2), y: Math.round((altura - lado) / 2), lado };
}

/** Recorta a imagem em quadrado, reduz e devolve como data URL JPEG. Só roda no navegador. */
export async function reduzirImagem(arquivo: File, lado = LADO_AVATAR): Promise<string> {
  if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  if (arquivo.size > TAMANHO_MAX_BYTES) throw new Error('A imagem passa de 5 MB.');

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(arquivo);
  } catch {
    throw new Error('Não foi possível ler esta imagem.');
  }

  try {
    const corte = recorteQuadrado(bitmap.width, bitmap.height);
    const tela = document.createElement('canvas');
    tela.width = lado;
    tela.height = lado;

    const contexto = tela.getContext('2d');
    if (!contexto) throw new Error('Não foi possível processar a imagem.');

    contexto.fillStyle = COR_FUNDO;
    contexto.fillRect(0, 0, lado, lado);
    contexto.drawImage(bitmap, corte.x, corte.y, corte.lado, corte.lado, 0, 0, lado, lado);
    return tela.toDataURL('image/jpeg', 0.85);
  } finally {
    bitmap.close();
  }
}
