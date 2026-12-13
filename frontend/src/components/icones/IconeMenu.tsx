interface Props {
  tamanho?: number;
}

export function IconeMenu({ tamanho = 20 }: Props) {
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
      <path d="M3 9H21M3 15H21" />
    </svg>
  );
}
