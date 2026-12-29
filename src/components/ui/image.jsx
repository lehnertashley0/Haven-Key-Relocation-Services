import * as React from "react"

const FALLBACK =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ece6da"/></svg>'
  )

/** An <img> that swaps to a neutral placeholder when the source is missing or broken. */
const Image = React.forwardRef(({ src, alt = "", onError, ...props }, ref) => {
  const [failedSrc, setFailedSrc] = React.useState(null)
  const failed = !src || failedSrc === src
  return (
    <img
      ref={ref}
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
