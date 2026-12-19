import estilos from './GraficoBarras.module.css';

export interface Barra {
  rotulo: string;
  valor: number;
  /** Texto que aparece ao passar o mouse e é lido por leitores de tela. */
  descricao: string;
}

interface Props {
  barras: Barra[];
  formatarEixo: (valor: number) => string;
}

/** Gráfico de barras simples, só com CSS. A barra mais alta ocupa toda a altura; a de hoje fica em vinho. */
export function GraficoBarras({ barras, formatarEixo }: Props) {
  const maximo = Math.max(0, ...barras.map((b) => b.valor));
  // No máximo uns 7 rótulos no eixo, para não ficarem um em cima do outro.
  const passo = Math.max(1, Math.ceil(barras.length / 7));

  return (
    <div className={estilos.grafico}>
      <div className={estilos.eixoY} aria-hidden="true">
        <span>{formatarEixo(maximo)}</span>
        <span>{formatarEixo(0)}</span>
      </div>

      <ol className={estilos.barras}>
        {barras.map((barra, i) => (
          <li
            key={`${barra.rotulo}-${i}`}
            className={estilos.coluna}
            title={barra.descricao}
            aria-label={barra.descricao}
          >
            <div className={estilos.area}>
              <div
                className={estilos.barra}
                style={{ height: maximo > 0 ? `${(barra.valor / maximo) * 100}%` : '0%' }}
              />
            </div>
            <span className={estilos.rotulo}>
              {i % passo === 0 || i === barras.length - 1 ? barra.rotulo : ''}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
