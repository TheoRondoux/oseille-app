import Chip from '../../../components/ui/Chip'
import type { TestResult } from '../useEndpointTests'

interface Props {
  result: TestResult | undefined
  testable: boolean
}

// Status of one endpoint: its last test, or why it has none.
export default function TestChip({ result, testable }: Props) {
  if (!testable) {
    return (
      <Chip tone="muted" title="Cet endpoint modifie vos données : il n'est jamais appelé pendant le test.">
        Non testable
      </Chip>
    )
  }
  if (!result) return <Chip tone="muted">À tester</Chip>
  if (result.status === 'pending') return <Chip tone="muted">Test…</Chip>
  if (result.status === 'ok') return <Chip>OK · {result.ms} ms</Chip>
  return <Chip tone="error">Erreur</Chip>
}
