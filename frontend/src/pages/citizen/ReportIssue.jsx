import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Sparkles,
  LoaderCircle,
  Send,
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import PriorityBadge from '../../components/common/PriorityBadge'
import FormInput from '../../components/forms/FormInput'
import ImageUpload from '../../components/forms/ImageUpload'
import LocationPicker from '../../components/maps/LocationPicker'

import { suggestIssue } from '../../api/aiApi'
import { uploadImage } from '../../api/imageApi'
import { createIssue } from '../../api/issueApi'

import { getErrorMessage } from '../../utils/errorUtils'

const inputClass = `w-full border border-slate-300
  rounded-lg p-3 outline-none focus:border-blue-500
  focus:ring-2 focus:ring-blue-100`

export default function ReportIssue() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    address: '',
  })

  const [file, setFile] = useState(null)
  const [position, setPosition] = useState(null)
  const [suggestion, setSuggestion] = useState(null)
  const [uploadedImage, setUploadedImage] = useState(null)

  const [aiLoading, setAiLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const busy = aiLoading || submitting

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))

    if (name === 'title' || name === 'description') {
      setSuggestion(null)
    }
  }

  function handleImageChange(selected) {
    setFile(selected)
    setUploadedImage(null)
  }

  function validateIssue() {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and description are required')
      return false
    }

    if (
      form.title.length > 200 ||
      form.description.length > 2000
    ) {
      toast.error('Title or description exceeds the allowed length')
      return false
    }

    return true
  }

  async function handleAiSuggestion() {
    if (busy || !validateIssue()) return

    setAiLoading(true)
    setSuggestion(null)

    try {
      const result = await suggestIssue({
        title: form.title.trim(),
        description: form.description.trim(),
      })

      setSuggestion(result)

      toast.success('Classification generated')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setAiLoading(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (busy || !validateIssue()) return

    if (!position) {
      toast.error('Please select the issue location')
      return
    }

    setSubmitting(true)

    try {
      let imageUrl = uploadedImage

      if (file && !imageUrl) {
        const uploaded = await uploadImage(file)

        imageUrl = uploaded.imageUrl
        setUploadedImage(imageUrl)
      }

      const issue = await createIssue({
        title: form.title.trim(),
        description: form.description.trim(),
        address: form.address.trim(),
        latitude: position.latitude,
        longitude: position.longitude,
        imageUrl: imageUrl || null,
      })

      toast.success('Issue reported successfully')

      navigate(`/citizen/issues/${issue.id}`, {
        replace: true,
      })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Report a Civic Issue"
        description="Help improve your community by reporting local problems."
      />

      <form
        onSubmit={handleSubmit}
        className="max-w-5xl space-y-6"
      >
        <section className="bg-white rounded-xl
          border border-slate-200 p-6 space-y-5">

          <h2 className="text-lg font-semibold text-slate-900">
            Issue Information
          </h2>

          <FormInput
            label="Issue Title *"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Large pothole on main road"
            maxLength={200}
            disabled={busy}
            required
          />

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium
                text-slate-700 mb-2"
            >
              Description *
            </label>

            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              maxLength={2000}
              disabled={busy}
              required
              placeholder="Describe the problem in detail..."
              className={inputClass}
            />

            <p className="text-xs text-slate-500 text-right mt-1">
              {form.description.length}/2000
            </p>
          </div>

          <button
            type="button"
            onClick={handleAiSuggestion}
            disabled={busy}
            className="flex items-center gap-2 bg-blue-50
              text-blue-700 px-4 py-3 rounded-lg
              font-medium hover:bg-blue-100
              disabled:opacity-50 cursor-pointer"
          >
            {aiLoading ? (
              <LoaderCircle size={19} className="animate-spin" />
            ) : (
              <Sparkles size={19} />
            )}

            {aiLoading
              ? 'Analyzing issue...'
              : 'Generate AI Classification'}
          </button>

          {suggestion && (
            <div className="bg-blue-50 border
              border-blue-200 rounded-xl p-5 space-y-4">

              <div className="flex items-center gap-2
                font-semibold text-blue-800">

                <Sparkles size={20} />
                AI Classification Preview

              </div>

              <div className="grid sm:grid-cols-2 gap-4">

                <div>
                  <p className="text-sm text-slate-500">
                    Suggested Category
                  </p>

                  <p className="font-semibold text-slate-900 mt-1">
                    {suggestion.category}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500 mb-1">
                    Suggested Priority
                  </p>

                  <PriorityBadge priority={suggestion.priority} />
                </div>

              </div>

              <p className="text-sm text-slate-700">
                {suggestion.explanation}
              </p>

              <p className="text-xs text-slate-500">
                Final classification is determined by the server
                when the issue is submitted.
              </p>

            </div>
          )}

        </section>

        <section className="bg-white rounded-xl
          border border-slate-200 p-6">

          <ImageUpload
            file={file}
            onChange={handleImageChange}
            disabled={busy}
          />

        </section>

        <section className="bg-white rounded-xl
          border border-slate-200 p-6 space-y-5">

          <LocationPicker
            position={position}
            onChange={setPosition}
            readOnly={submitting}
          />

          <FormInput
            label="Address / Nearby Landmark"
            name="address"
            value={form.address}
            onChange={handleChange}
            maxLength={500}
            disabled={busy}
            placeholder="Enter street, area or nearby landmark"
          />

        </section>

        <div className="flex justify-end">

          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-2 bg-blue-600
              hover:bg-blue-700 text-white font-semibold
              rounded-lg px-6 py-3 disabled:opacity-50
              cursor-pointer"
          >
            {submitting ? (
              <LoaderCircle size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}

            {submitting ? 'Submitting Issue...' : 'Submit Issue'}

          </button>

        </div>

      </form>
    </>
  )
}