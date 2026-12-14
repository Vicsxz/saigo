import { useId, type InputHTMLAttributes } from 'react';
import estilos from './CampoTexto.module.css';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  rotulo: string;
  erro?: string;
}

/** Campo com rótulo e mensagem de erro ligados ao input (acessível para leitores de tela). */
export function CampoTexto({ rotulo, erro, id, ...resto }: Props) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;

  return (
    <div className={estilos.campo}>
      <label htmlFor={idCampo} className={estilos.rotulo}>
        {rotulo}
      </label>
      <input
        id={idCampo}
        className={estilos.entrada}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
        {...resto}
      />
      {erro && (
        <p id={idErro} className={estilos.erro}>
          {erro}
        </p>
      )}
    </div>
  );
}
