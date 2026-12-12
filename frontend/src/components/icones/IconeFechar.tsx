interface Props {
  tamanho?: number;
}

export function IconeFechar({ tamanho = 20 }: Props) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 5L19 19M19 5L5 19" />
    </svg>
  );
}
