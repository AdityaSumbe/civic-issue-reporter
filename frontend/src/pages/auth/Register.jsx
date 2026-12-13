import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, LoaderCircle } from 'lucide-react'
import toast from 'react-hot-toast'

import AuthLayout from '../../layouts/AuthLayout'
import FormInput from '../../components/forms/FormInput'
import useAuth from '../../hooks/useAuth'

import { getDashboardPath } from '../../utils/roles'
import { getErrorMessage } from '../../utils/errorUtils'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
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

    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }

    if (form.password.length < 8) {
      toast.error('Password must contain at least 8 characters')
      return
    }

    if (!form.password.trim()) {
      toast.error('Password must not be blank')
      return
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      toast.error('Password must not exceed 72 bytes')
      return
    }

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })

      toast.success('Account created successfully!')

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
        Create your account
      </h1>

      <p className="text-slate-500 mt-2 mb-8">
        Join your community and start reporting civic issues.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">

        <FormInput
          label="Full name"
          name="name"
          icon={User}
          placeholder="Enter your full name"
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          maxLength={100}
          required
        />

        <FormInput
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          maxLength={150}
          required
        />

        <FormInput
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Minimum 8 characters"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />

        <FormInput
          label="Confirm password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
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

          {loading ? 'Creating account...' : 'Create account'}
        </button>

      </form>

      <p className="text-center text-sm text-slate-600 mt-6">
        Already registered?{' '}

        <Link
          to="/login"
          className="text-blue-600 font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>

    </AuthLayout>
  )
}