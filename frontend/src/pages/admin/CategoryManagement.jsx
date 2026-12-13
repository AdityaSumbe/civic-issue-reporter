import { useEffect, useState } from 'react'

import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import FormInput from '../../components/forms/FormInput'

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../../api/adminApi'

import { getErrorMessage } from '../../utils/errorUtils'

const initialForm = {
  name: '',
  description: '',
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(initialForm)

  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadCategories() {
      setLoading(true)
      setError(null)

      try {
        const data = await getCategories(controller.signal)

        if (!controller.signal.aborted) {
          setCategories(data)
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

    loadCategories()

    return () => controller.abort()
  }, [refreshKey])

  function openCreateForm() {
    setEditingId(null)
    setForm(initialForm)
    setShowForm(true)
  }

  function openEditForm(category) {
    setEditingId(category.id)

    setForm({
      name: category.name || '',
      description: category.description || '',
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
      toast.error('Category name is required')
      return
    }

    if (
      editingId !== null &&
      categories.some(
        (category) =>
          category.id === editingId &&
          category.name.toLowerCase() === 'other'
      ) &&
      form.name.trim() !== 'Other'
    ) {
      toast.error('Keep the Other category for AI fallback')
      return
    }

    setSaving(true)

    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
    }

    try {
      if (editingId !== null) {
        await updateCategory(editingId, data)
        toast.success('Category updated successfully')
      } else {
        await createCategory(data)
        toast.success('Category created successfully')
      }

      closeForm()
      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(category) {
    if (deletingId !== null || saving) return

    if (category.name.toLowerCase() === 'other') {
      toast.error('The Other category is required for AI fallback')
      return
    }

    if (
      !window.confirm(
        `Permanently delete category "${category.name}"?`
      )
    ) {
      return
    }

    setDeletingId(category.id)

    try {
      await deleteCategory(category.id)

      toast.success('Category deleted successfully')

      setRefreshKey((value) => value + 1)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredCategories = categories.filter(
    (category) =>
      `${category.name} ${category.description || ''}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
  )

  return (
    <>
      <PageHeader
        title="Category Management"
        description="Manage civic issue categories used by the AI classification system."
      >
        <button
          onClick={openCreateForm}
          disabled={saving || deletingId !== null}
          className="flex items-center gap-2 bg-blue-600
            text-white px-4 py-3 rounded-lg"
        >
          <Plus size={19} />
          Add Category
        </button>
      </PageHeader>

      {showForm && (
        <section className="bg-white border border-slate-200
          rounded-xl p-6 mb-6">

          <div className="flex justify-between mb-5">
            <h2 className="text-lg font-semibold">
              {editingId !== null
                ? 'Edit Category'
                : 'Create Category'}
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
              label="Category Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={100}
              disabled={saving}
              required
            />

            <div>
              <label
                htmlFor="category-description"
                className="block text-sm font-medium mb-2"
              >
                Description
              </label>

              <textarea
                id="category-description"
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

              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </form>
        </section>
      )}

      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 mb-6 text-sm text-blue-800">

        Categories are used for AI classification and officer
        assignment. Categories linked to issues or officers
        cannot be deleted.

      </div>

      <div className="flex flex-wrap items-center
        justify-between gap-4 mb-5">

        <p className="text-sm text-slate-600">
          {loading || error
            ? 'Categories'
            : `${categories.length} categories`}
        </p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          aria-label="Search categories"
          className="bg-white border border-slate-300
            rounded-lg p-3 text-sm"
        />
      </div>

      {loading ? (
        <LoadingSpinner message="Loading categories..." />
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
      ) : !filteredCategories.length ? (
        <EmptyState
          title="No categories found"
          description="Create a category or change your search."
        />
      ) : (
        <div className="grid sm:grid-cols-2
          2xl:grid-cols-3 gap-5">

          {filteredCategories.map((category) => (
            <article
              key={category.id}
              className="bg-white border border-slate-200
                rounded-xl p-5 flex flex-col"
            >
              <div className="flex items-center
                justify-between mb-4">

                <div className="bg-blue-100 text-blue-600
                  rounded-xl p-3">
                  <Tags size={23} />
                </div>

                <span className="text-xs text-slate-500">
                  #{category.id}
                </span>
              </div>

              <h3 className="text-lg font-semibold">
                {category.name}
              </h3>

              <p className="text-sm text-slate-500 mt-2
                break-words">
                {category.description || 'No description'}
              </p>

              <div className="mt-auto pt-5">
                <div className="flex flex-wrap gap-3
                  border-t border-slate-100 pt-4">

                  <button
                    onClick={() => openEditForm(category)}
                    disabled={saving || deletingId !== null}
                    className="flex items-center gap-2
                      bg-blue-50 text-blue-600
                      rounded-lg px-3 py-2 text-sm"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  {category.name.toLowerCase() !== 'other' ? (
                    <button
                      onClick={() => handleDelete(category)}
                      disabled={saving || deletingId !== null}
                      className="flex items-center gap-2
                        bg-red-50 text-red-600
                        rounded-lg px-3 py-2 text-sm"
                    >
                      <Trash2 size={16} />

                      {deletingId === category.id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500
                      self-center">
                      AI fallback category
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}