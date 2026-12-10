import PageHeader from '../../components/PageHeader'
import BankGapCard from './components/BankGapCard'

export default function BankGap() {
  return (
    <>
      <PageHeader
        title="Écart banque"
        subtitle="Saisissez les chiffres de votre application bancaire pour vérifier que l’app est à jour."
      />
      <BankGapCard />
    </>
  )
}
