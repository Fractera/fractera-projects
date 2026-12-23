"use client"
// @part shrink-photo — a photo of a phone made light on the phone itself: at most 2000 px on its long side, a JPEG, turned as the camera meant it, with
// nothing of where and by what it was taken (a canvas keeps none). A shop's weak network carries it in a second instead of a minute; an
// iPhone's HEIC becomes a picture every screen reads. A file that does not open as a picture — null.
const LONG = 2000
const QUALITY = 0.86
const AS_IS = ["image/jpeg", "image/png", "image/webp"]

export async function shrunk(file: Blob): Promise<Blob | null> {
  const src = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = src
    await img.decode()
    const k = Math.min(1, LONG / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * k))
    const at = canvas.getContext("2d")
    if (!at) return AS_IS.includes(file.type) ? file : null
    // what was see-through in a screenshot is white on paper
    at.fillStyle = "#ffffff"
    at.fillRect(0, 0, canvas.width, canvas.height)
    at.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise((ok) => canvas.toBlob((b) => ok(b ?? (AS_IS.includes(file.type) ? file : null)), "image/jpeg", QUALITY))
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(src)
  }
}
