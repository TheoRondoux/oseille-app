import { useMediaQuery } from '../../hooks/useMediaQuery'
import BottomSheet from './BottomSheet'
import type { DialogProps } from './dialog'
import Modal from './Modal'

// Bottom sheet below the md breakpoint (Tailwind md = 768px), centred modal above it.
export default function ResponsiveDialog(props: DialogProps) {
  const isMobile = useMediaQuery('(max-width: 767px)')
  return isMobile ? <BottomSheet {...props} /> : <Modal {...props} />
}
