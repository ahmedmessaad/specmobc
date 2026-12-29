/** The Specmob wordmark: the name in Instrument Serif Italic with the red dot. */
export default function Logo({ size = 25 }: { size?: number }) {
  return (
    <span className="logo" style={{ fontSize: size }}>
      Specmob<span>.</span>
    </span>
  )
}
