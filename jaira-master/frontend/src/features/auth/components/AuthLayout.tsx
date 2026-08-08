import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/lib/ThemeContext'
import { Button } from '@/components/ui/Button'

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}) {
  const { resolved, toggle } = useTheme()

  return (
    <div className="flex min-h-screen bg-bg">
      <div className="flex w-full flex-col px-5 py-8 sm:px-8 lg:px-16">
        <div className="mb-10 flex items-center justify-between">
          <Link to="/login" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white shadow-sm">
              T
            </span>
            <span className="font-bold tracking-tight text-fg">TaskFlow</span>
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggle}
            aria-label="Toggle theme"
          >
            {resolved === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </Button>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          <div className="mb-7">
            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {subtitle}
              </p>
            ) : null}
          </div>

          {children}

          {footer ? <div className="mt-6">{footer}</div> : null}
        </div>

        <p className="mt-10 text-center text-xs text-subtle">
          © {new Date().getFullYear()} TaskFlow - Task Management System
        </p>
      </div>
    </div>
  )
}
