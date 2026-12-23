export default function CryptonaatMark({
  className,
  width,
  height,
  viewBox = "0 0 112 140",
}: {
  className?: string;
  width?: number;
  height?: number;
  viewBox?: string;
}) {
  return (
    <svg className={className} width={width} height={height} viewBox={viewBox} aria-hidden="true">
      <path fill="#ffb400" d="M85 3h26L44 70h67v47H81v21H68v-21h-9v21H46v-21H16V98h76v-9H16V70z" />
    </svg>
  );
}
