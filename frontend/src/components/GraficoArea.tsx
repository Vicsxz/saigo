import { useId } from 'react';
import { caminhoSuave, pontosDoGrafico } from '../utils/graficos';
import estilos from './GraficoArea.module.css';

export interface PontoDoGrafico {
  rotulo: string;
  valor: number;
  /** Texto que aparece ao passar o mouse e é lido por leitores de tela. */
  descricao: string;
}

interface Props {
  pontos: PontoDoGrafico[];
  formatarEixo: (valor: number) => string;
  /** Resumo do gráfico para leitores de tela. */
  descricao: string;
}

const LARGURA = 600;
const ALTURA = 200;

/** Linha suave com degradê embaixo. Sem biblioteca: é um <svg> que estica na largura do card. */
export function GraficoArea({ pontos, formatarEixo, descricao }: Props) {
  const idGradiente = `gradiente-${useId().replace(/:/g, '')}`;
  const maximo = Math.max(0, ...pontos.map((p) => p.valor));
  const linha = caminhoSuave(
    pontosDoGrafico(
      pontos.map((p) => p.valor),
      LARGURA,
      ALTURA,
    ),
  );
  const area = linha ? `${linha} L ${LARGURA} ${ALTURA} L 0 ${ALTURA} Z` : '';

  // No máximo uns 6 rótulos no eixo de baixo, sempre com o primeiro e o último dia.
  const passo = Math.max(1, Math.ceil((pontos.length - 1) / 5));
  const indicesRotulo = pontos
    .map((_, i) => i)
    .filter((i) => i % passo === 0 || i === pontos.length - 1);

  return (
    <div className={estilos.grafico}>
      <div className={estilos.eixoY} aria-hidden="true">
        <span>{formatarEixo(maximo)}</span>
        <span>{formatarEixo(maximo / 2)}</span>
        <span>{formatarEixo(0)}</span>
      </div>

      <div className={estilos.plano}>
        <svg
          className={estilos.svg}
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={descricao}
        >
          <defs>
            <linearGradient id={idGradiente} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((fracao) => (
            <line
              key={fracao}
              x1="0"
              x2={LARGURA}
              y1={ALTURA * fracao}
              y2={ALTURA * fracao}
              className={estilos.guia}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={area} fill={`url(#${idGradiente})`} />
          <path d={linha} className={estilos.linha} vectorEffect="non-scaling-stroke" />
        </svg>

        <ol className={estilos.alvos}>
          {pontos.map((ponto, i) => (
            <li
              key={`${ponto.rotulo}-${i}`}
              className={estilos.alvo}
              title={ponto.descricao}
              aria-label={ponto.descricao}
            />
          ))}
        </ol>

        <div className={estilos.rotulosX} aria-hidden="true">
          {indicesRotulo.map((i) => (
            <span
              key={i}
              className={estilos.rotuloX}
              style={{ left: `${(i / Math.max(1, pontos.length - 1)) * 100}%` }}
            >
              {pontos[i]?.rotulo}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
