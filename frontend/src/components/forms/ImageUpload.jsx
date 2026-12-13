import { useEffect, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ImageUpload({
  file,
  onChange,
  disabled = false,
}) {
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!file) return

    const url = URL.createObjectURL(file)

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  function handleFileChange(event) {
    const selected = event.target.files?.[0]

    event.target.value = ''

    if (!selected) return

    if (!['image/jpeg', 'image/png'].includes(selected.type)) {
      toast.error('Only JPEG and PNG images are allowed')
      return
    }

    if (selected.size > 5 * 1024 * 1024) {
      toast.error('Image size must not exceed 5 MB')
      return
    }

    onChange(selected)
  }

  return (
    <div className="space-y-3">

      <h3 className="font-semibold text-slate-800">
        Upload Evidence
      </h3>

      {file && preview ? (
        <div className="relative rounded-xl border
          border-slate-200 overflow-hidden">

          <img
            src={preview}
            alt="Selected issue evidence"
            className="w-full h-64 object-contain bg-slate-100"
          />

          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(null)}
            aria-label="Remove selected image"
            className="absolute top-3 right-3 bg-white
              rounded-full p-2 shadow cursor-pointer"
          >
            <X size={20} />
          </button>

          <p className="p-3 text-sm text-slate-600 break-all">
            {file.name}
          </p>

        </div>
      ) : (
        <label className="flex flex-col items-center
          justify-center border-2 border-dashed
          border-slate-300 rounded-xl p-8
          hover:border-blue-500 cursor-pointer">

          <ImagePlus size={38} className="text-slate-400 mb-3" />

          <span className="font-medium text-slate-700">
            Click to select an image
          </span>

          <span className="text-xs text-slate-500 mt-2">
            JPEG or PNG · Maximum 5 MB · Optional
          </span>

          <input
            type="file"
            accept="image/jpeg,image/png"
            disabled={disabled}
            onChange={handleFileChange}
            className="sr-only"
          />

        </label>
      )}

    </div>
  )
}