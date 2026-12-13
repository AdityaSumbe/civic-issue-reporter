import { useEffect, useState } from 'react'

import {
  UserCheck,
  Building2,
  LoaderCircle,
} from 'lucide-react'

import toast from 'react-hot-toast'

import {
  getDepartments,
  getCategoryOfficers,
} from '../../api/adminApi'

import {
  assignOfficer,
  assignDepartment,
} from '../../api/issueApi'

import { getErrorMessage } from '../../utils/errorUtils'

export default function IssueAssignmentForm({
  issue,
  onUpdated,
}) {
  const [departments, setDepartments] = useState([])
  const [officers, setOfficers] = useState([])

  const [departmentId, setDepartmentId] = useState(
    issue.departmentId == null
      ? ''
      : String(issue.departmentId)
  )

  const [officerId, setOfficerId] = useState(
    issue.assignedToId == null
      ? ''
      : String(issue.assignedToId)
  )

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [processing, setProcessing] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const closed = [
    'RESOLVED',
    'VERIFIED',
    'REJECTED',
  ].includes(issue.status)

  useEffect(() => {
    if (closed) return

    const controller = new AbortController()

    async function loadOptions() {
      setLoading(true)
      setError(null)

      try {
        const [departmentData, officerData] =
          await Promise.all([
            getDepartments(controller.signal),

            issue.categoryId != null
              ? getCategoryOfficers(
                  issue.categoryId,
                  controller.signal
                )
              : Promise.resolve([]),
          ])

        if (!controller.signal.aborted) {
          setDepartments(
            departmentData.filter((d) => d.active)
          )

          setOfficers(officerData)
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

    loadOptions()

    return () => controller.abort()
  }, [issue.categoryId, closed, refreshKey])

  async function handleDepartment(event) {
    event.preventDefault()

    if (!departmentId || processing) return

    setProcessing('department')

    try {
      await assignDepartment(
        issue.id,
        Number(departmentId)
      )

      toast.success('Department assigned successfully')

      onUpdated()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(null)
    }
  }

  async function handleOfficer(event) {
    event.preventDefault()

    if (!officerId || processing) return

    setProcessing('officer')

    try {
      await assignOfficer(
        issue.id,
        Number(officerId)
      )

      toast.success('Officer assigned successfully')

      onUpdated()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setProcessing(null)
    }
  }

  const selectClass = `w-full border border-slate-300
    rounded-lg p-3 text-sm outline-none
    focus:border-blue-500`

  const buttonClass = `w-full bg-blue-600 text-white
    rounded-lg px-4 py-3 text-sm font-medium
    disabled:opacity-50 flex items-center
    justify-center gap-2`

  if (closed) return null

  return (
    <section className="bg-white border border-slate-200
      rounded-xl p-5 space-y-5">

      <div className="flex items-center gap-2">
        <UserCheck size={22} className="text-blue-600" />

        <h2 className="font-semibold">
          Issue Assignment
        </h2>
      </div>

      {loading ? (
        <div className="flex justify-center p-5">
          <LoaderCircle className="animate-spin text-blue-600" />
        </div>
      ) : error ? (
        <div className="text-sm text-red-600">
          {error}

          <button
            onClick={() => setRefreshKey((v) => v + 1)}
            className="underline ml-2"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <form
            onSubmit={handleDepartment}
            className="space-y-3"
          >
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-slate-500" />

              <label
                htmlFor="assignment-department"
                className="text-sm font-medium"
              >
                Assign Department
              </label>
            </div>

            <p className="text-xs text-slate-500">
              Current: {issue.departmentName || 'Not assigned'}
            </p>

            <select
              id="assignment-department"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              disabled={Boolean(processing)}
              className={selectClass}
              required
            >
              <option value="">Select department</option>

              {issue.departmentId != null &&
                !departments.some(
                  (d) => d.id === issue.departmentId
                ) && (
                  <option
                    value={String(issue.departmentId)}
                    disabled
                  >
                    {issue.departmentName} (Unavailable)
                  </option>
                )}

              {departments.map((department) => (
                <option
                  key={department.id}
                  value={department.id}
                >
                  {department.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={
                Boolean(processing) ||
                !departmentId ||
                Number(departmentId) === issue.departmentId
              }
              className={buttonClass}
            >
              {processing === 'department' && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              Assign Department
            </button>
          </form>

          <div className="border-t border-slate-200" />

          <form
            onSubmit={handleOfficer}
            className="space-y-3"
          >
            <label
              htmlFor="assignment-officer"
              className="text-sm font-medium"
            >
              Assign Officer
            </label>

            <p className="text-xs text-slate-500">
              Current: {issue.assignedToName || 'Not assigned'}
            </p>

            <p className="text-xs text-slate-500">
              Category: {issue.categoryName || 'Not assigned'}
            </p>

            <select
              id="assignment-officer"
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
              disabled={Boolean(processing)}
              className={selectClass}
              required
            >
              <option value="">Select eligible officer</option>

              {issue.assignedToId != null &&
                !officers.some(
                  (o) => o.id === issue.assignedToId
                ) && (
                  <option
                    value={String(issue.assignedToId)}
                    disabled
                  >
                    {issue.assignedToName} (Not mapped)
                  </option>
                )}

              {officers.map((officer) => (
                <option
                  key={officer.id}
                  value={officer.id}
                >
                  {officer.name}
                </option>
              ))}
            </select>

            {!officers.length && (
              <p className="text-xs text-amber-700
                bg-amber-50 rounded-lg p-3">
                No officers are mapped to this category.
                Configure category mappings in Officer Management.
              </p>
            )}

            <button
              type="submit"
              disabled={
                Boolean(processing) ||
                !officerId ||
                !officers.some(
                  (o) => o.id === Number(officerId)
                ) ||
                Number(officerId) === issue.assignedToId
              }
              className={buttonClass}
            >
              {processing === 'officer' && (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              )}

              Assign Officer
            </button>
          </form>
        </>
      )}
    </section>
  )
}