import { useEffect, useState } from 'react'

import {
  Building2,
  Plus,
  Pencil,
  LoaderCircle,
  X,
  Mail,
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import FormInput from '../../components/forms/FormInput'

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  activateDepartment,
  deactivateDepartment,
} from '../../api/adminApi'

import { getErrorMessage } from '../../utils/errorUtils'

const initialForm = {
  name: '',
  description: '',
  contactEmail: '',
}

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState(null)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadDepartments() {
      setLoading(true)
      setError(null)

      try {
        const data = await getDepartments(controller.signal)

        if (!controller.signal.aborted) {
          setDepartments(data)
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

    loadDepartments()

    return () => controller.abort()
  }, [refreshKey])

  function openCreateForm() {
    setEditingId(null)
    setForm(initialForm)
    setShowForm(true)
  }

  function openEditForm(department) {
    setEditingId(department.id)

    setForm({
      name: department.name || '',
      description: department.description || '',
      contactEmail: department.contactEmail || '',
    })

    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    if (!form.name.trim()) {
      toast.error('Department name is required')
      return
    }

    setSaving(true)

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      contactEmail: form.contactEmail.trim() || null,
    }

    try {
      if (editingId !== null) {
        await updateDepartment(editingId, data)
        toast.success('Department updated successfully')
      } else {
        await createDepartment(data)
        toast.success('Department created successfully')
      }

      closeForm()
      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function toggleDepartment(department) {
    if (processingId !== null || saving) return

    const action = department.active
      ? 'deactivate'
      : 'activate'

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${department.name}?`
      )
    ) {
      return
    }

    setProcessingId(department.id)

    try {
      if (department.active) {
        await deactivateDepartment(department.id)
      } else {
        await activateDepartment(department.id)
      }

      toast.success(`Department ${action}d successfully`)

      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessingId(null)
    }
  }

  const filteredDepartments = departments.filter(
    (department) => {
      const matchesSearch = department.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())

      const matchesFilter =
        filter === 'ALL' ||
        (filter === 'ACTIVE' && department.active) ||
        (filter === 'INACTIVE' && !department.active)

      return matchesSearch && matchesFilter
    }
  )

  return (
    <>
      <PageHeader
        title="Department Management"
        description="Manage civic departments and their availability."
      >
        <button
          onClick={openCreateForm}
          disabled={saving || processingId !== null}
          className="flex items-center gap-2 bg-blue-600
            text-white px-4 py-3 rounded-lg"
        >
          <Plus size={19} />
          Add Department
        </button>
      </PageHeader>

      {showForm && (
        <section className="bg-white border border-slate-200
          rounded-xl p-6 mb-6">

          <div className="flex justify-between mb-5">
            <h2 className="text-lg font-semibold">
              {editingId !== null
                ? 'Edit Department'
                : 'Create Department'}
            </h2>

            <button
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >
              <X size={21} />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 max-w-2xl"
          >
            <FormInput
              label="Department Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={150}
              disabled={saving}
              required
            />

            <FormInput
              label="Contact Email"
              name="contactEmail"
              type="email"
              value={form.contactEmail}
              onChange={handleChange}
              maxLength={150}
              disabled={saving}
            />

            <div>
              <label
                htmlFor="department-description"
                className="block text-sm font-medium mb-2"
              >
                Description
              </label>

              <textarea
                id="department-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={500}
                disabled={saving}
                rows={4}
                className="w-full border border-slate-300
                  rounded-lg p-3 outline-none
                  focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-blue-600
                text-white px-5 py-3 rounded-lg
                disabled:opacity-50"
            >
              {saving && (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              )}

              {saving ? 'Saving...' : 'Save Department'}
            </button>
          </form>
        </section>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {[
          ['Total Departments', departments.length],
          [
            'Active Departments',
            departments.filter((d) => d.active).length,
          ],
          [
            'Inactive Departments',
            departments.filter((d) => !d.active).length,
          ],
        ].map(([label, count]) => (
          <div
            key={label}
            className="bg-white border border-slate-200
              rounded-xl p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>

            <p className="text-3xl font-bold
              text-slate-900 mt-2">
              {loading || error ? '—' : count}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments..."
          aria-label="Search departments"
          className="flex-1 min-w-40 border border-slate-300
            rounded-lg bg-white p-3 text-sm"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter departments"
          className="border border-slate-300
            rounded-lg bg-white p-3 text-sm"
        >
          <option value="ALL">All Departments</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading departments..." />
      ) : error ? (
        <div className="bg-red-50 text-red-700 rounded-xl p-5">
          {error}

          <button
            onClick={() => setRefreshKey((v) => v + 1)}
            className="underline ml-3"
          >
            Retry
          </button>
        </div>
      ) : !filteredDepartments.length ? (
        <EmptyState
          title="No departments found"
          description="Add a department or change the filters."
        />
      ) : (
        <div className="grid md:grid-cols-2
          2xl:grid-cols-3 gap-5">

          {filteredDepartments.map((department) => (
            <article
              key={department.id}
              className="bg-white border border-slate-200
                rounded-xl p-5 flex flex-col"
            >
              <div className="flex items-center
                justify-between gap-3 mb-4">

                <div className="bg-blue-100 text-blue-600
                  rounded-xl p-3">
                  <Building2 size={24} />
                </div>

                <span className={`text-xs font-semibold
                  rounded-full px-3 py-1
                  ${department.active
                    ? 'bg-green-100 text-green-700'
                    : 'bg-slate-100 text-slate-600'}`}>
                  {department.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>

              <h3 className="font-semibold text-lg">
                {department.name}
              </h3>

              <p className="text-sm text-slate-500 mt-2
                break-words">
                {department.description || 'No description'}
              </p>

              <div className="flex items-center gap-2
                text-sm text-slate-600 mt-4">
                <Mail size={17} className="shrink-0" />

                <span className="break-all">
                  {department.contactEmail || 'No contact email'}
                </span>
              </div>

              <div className="mt-auto pt-5">
                <div className="flex flex-wrap gap-3
                  border-t border-slate-100 pt-4">

                  <button
                    onClick={() => openEditForm(department)}
                    disabled={saving || processingId !== null}
                    className="flex items-center gap-2
                      text-blue-600 bg-blue-50
                      px-3 py-2 rounded-lg text-sm"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => toggleDepartment(department)}
                    disabled={saving || processingId !== null}
                    className={`px-3 py-2 rounded-lg text-sm
                      ${department.active
                        ? 'bg-red-50 text-red-600'
                        : 'bg-green-50 text-green-700'}`}
                  >
                    {processingId === department.id
                      ? 'Processing...'
                      : department.active
                        ? 'Deactivate'
                        : 'Activate'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}