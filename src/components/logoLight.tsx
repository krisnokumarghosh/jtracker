const CELLS = [
  // T bar
  { x: 30, y: 30, fill: "#919191" },
  { x: 66, y: 30, fill: "#5F5F5F" },
  { x: 102, y: 30, fill: "#919191" },
  // stem
  { x: 66, y: 66, fill: "#373737" },
  { x: 66, y: 102, fill: "#0B0B0B" },
  // J hook
  { x: 30, y: 102, fill: "#0B0B0B" },
  // empty days
  { x: 30, y: 66, fill: "#E8E8E8" },
  { x: 102, y: 66, fill: "#E8E8E8" },
  { x: 102, y: 102, fill: "#E8E8E8" },
];

export default function LogoLight({ size = 32, className = "" }) {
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
        fill="#FFFFFF"
        stroke="#E5E5E5"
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