import { useMediaQuery } from '../../hooks/useMediaQuery'
import DesktopHome from './components/DesktopHome'
import MobileHome from './components/MobileHome'

// Mobile and desktop layouts follow different mockups, so they are separate components.
export default function Home() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  return isMobile ? <MobileHome /> : <DesktopHome />
}
