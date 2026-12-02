import { HashRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.tsx'
import { NotebookProvider } from './hooks/NotebookProvider.tsx'
import { CoverPage } from './pages/CoverPage.tsx'
import { DeliveryPage } from './pages/DeliveryPage.tsx'
import { HelpPage } from './pages/HelpPage.tsx'
import { IndexPage } from './pages/IndexPage.tsx'
import { ModulePage } from './pages/ModulePage.tsx'

export default function App() {
  return (
    <NotebookProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<CoverPage />} />
            <Route path="itinerario" element={<IndexPage />} />
            <Route path="encuentro/:number" element={<ModulePage />} />
            <Route path="entrega" element={<DeliveryPage />} />
            <Route path="ayuda" element={<HelpPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </NotebookProvider>
  )
}
