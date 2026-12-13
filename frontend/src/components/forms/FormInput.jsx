import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function FormInput({
  label,
  type = 'text',
  icon: Icon,
  ...props
}) {
  const id = useId()
  const [showPassword, setShowPassword] = useState(false)

  const isPassword = type === 'password'

  return (
    <div className="space-y-2">

      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">

        {Icon && (
          <Icon
            size={19}
            className="absolute left-3 top-1/2
              -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          {...props}
          id={id}
          type={
            isPassword && showPassword
              ? 'text'
              : type
          }
          className={`w-full rounded-lg border
            border-slate-300 bg-white py-3
            text-slate-900 outline-none
            focus:border-blue-500 focus:ring-2
            focus:ring-blue-100
            ${Icon ? 'pl-10' : 'pl-4'}
            ${isPassword ? 'pr-12' : 'pr-4'}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword
                ? 'Hide password'
                : 'Show password'
            }
            className="absolute right-3 top-1/2
              -translate-y-1/2 text-slate-500
              cursor-pointer"
          >
            {showPassword
              ? <EyeOff size={19} />
              : <Eye size={19} />}
          </button>
        )}

      </div>

    </div>
  )
}