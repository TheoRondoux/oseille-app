import { useState } from 'react'
import Button from '../../components/ui/Button'
import Checkbox from '../../components/ui/Checkbox'
import Chip from '../../components/ui/Chip'
import Field, { inputClass } from '../../components/ui/Field'
import ToggleGroup from '../../components/ui/ToggleGroup'
import PageHeader from '../../components/PageHeader'
import Skeleton from '../../components/ui/Skeleton'
import { useCategories } from '../../api/queries'
import SettingsSection from './components/SettingsSection'

const THEMES = ['Clair', 'Sombre', 'Automatique'] as const
type Theme = (typeof THEMES)[number]

export default function Settings() {
  const [sheetId, setSheetId] = useState('')
  const [connectionOk, setConnectionOk] = useState<boolean | null>(null)
  const [theme, setTheme] = useState<Theme>('Clair')
  const [autoCategorize, setAutoCategorize] = useState(true)
  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useCategories()

  // Mocked connection test until the real n8n webhook exists.
  const testConnection = () => setConnectionOk(sheetId.trim().length > 0)

  return (
    <div className="flex max-w-[880px] flex-col gap-5">
      <PageHeader title="Paramètres" />

      <SettingsSection title="Google Sheet" description="La feuille qui contient vos comptes et vos dépenses.">
        <Field label="Identifiant de la feuille">
          <input className={inputClass} value={sheetId} onChange={(e) => setSheetId(e.target.value)} placeholder="1xYz…" />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {connectionOk !== null && (
            <Chip tone={connectionOk ? 'default' : 'error'}>{connectionOk ? 'Connectée' : 'Identifiant manquant'}</Chip>
          )}
          <Button variant="ghost" onClick={testConnection}>Tester la connexion</Button>
        </div>
      </SettingsSection>

      <SettingsSection title="Comptes" description="Les noms affichés dans l'app.">
        <Field label="Compte principal">
          <input className={inputClass} defaultValue="Compte principal" />
        </Field>
        <Field label="Épargne">
          <input className={inputClass} defaultValue="Épargne" />
        </Field>
      </SettingsSection>

      <SettingsSection title="Catégories" description="Celles de votre Google Sheet, utilisées pour la répartition sur l'accueil.">
        {categoriesError && <p role="alert" className="text-[13px] text-err-ink">{categoriesError.message}</p>}
        <div className="flex flex-wrap gap-2">
          {categoriesLoading &&
            [0, 1, 2, 3, 4].map((row) => <Skeleton key={row} className="h-8 w-28 rounded-full" />)}
          {categories.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm">
              <i className="size-2.5 rounded-full" style={{ background: c.color }} />
              {c.emoji && <span aria-hidden="true">{c.emoji}</span>}
              {c.name}
            </span>
          ))}
        </div>
        <div>
          <Button variant="ghost">Ajouter une catégorie</Button>
        </div>
      </SettingsSection>

      <SettingsSection title="Préférences" description="Affichage et formats.">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-ink">Thème</span>
          <ToggleGroup
            label="Thème"
            options={THEMES.map((t) => ({ value: t, label: t }))}
            value={theme}
            onChange={setTheme}
          />
        </div>
        <Checkbox checked={autoCategorize} onChange={setAutoCategorize}>
          <span>
            Catégoriser automatiquement les dépenses avec l'IA
            <span className="block text-[13px] text-ink-soft">Vous pouvez toujours corriger la catégorie proposée.</span>
          </span>
        </Checkbox>
        <Field label="Devise">
          <select className={inputClass}>
            <option>Euro (€)</option>
            <option>Dollar ($)</option>
          </select>
        </Field>
        <Field label="Format de date">
          <select className={inputClass}>
            <option>JJ/MM/AAAA</option>
            <option>AAAA-MM-JJ</option>
          </select>
        </Field>
      </SettingsSection>

      <SettingsSection title="Zone sensible" description="Ces actions sont irréversibles." danger>
        <p className="text-sm text-ink-soft">Supprimer toutes les dépenses du mois en cours.</p>
        <div>
          <Button variant="danger">Réinitialiser le mois</Button>
        </div>
      </SettingsSection>
    </div>
  )
}
