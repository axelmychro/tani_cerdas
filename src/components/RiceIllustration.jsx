export default function RiceIllustration({ className = "" }) {
  return (
    <svg viewBox="0 0 480 360" className={className} role="img" aria-label="Ilustrasi sawah padi" preserveAspectRatio="xMidYMid slice">
      <rect width="480" height="360" fill="#efe3cf" />
      <circle cx="368" cy="96" r="44" fill="#b8741a" opacity="0.9" />
      <path d="M0 210 Q120 150 240 190 T480 170 V360 H0Z" fill="#8fae5c" />
      <path d="M0 250 Q140 200 260 236 T480 220 V360 H0Z" fill="#4f7a2a" />
      {/* Barisan padi di sawah */}
      {Array.from({ length: 9 }).map((_, row) => {
        const y = 270 + row * 11;
        return (
          <g key={row} stroke="#2f5418" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity={0.5 + row * 0.04}>
            {Array.from({ length: 22 }).map((__, col) => {
              const x = 8 + col * 22 + (row % 2) * 11;
              return <path key={col} d={`M${x} ${y + 9} L${x} ${y} M${x - 3} ${y + 2} L${x} ${y - 2} L${x + 3} ${y + 2}`} />;
            })}
          </g>
        );
      })}
      {/* Pematang */}
      <path d="M0 330 L480 300" stroke="#6b3a1a" strokeWidth="6" opacity="0.6" />
    </svg>
  );
}
