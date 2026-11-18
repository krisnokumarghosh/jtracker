const CELLS = [
  // T bar
  { x: 30, y: 30, fill: "#6E6E6E" },
  { x: 66, y: 30, fill: "#A0A0A0" },
  { x: 102, y: 30, fill: "#6E6E6E" },
  // stem
  { x: 66, y: 66, fill: "#C8C8C8" },
  { x: 66, y: 102, fill: "#FFFFFF" },
  // J hook
  { x: 30, y: 102, fill: "#FFFFFF" },
  // empty days
  { x: 30, y: 66, fill: "#1F1F1F" },
  { x: 102, y: 66, fill: "#1F1F1F" },
  { x: 102, y: 102, fill: "#1F1F1F" },
];

export default function Logo({
  size = 32,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 160 160"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
    >
      <rect
        x="0.5"
        y="0.5"
        width="159"
        height="159"
        rx="36"
        fill="#0B0B0B"
        stroke="#2A2A2A"
      />
      {CELLS.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width="28"
          height="28"
          rx="7"
          fill={c.fill}
        />
      ))}
    </svg>
  );
}