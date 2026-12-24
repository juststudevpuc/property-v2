import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { adminLogin, getAdminToken } from '@/lib/api'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(import.meta.env.DEV ? 'admin@gmail.com' : '')
  const [password, setPassword] = useState(import.meta.env.DEV ? 'admin123' : '')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (getAdminToken()) {
      navigate('/admin/projects', { replace: true })
    }
  }, [navigate])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await adminLogin(email, password)
      navigate('/admin/projects')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#faf8f6] p-6 text-greyon-ink selection:bg-[#c4a35a]/20">
      <div className="w-full max-w-md bg-white border border-stone-300/80 p-8 sm:p-10 rounded-none shadow-none space-y-6">
        
        {/* Header / Brand */}
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#c4a35a] font-medium block">
            House of GREYON // Management Portal
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-light text-[#18392f] tracking-tight">
            Schneitec CMS
          </h1>
          <p className="font-body text-xs text-stone-500 font-light leading-relaxed">
            Sign in to manage sanctuaries, residential dossiers &amp; guestbook records.
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-3.5 border border-red-300/80 bg-red-50/70 text-xs text-red-700 rounded-none leading-relaxed">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[11px] uppercase tracking-wider font-display text-stone-600 font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 bg-transparent border border-stone-300 text-xs text-greyon-ink rounded-none focus:outline-none focus:border-[#18392f] transition-colors"
              placeholder="admin@gmail.com"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-[11px] uppercase tracking-wider font-display text-stone-600 font-medium"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-none border border-stone-300 bg-transparent pr-12 pl-3.5 text-xs text-greyon-ink transition-colors focus:border-[#18392f] focus:outline-none"
                placeholder="••••••••"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-controls="admin-password"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-stone-600 hover:text-[#18392f] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#18392f]"
              >
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 flex items-center justify-center bg-[#18392f] text-white hover:bg-[#c4a35a] hover:text-[#18392f] transition-colors text-xs uppercase tracking-[0.2em] font-display font-medium rounded-none disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
          </button>
        </form>

        {/* Return to Public Website */}
        <div className="pt-4 border-t border-stone-200/80 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#18392f] transition-colors font-light"
          >
            <span>&larr;</span>
            <span>Return to Public Website</span>
          </Link>
        </div>

      </div>
    </main>
  )
}

