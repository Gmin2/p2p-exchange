import ReactLenis from 'lenis/react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/navbar'
import { ScrollBar } from './components/scrollbar'
import { WalletProvider } from './lib/wallet-context'
import Dashboard from './pages/Dashboard'
import Docs from './pages/Docs'
import Home from './pages/Home'
import Liquidate from './pages/Liquidate'
import Trade from './pages/Trade'
import Vault from './pages/Vault'

function AppLayout() {
  const location = useLocation()
  const isHome = location.pathname === '/'
  const isApp = ['/trade', '/dashboard', '/vault', '/liquidate', '/docs'].includes(location.pathname)

  return (
    <ReactLenis root>
      <main className="relative">
        {!isApp && <Navbar />}
        {isHome && <ScrollBar />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/trade" element={<Trade />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/liquidate" element={<Liquidate />} />
          <Route path="/docs" element={<Docs />} />
        </Routes>
      </main>
    </ReactLenis>
  )
}

function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </WalletProvider>
  )
}

export default App
