// First screen when no API is configured: what the setup involves, with three ways in (configure, import a
// config file exported from another device, or try the demo).
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getServerApiConfig, parseApiConfig } from '../../api/apiConfig'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DemoDialog from './DemoDialog'

const STEPS = [
  { title: "Renseigner l'API", text: "L'URL de base et vos identifiants (clé d'API ou Basic)." },
  { title: 'Configurer les endpoints', text: 'Les actions pour lister, ajouter et pointer les mouvements, lire les soldes.' },
  { title: 'Tester et enregistrer', text: "Vérifiez que tout répond avant d'utiliser l'app." },
]

export default function Welcome() {
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [demoOpen, setDemoOpen] = useState(false)
  const hasServerConfig = getServerApiConfig() !== null

  // The imported config opens in the setup page, to be tested before it is saved.
  const importFile = async (file: File) => {
    setImportError(null)
    try {
      const config = parseApiConfig(JSON.parse(await file.text()))
      if (!config) throw new Error()
      navigate('/setup', { state: { config } })
    } catch {
      setImportError("Ce fichier n'est pas une configuration Oseille (fichier exporté depuis Paramètres › API).")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12 max-md:px-4 max-md:py-8">
      <div className="flex w-full max-w-[640px] flex-col gap-6 animate-page-in">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-11" />
          <span className="font-display text-[30px] font-semibold">Oseille</span>
        </div>

        <div>
          <h1 className="font-display text-[44px] leading-[1.1] font-bold max-md:text-[32px]">Bienvenue sur Oseille</h1>
          <p className="mt-4 text-lg leading-relaxed text-[#1f3324] max-md:text-base">
            Gérez vos comptes et vos mouvements depuis une seule app. Oseille s'appuie sur votre API pour lire et
            modifier vos données. Pour commencer, il vous faudra l'adresse de l'API et vos identifiants.
          </p>
        </div>

        <p className="rounded-xl bg-[#dcfce7] px-3.5 py-3 text-[15px]">
          <b>Aucune connexion à votre banque n'est requise.</b> Vous pointez vos mouvements vous-même, comme sur votre
          relevé.
        </p>

        {hasServerConfig && (
          <p className="rounded-xl border border-line bg-white px-3.5 py-3 text-[15px]">
            <b>Ce serveur fournit déjà une configuration.</b> Elle est pré-remplie à l'étape suivante : il ne reste qu'à
            la vérifier et à l'enregistrer, et vous pourrez modifier chaque endpoint.
          </p>
        )}

        <Card className="flex flex-col gap-3.5 rounded-[18px]" aria-label="Ce qui vous attend">
          {STEPS.map((step, index) => (
            <div key={step.title} className="flex items-start gap-3.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#dcfce7] font-bold text-brand">
                {index + 1}
              </span>
              <div>
                <b className="block font-semibold">{step.title}</b>
                <span className="text-sm text-ink-soft">{step.text}</span>
              </div>
            </div>
          ))}
        </Card>

        <div className="flex flex-wrap items-center gap-3 max-md:flex-col max-md:items-stretch">
          <Link
            to="/setup"
            className="rounded-xl bg-brand-gradient px-5 py-3.5 text-center font-semibold text-white hover:opacity-90"
          >
            Commencer la configuration
          </Link>
          <Button variant="ghost" className="rounded-xl px-5 py-3.5" onClick={() => fileInput.current?.click()}>
            J'ai déjà une configuration
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void importFile(file)
            }}
          />
          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="cursor-pointer px-1 py-2 font-semibold text-brand underline-offset-2 hover:underline"
          >
            Activer le mode démo
          </button>
        </div>
        {importError && (
          <p role="alert" className="-mt-3 text-sm text-err-ink">
            {importError}
          </p>
        )}
        <p className="-mt-3 text-sm text-ink-soft">Le mode démo utilise des données fictives, sans configuration.</p>
      </div>

      <DemoDialog open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  )
}
