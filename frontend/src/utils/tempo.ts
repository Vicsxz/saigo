/** "agora", "há 5 min", "há 3 h", "há 2 dias"; passado de 30 dias, a data. */
export function tempoRelativo(data: Date, agora: Date): string {
  const segundos = Math.max(0, Math.floor((agora.getTime() - data.getTime()) / 1000));
  const minutos = Math.floor(segundos / 60);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;

  const dias = Math.floor(horas / 24);
  if (dias < 30) return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;

  return data.toLocaleDateString('pt-BR');
}
