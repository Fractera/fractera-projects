// @local — a QR code drawn at build as a static SVG (Roma, Telegram 1901): no script on the client. The package uqr (MIT) makes the matrix;
// the quiet zone is two modules; dark modules #1f0b12 on white.
import { encode } from "uqr"

export function QrCode({ text, label, size = 112 }: { text: string; label: string; size?: number }) {
  const { data, size: n } = encode(text, { ecc: "M", border: 0 })
  const q = 2
  let path = ""
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (data[y][x]) path += `M${x + q} ${y + q}h1v1h-1z`
  return (
    <svg data-block="fp560" role="img" aria-label={label} width={size} height={size} viewBox={`0 0 ${n + q * 2} ${n + q * 2}`} shapeRendering="crispEdges" style={{ display: "block", borderRadius: 6 }}>
      <rect width="100%" height="100%" fill="#fff" />
      <path d={path} fill="#1f0b12" />
    </svg>
  )
}
