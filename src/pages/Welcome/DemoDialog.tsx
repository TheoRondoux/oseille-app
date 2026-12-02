import { enableDemoMode } from '../../api/apiConfig'
import Button from '../../components/ui/Button'
import ResponsiveDialog from '../../components/ui/ResponsiveDialog'

// Confirms the demo mode, which cannot be left from the app (see enableDemoMode).
export default function DemoDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const activate = () => {
    enableDemoMode()
    window.location.replace('/')
  }

  return (
    <ResponsiveDialog open={open} title="Activer le mode démo ?" onClose={onClose}>
      <div className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed text-ink-soft">
          Oseille affichera des données fictives pour découvrir l'app, sans toucher à votre API.
        </p>
        <div role="alert" className="flex items-start gap-3 rounded-[14px] bg-warn-bg px-4 py-3.5 text-sm leading-relaxed text-warn-ink">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-warn-ink font-bold text-warn-bg">
            !
          </span>
          <div>
            <b className="mb-0.5 block text-[15px]">Une fois le mode démo activé, il faudra réinstaller l'app.</b>
            Vous ne pourrez revenir à votre configuration qu'après une réinstallation (ou en effaçant les données du
            site dans le navigateur).
          </div>
        </div>
        <div className="flex justify-end gap-2.5 max-md:flex-col-reverse">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={activate}>Activer le mode démo</Button>
        </div>
      </div>
    </ResponsiveDialog>
  )
}
