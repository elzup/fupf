import { useMessages } from '../i18n'

export type Theme = 'light' | 'dark'

export const THEMES: readonly Theme[] = ['light', 'dark']

interface ThemeSwitchProps {
  theme: Theme
  onChange: (value: Theme) => void
}

export function ThemeSwitch({ theme, onChange }: ThemeSwitchProps) {
  const m = useMessages().identicon.theme
  return (
    <div className="radio-group lang-switch" aria-label={m.label}>
      {THEMES.map((value) => (
        <span key={value}>
          <input
            type="radio"
            name="theme"
            id={`theme-${value}`}
            value={value}
            checked={theme === value}
            onChange={() => onChange(value)}
          />
          <label htmlFor={`theme-${value}`}>{m[value]}</label>
        </span>
      ))}
    </div>
  )
}
