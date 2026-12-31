// @local — one picture of the connection (core step 1042, plan 12): the drawing of `_libs/pictures.ts` as wide as its place and never wider than it was drawn. For a screen reader it is a picture with a name.
import { drawn, PICTURE_CSS, type PictureName, WIDTH } from "../_libs/pictures"
import type { PictureWords } from "../_libs/pictures.i18n"

export function Picture({ name, words, account = null, alt }: { name: PictureName; words: PictureWords; account?: string | null; alt: string }) {
  return (
    <>
      <style href="browser-pictures" precedence="medium">{PICTURE_CSS}</style>
      <div className="mx-auto w-full" data-block="browser-picture" data-picture={name} style={{ containerType: "inline-size", maxWidth: WIDTH[name] }}>
        <div aria-label={alt} className="rp" dangerouslySetInnerHTML={{ __html: drawn(name, words, account) }} data-block="brpcl1" role="img" style={{ "--u": `calc(100cqi / ${WIDTH[name]})` } as React.CSSProperties} />
      </div>
    </>
  )
}
