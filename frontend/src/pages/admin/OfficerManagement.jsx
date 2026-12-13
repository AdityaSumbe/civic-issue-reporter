import { useEffect, useState } from 'react'

import {
  UserPlus,
  UserRound,
  Search,
  LoaderCircle,
  X,
  Tags,
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import FormInput from '../../components/forms/FormInput'

import {
  getOfficers,
  createOfficer,
  getCategories,
  getCategoryOfficers,
  mapOfficer,
  removeOfficerMapping,
} from '../../api/adminApi'

import { getErrorMessage } from '../../utils/errorUtils'

const initialForm = {
  name: '',
  email: '',
  password: '',
}

export default function OfficerManagement() {
  const [officers, setOfficers] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)

  const [categoryId, setCategoryId] = useState('')
  const [mappedOfficers, setMappedOfficers] = useState([])
  const [selectedOfficer, setSelectedOfficer] = useState('')

  const [mappingLoading, setMappingLoading] = useState(false)
  const [mappingBusy, setMappingBusy] = useState(false)
  const [mappingError, setMappingError] = useState(null)
  const [mappingRefresh, setMappingRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadData() {
      setLoading(true)
      setError(null)

      try {
        const [officerData, categoryData] =
          await Promise.all([
            getOfficers(controller.signal),
            getCategories(controller.signal),
          ])

        if (!controller.signal.aborted) {
          setOfficers(officerData)
          setCategories(categoryData)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => controller.abort()
  }, [refreshKey])

  useEffect(() => {
    if (!categoryId) return

    const controller = new AbortController()

    async function loadMappings() {
      setMappingLoading(true)
      setMappingError(null)

      try {
        const data = await getCategoryOfficers(
          categoryId,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setMappedOfficers(data)
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setMappingError(getErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setMappingLoading(false)
        }
      }
    }

    loadMappings()

    return () => controller.abort()
  }, [categoryId, mappingRefresh])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleCreate(event) {
    event.preventDefault()

    if (saving) return

    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and email are required')
      return
    }

    if (
      !form.password.trim() ||
      form.password.length < 8 ||
      new TextEncoder().encode(form.password).length > 72
    ) {
      toast.error(
        'Password must contain at least 8 characters and not exceed 72 bytes'
      )
      return
    }

    setSaving(true)

    try {
      await createOfficer({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      toast.success('Officer created successfully')

      setForm(initialForm)
      setShowForm(false)
      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleMapping(event) {
    event.preventDefault()

    if (!categoryId || !selectedOfficer || mappingBusy) {
      return
    }

    setMappingBusy(true)

    try {
      await mapOfficer(categoryId, selectedOfficer)

      toast.success('Officer mapped successfully')

      setSelectedOfficer('')
      setMappingRefresh((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setMappingBusy(false)
    }
  }

  async function handleRemove(officerId) {
    if (mappingBusy) return

    if (!window.confirm('Remove this category mapping?')) {
      return
    }

    setMappingBusy(true)

    try {
      await removeOfficerMapping(categoryId, officerId)

      toast.success('Mapping removed successfully')

      setMappingRefresh((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setMappingBusy(false)
    }
  }

  const filteredOfficers = officers.filter((officer) =>
    `${officer.name} ${officer.email}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  )

  const availableOfficers = officers.filter(
    (officer) =>
      !mappedOfficers.some(
        (mapped) => mapped.id === officer.id
      )
  )

  const inputClass = `w-full border border-slate-300
    rounded-lg p-3 text-sm outline-none
    focus:border-blue-500`

  return (
    <>
      <PageHeader
        title="Officer Management"
        description="Create officers and manage their category responsibilities."
      >
        <button
          onClick={() => {
            setForm(initialForm)
            setShowForm(true)
          }}
          disabled={saving}
          className="flex items-center gap-2 bg-blue-600
            text-white px-4 py-3 rounded-lg cursor-pointer"
        >
          <UserPlus size={19} />
          Add Officer
        </button>
      </PageHeader>

      {showForm && (
        <section className="bg-white border border-slate-200
          rounded-xl p-6 mb-6">

          <div className="flex justify-between mb-5">
            <h2 className="font-semibold text-lg">
              Create Officer
            </h2>

            <button
              disabled={saving}
              onClick={() => {
                setShowForm(false)
                setForm(initialForm)
              }}
              aria-label="Close form"
            >
              <X size={21} />
            </button>
          </div>

          <form
            onSubmit={handleCreate}
            className="space-y-4 max-w-2xl"
          >
            <FormInput
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={100}
              disabled={saving}
              required
            />

            <FormInput
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              maxLength={150}
              disabled={saving}
              required
            />

            <FormInput
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              disabled={saving}
              required
            />

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2
                bg-blue-600 text-white px-5 py-3
                rounded-lg disabled:opacity-50"
            >
              {saving && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {saving ? 'Creating...' : 'Create Officer'}
            </button>
          </form>
        </section>
      )}

      {loading ? (
        <LoadingSpinner message="Loading officers..." />
      ) : error ? (
        <div className="bg-red-50 text-red-700 p-5 rounded-xl">
          <p>{error}</p>

          <button
            onClick={() => setRefreshKey((v) => v + 1)}
            className="underline mt-3"
          >
            Try Again
          </button>
        </div>
      ) : (
        <div className="space-y-6">

          <section className="bg-white border border-slate-200
            rounded-xl p-5">

            <div className="flex flex-wrap items-center
              justify-between gap-4 mb-5">

              <h2 className="font-semibold">
                Registered Officers ({officers.length})
              </h2>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search officers..."
                  aria-label="Search officers"
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            {!filteredOfficers.length ? (
              <EmptyState
                title="No officers found"
                description="Create an officer or change your search."
              />
            ) : (
              <div className="grid sm:grid-cols-2
                xl:grid-cols-3 gap-4">

                {filteredOfficers.map((officer) => (
                  <div
                    key={officer.id}
                    className="border border-slate-200
                      rounded-xl p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100
                        text-blue-600 p-3 rounded-full">

                        <UserRound size={22} />
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold break-words">
                          {officer.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          Officer #{officer.id}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600
                      break-all mt-4">
                      {officer.email}
                    </p>

                    <span className="inline-block mt-3
                      bg-purple-100 text-purple-700
                      text-xs px-3 py-1 rounded-full">
                      OFFICER
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200
            rounded-xl p-6 space-y-5">

            <div className="flex items-center gap-2">
              <Tags size={22} className="text-blue-600" />

              <h2 className="font-semibold text-lg">
                Officer Category Mapping
              </h2>
            </div>

            <div>
              <label
                htmlFor="mapping-category"
                className="block text-sm font-medium mb-2"
              >
                Select Category
              </label>

              <select
                id="mapping-category"
                value={categoryId}
                disabled={mappingBusy}
                onChange={(e) => {
                  setCategoryId(e.target.value)
                  setSelectedOfficer('')
                  setMappedOfficers([])
                  setMappingError(null)
                  setMappingLoading(Boolean(e.target.value))
                }}
                className={inputClass}
              >
                <option value="">Choose category</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {categoryId && (
              mappingLoading ? (
                <LoadingSpinner message="Loading mappings..." />
              ) : mappingError ? (
                <div className="text-red-600 text-sm">
                  {mappingError}

                  <button
                    className="underline ml-3"
                    onClick={() =>
                      setMappingRefresh((v) => v + 1)
                    }
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleMapping}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <select
                      aria-label="Officer to map"
                      value={selectedOfficer}
                      disabled={mappingBusy}
                      onChange={(e) =>
                        setSelectedOfficer(e.target.value)
                      }
                      className={inputClass}
                      required
                    >
                      <option value="">Select officer</option>

                      {availableOfficers.map((officer) => (
                        <option
                          key={officer.id}
                          value={officer.id}
                        >
                          {officer.name} ({officer.email})
                        </option>
                      ))}
                    </select>

                    <button
                      type="submit"
                      disabled={mappingBusy || !selectedOfficer}
                      className="bg-blue-600 text-white
                        px-5 py-3 rounded-lg shrink-0
                        disabled:opacity-50"
                    >
                      Map Officer
                    </button>
                  </form>

                  <h3 className="font-medium">
                    Mapped Officers ({mappedOfficers.length})
                  </h3>

                  {!mappedOfficers.length && (
                    <p className="text-sm text-slate-500">
                      No officers mapped to this category.
                    </p>
                  )}

                  {mappedOfficers.map((officer) => (
                    <div
                      key={officer.id}
                      className="flex flex-wrap justify-between
                        items-center gap-3 border
                        border-slate-200 rounded-lg p-4"
                    >
                      <div>
                        <p className="font-medium">
                          {officer.name}
                        </p>

                        <p className="text-xs text-slate-500
                          break-all">
                          {officer.email}
                        </p>
                      </div>

                      <button
                        disabled={mappingBusy}
                        onClick={() => handleRemove(officer.id)}
                        className="text-red-600 bg-red-50
                          rounded-lg px-3 py-2 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </>
              )
            )}
          </section>
        </div>
      )}
    </>
  )
}