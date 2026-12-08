import { useState } from 'react'
import Button from '../../components/ui/Button'
import Checkbox from '../../components/ui/Checkbox'
import Field, { inputClass } from '../../components/ui/Field'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import Skeleton from '../../components/ui/Skeleton'
import { useTheme, type ThemePreference } from '../../hooks/useTheme'
import { canUse } from '../../api'
import { CURRENCIES, DATE_FORMATS, savePreferences, setPreferences, usePreferences, type Preferences } from '../../api/preferences'
import { isDemoMode } from '../../api/apiConfig'
import { useCategories } from '../../api/queries'
import ApiSection from './components/ApiSection'
import AddCategoryDialog from './components/AddCategoryDialog'
import SettingsSection from './components/SettingsSection'

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'auto', label: 'Automatique' },
]

const CURRENCY_LABELS: Record<(typeof CURRENCIES)[number], string> = { EUR: 'Euro (€)', USD: 'Dollar ($)' }
const DATE_FORMAT_LABELS: Record<(typeof DATE_FORMATS)[number], string> = {
  text: 'Jour et mois (6 déc.)',
  dmy: 'JJ/MM/AAAA',
  iso: 'AAAA-MM-JJ',
}

export default function Settings() {
  const { preference: theme, setPreference: setTheme } = useTheme()
  const preferences = usePreferences()
  const [preferencesError, setPreferencesError] = useState<string | null>(null)
  const [autoCategorize, setAutoCategorize] = useState(true)
  const [addCategoryOpen, setAddCategoryOpen] = useState(false)
  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useCategories()

  // Applied at once, then saved (on the server, or on this device in demo mode). Put back if the save fails.
  const updatePreferences = async (changes: Partial<Preferences>) => {
    const previous = preferences
    setPreferencesError(null)
    setPreferences({ ...previous, ...changes })
    try {
      await savePreferences({ ...previous, ...changes }, isDemoMode())
    } catch (e) {
      setPreferences(previous)
      setPreferencesError(e instanceof Error ? e.message : 'Enregistrement impossible')
    }
  }

  return (
    <div className="flex max-w-[880px] flex-col gap-5">
      <PageHeader title="Paramètres" />

      <ApiSection />

      <SettingsSection title="Comptes" description="Les noms affichés dans l'app.">
        <Field label="Compte principal">
          <input className={inputClass} defaultValue="Compte principal" />
        </Field>
        <Field label="Épargne">
          <input className={inputClass} defaultValue="Épargne" />
        </Field>
      </SettingsSection>

      <SettingsSection title="Catégories" description="Utilisées pour la répartition des dépenses sur l'accueil.">
        {categoriesError && <p role="alert" className="text-[13px] text-err-ink">{categoriesError.message}</p>}
        <div className="flex flex-wrap gap-2">
          {categoriesLoading &&
            [0, 1, 2, 3, 4].map((row) => <Skeleton key={row} className="h-8 w-28 rounded-full" />)}
          {categories.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-sm">
              <i className="size-2.5 rounded-full" style={{ background: c.color }} />
              {c.emoji && <span aria-hidden="true">{c.emoji}</span>}
              {c.name}
            </span>
          ))}
        </div>
        {canUse('createCategory') && (
          <div>
            <Button variant="ghost" onClick={() => setAddCategoryOpen(true)}>Ajouter une catégorie</Button>
            <AddCategoryDialog open={addCategoryOpen} onClose={() => setAddCategoryOpen(false)} />
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Préférences" description="Affichage et formats.">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-ink">Thème</span>
          <ToggleGroup
            label="Thème"
            options={THEME_OPTIONS}
            value={theme}
            onChange={setTheme}
          />
          {theme === 'auto' && <span className="text-[13px] text-ink-soft">Suit le réglage clair ou sombre de votre appareil.</span>}
        </div>
        <Checkbox checked={autoCategorize} onChange={setAutoCategorize}>
          <span>
            Catégoriser automatiquement les dépenses avec l'IA
            <span className="block text-[13px] text-ink-soft">Vous pouvez toujours corriger la catégorie proposée.</span>
          </span>
        </Checkbox>
        <Field label="Devise">
          <select
            className={inputClass}
            value={preferences.currency}
            onChange={(e) => void updatePreferences({ currency: e.target.value as Preferences['currency'] })}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{CURRENCY_LABELS[c]}</option>
            ))}
          </select>
        </Field>
        <Field label="Format de date">
          <select
            className={inputClass}
            value={preferences.dateFormat}
            onChange={(e) => void updatePreferences({ dateFormat: e.target.value as Preferences['dateFormat'] })}
          >
            {DATE_FORMATS.map((f) => (
              <option key={f} value={f}>{DATE_FORMAT_LABELS[f]}</option>
            ))}
          </select>
        </Field>
        {preferencesError && <p role="alert" className="text-[13px] text-err-ink">{preferencesError}</p>}
      </SettingsSection>

      <p className="text-center text-[13px] text-ink-soft">Oseille v{__APP_VERSION__}</p>
    </div>
  )
}
