import { useState } from 'react'
import Sidebar from './components/Sidebar'
import MainContent from './components/MainContent'
import Companies from './components/Companies'
import FindCompanies from './components/FindCompanies'
import Settings from './components/Settings'
import CompanyPage from './components/CompanyPage'
import './App.css'

type Page = 'leads' | 'companies' | 'find-companies' | 'settings' | 'company'

interface GeneratingLeadsState {
  companyNames: string[]
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('leads')
  const [generatingLeads, setGeneratingLeads] = useState<GeneratingLeadsState | null>(null)
  const [companyId, setCompanyId] = useState<string>('')

  const handleNavigate = (page: Page, generatingLeadsState?: GeneratingLeadsState, companyIdParam?: string) => {
    setCurrentPage(page)
    if (generatingLeadsState) {
      setGeneratingLeads(generatingLeadsState)
    }
    // Don't clear generatingLeads when navigating - only clear when user dismisses
    if (companyIdParam) {
      setCompanyId(companyIdParam)
    }
  }

  return (
    <div className="app">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      {currentPage === 'leads' ? (
        <MainContent generatingLeads={generatingLeads} onClearGeneratingLeads={() => setGeneratingLeads(null)} onNavigate={handleNavigate} />
      ) : currentPage === 'companies' ? (
        <Companies onNavigate={handleNavigate} />
      ) : currentPage === 'find-companies' ? (
        <FindCompanies onNavigate={handleNavigate} />
      ) : currentPage === 'company' ? (
        <CompanyPage companyId={companyId} onNavigate={handleNavigate} />
      ) : (
        <Settings />
      )}
    </div>
  )
}

export default App
