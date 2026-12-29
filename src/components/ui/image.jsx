import * as React from "react"

const FALLBACK =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ece6da"/><g fill="none" stroke="#a9b59d" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M146 146 200 100l54 46M158 138v62h84v-62"/><path d="M188 200v-34h24v34"/></g></svg>'
  )

/** An <img> that swaps to a neutral placeholder when the source is missing or broken. */
const Image = React.forwardRef(({ src, alt = "", onError, ...props }, ref) => {
  const [failedSrc, setFailedSrc] = React.useState(null)
  const failed = !src || failedSrc === src
  const imgRef = React.useRef(null)
  React.useImperativeHandle(ref, () => imgRef.current)

  // A server-rendered image can fail before React attaches onError.
  React.useEffect(() => {
    const img = imgRef.current
    if (src && img?.complete && img.naturalWidth === 0) setFailedSrc(src)
  }, [src])

  return (
    <img
      ref={imgRef}
      src={failed ? FALLBACK : src}
      alt={alt}
      onError={(event) => {
        if (failed) return
        setFailedSrc(src)
        onError?.(event)
      }}
      {...props}
    />
  )
})
Image.displayName = "Image"

export { Image }
