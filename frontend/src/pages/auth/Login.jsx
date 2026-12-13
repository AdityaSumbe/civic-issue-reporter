import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, LoaderCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import AuthLayout from '../../layouts/AuthLayout'
import FormInput from '../../components/forms/FormInput'
import useAuth from '../../hooks/useAuth'

import { getDashboardPath } from '../../utils/roles'
import { getErrorMessage } from '../../utils/errorUtils'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (loading) return

    setLoading(true)

    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      })

      toast.success(`Welcome, ${user.name}!`)

      navigate(getDashboardPath(user.role), {
        replace: true,
      })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>

      <h1 className="text-3xl font-bold text-slate-900">
        Welcome back
      </h1>

      <p className="text-slate-500 mt-2 mb-8">
        Sign in to your Civic Issue Reporter account.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">

        <FormInput
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <FormInput
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700
            text-white rounded-lg py-3 font-semibold
            flex items-center justify-center gap-2
            disabled:opacity-60 cursor-pointer"
        >
          {loading && (
            <LoaderCircle size={20} className="animate-spin" />
          )}

          {loading ? 'Signing in...' : 'Sign in'}
        </button>

      </form>

      <p className="text-center text-sm text-slate-600 mt-8">
        New citizen?{' '}

        <Link
          to="/register"
          className="text-blue-600 font-semibold hover:underline"
        >
          Create account
        </Link>
      </p>

    </AuthLayout>
  )
}