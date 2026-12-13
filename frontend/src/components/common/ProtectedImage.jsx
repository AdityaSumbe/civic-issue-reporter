import { useState, useEffect } from 'react'
import { ImageOff, LoaderCircle } from 'lucide-react'

import { getProtectedImage } from '../../api/imageApi'

export default function ProtectedImage({ imageUrl }) {
  const [state, setState] = useState(null)

  useEffect(() => {
    if (!imageUrl) return

    const controller = new AbortController()
    let objectUrl

    async function loadImage() {
      try {
        const blob = await getProtectedImage(
          imageUrl,
          controller.signal
        )

        if (controller.signal.aborted) return

        objectUrl = URL.createObjectURL(blob)

        setState({
          imageUrl,
          src: objectUrl,
          error: false,
        })
      } catch {
        if (!controller.signal.aborted) {
          setState({
            imageUrl,
            src: null,
            error: true,
          })
        }
      }
    }

    loadImage()

    return () => {
      controller.abort()

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [imageUrl])

  if (!imageUrl) {
    return (
      <div className="bg-slate-100 rounded-xl p-8
        flex flex-col items-center text-slate-500 gap-3">

        <ImageOff size={32} />
        <p>No evidence image attached</p>

      </div>
    )
  }

  if (state?.imageUrl !== imageUrl) {
    return (
      <div className="flex justify-center p-10">
        <LoaderCircle className="animate-spin text-blue-600" />
      </div>
    )
  }

  if (state.error) {
    return (
      <div className="bg-slate-100 rounded-xl p-8
        text-center text-slate-500">
        Image unavailable
      </div>
    )
  }

  return (
    <img
      src={state.src}
      alt="Civic issue evidence"
      className="w-full max-h-96 object-contain
        rounded-xl bg-slate-100"
    />
  )
}