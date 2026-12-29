interface Props {
  /** Height of the icon in pixels. The name scales with it. */
  size?: number
  /** Set on dark backgrounds: light tile, white name. */
  onDark?: boolean
}

/** The Specmob logo: the S icon and the name. The same drawing is in public/logo.svg. */
export default function Logo({ size = 32, onDark = false }: Props) {
  const tile = onDark ? '#F7F5F0' : '#121212'
  const letter = onDark ? '#121212' : '#F7F5F0'
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: Math.round(size * 0.3) }}>
      <svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" style={{ flexShrink: 0 }}>
        <rect width="256" height="256" rx="60" fill={tile} />
        <path
          fill={letter}
          d="M92.7 223.6C83.3 223.6 74 222.5 64.8 220.1C55.7 217.7 47.9 214.4 41.6 210L48.1 170L50.8 170L58.7 192.3C61.8 201.2 65.8 207.8 70.8 211.9C75.8 216.1 83.1 218.2 92.7 218.2C103.4 218.2 111.9 215 118.1 208.7C124.4 202.3 127.5 194.7 127.5 185.8C127.5 181.1 126.8 176.7 125.4 172.5C123.9 168.3 121.1 164 117.1 159.4C113 154.9 106.9 149.8 99 144.2C89.2 137.1 81.7 130.5 76.4 124.3C71.1 118.2 67.5 112.1 65.5 106.1C63.5 100.1 62.5 94.1 62.5 87.9C62.5 77.2 65.2 67.8 70.7 59.7C76.1 51.7 83.7 45.4 93.4 41C103.1 36.5 114.1 34.3 126.4 34.3C135.5 34.3 144.5 35.5 153.5 38C162.5 40.4 170 43.7 175.9 47.9L168.3 86L165.6 86L160.2 68C157.3 58.4 153.5 51.3 148.7 46.7C144 42.1 136.9 39.8 127.3 39.8C117.8 39.8 109.9 42.5 103.5 47.9C97 53.4 93.8 60.6 93.8 69.7C93.8 77.5 95.9 84.5 100.1 90.9C104.2 97.2 111.8 104.3 122.6 112.1C137 122.6 146.9 132.1 152.4 140.5C157.9 149 160.7 158.1 160.7 167.9C160.7 179.5 157.8 189.4 152 197.7C146.2 205.9 138.2 212.3 127.9 216.8C117.7 221.4 106 223.6 92.7 223.6Z"
        />
        <circle cx="196" cy="196" r="24" fill="#E13847" />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 700,
          fontSize: Math.round(size * 0.68),
          lineHeight: 1,
          letterSpacing: '-0.035em',
          color: onDark ? '#FFFFFF' : '#121212',
        }}
      >
        Specmob
      </span>
    </span>
  )
}
