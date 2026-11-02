import { useState } from 'react'
import { useAuth } from '../features/auth/useAuth'
import { useTheme, type ThemeName } from '../context/ThemeContext'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

const THEME_OPTIONS: { value: ThemeName; label: string; color: string }[] = [
  { value: 'purple', label: 'Purple', color: '#aa3bff' },
  { value: 'blue', label: 'Blue', color: '#2563eb' },
  { value: 'green', label: 'Green', color: '#16a34a' },
  { value: 'orange', label: 'Orange', color: '#ea580c' },
]

export function SettingsPage() {
  const { user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true)

  const handleThemeChange = (newTheme: ThemeName) => {
    setTheme(newTheme)
    toast.success(`Theme changed to ${newTheme}`)
  }

  const handleNotificationsChange = () => {
    setIsNotificationsEnabled(!isNotificationsEnabled)
    toast.success(
      `Notifications ${!isNotificationsEnabled ? 'enabled' : 'disabled'}`
    )
  }

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your preferences and account settings
        </p>
      </header>

      {/* Account Settings */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Account</h2>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Username
            </label>
            <p className="mt-1 text-foreground">{user?.username}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Email
            </label>
            <p className="mt-1 text-foreground">{user?.email}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Full Name
            </label>
            <p className="mt-1 text-foreground">
              {user?.firstName} {user?.lastName}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm">
          Edit Profile
        </Button>
      </section>

      {/* Theme Settings */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Appearance</h2>
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground">
            Theme Color
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handleThemeChange(option.value)}
                className={`rounded-lg border-2 p-3 transition-all ${
                  theme === option.value
                    ? 'border-primary'
                    : 'border-border hover:border-muted-foreground'
                }`}
              >
                <div
                  className="mb-2 h-8 rounded"
                  style={{ backgroundColor: option.color }}
                />
                <span className="text-sm font-medium text-foreground">
                  {option.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Notification Settings */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-xl font-semibold text-foreground">Notifications</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Email Notifications</p>
              <p className="text-sm text-muted-foreground">
                Receive email updates about your account
              </p>
            </div>
            <button
              onClick={handleNotificationsChange}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isNotificationsEnabled ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isNotificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="space-y-4 rounded-lg border-2 border-destructive/30 bg-destructive-soft p-6">
        <h2 className="text-xl font-semibold text-destructive">Danger Zone</h2>
        <p className="text-sm text-muted-foreground">
          These actions cannot be undone. Please proceed with caution.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            variant="destructive"
            onClick={handleLogout}
          >
            Log Out
          </Button>
          <Button variant="outline" disabled>
            Delete Account
          </Button>
        </div>
      </section>
    </div>
  )
}
