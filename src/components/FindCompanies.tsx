import { useState, useEffect, useRef } from 'react'
import './FindCompanies.css'
import './MainContent.css'
import './Companies.css'
import { Icons } from './Icons'
import EvaluateCompaniesPanel from './EvaluateCompaniesPanel'
import CompanyDrawer from './CompanyDrawer'
import trackedImg1 from '../assets/companies/tracked-img/14087.jpeg'
import trackedImg2 from '../assets/companies/tracked-img/17227.jpeg'
import trackedImg3 from '../assets/companies/tracked-img/18003901.jpeg'

type SearchTab = 'lookalike' | 'search' | 'criteria' | 'crm'

interface EvaluationConfig {
  icpFit: {
    enabled: boolean
    icpName: string
    icpTier: string
  }
  salesReadiness: {
    enabled: boolean
    signals: {
      companySize: boolean
      outboundMaturity: boolean
      hiringFunding: boolean
      websiteActivity: boolean
      linkedinActivity: boolean
      techStack: boolean
    }
  }
  customQuestions: {
    enabled: boolean
    questions: Array<{ id: string; text: string; saveAsReusable: boolean }>
  }
}

interface EvaluationResults {
  icpFit?: {
    resultLabel: 'Strong fit' | 'Partial fit' | 'Weak fit'
    confidence: 'High' | 'Medium' | 'Low'
    oneLineReason: string
    explanation: string
  }
  salesReadiness?: {
    score: number
    signals: string[]
  }
  customQuestions?: Array<{
    question: string
    answer: string
    confidence: 'High' | 'Medium' | 'Low'
  }>
  evaluatedAt: Date
}

interface SearchResultCompany {
  id: string
  name: string
  industry: string
  icon?: string
  iconColor?: string
  image?: string
  activity: string
  badge?: string
  badgeColor?: string
  hasCrm?: boolean
  contacts?: number
  salesPerf?: string[]
  size?: number
  hq?: string
  canGenerate?: boolean
  evaluation?: EvaluationResults
}

interface CompanySuggestion {
  id: string
  name: string
  domain: string
  iconColor: string
  iconText: string
  hasWifi?: boolean
}

const fakeCompanies: CompanySuggestion[] = [
  { id: '1', name: 'Fnac', domain: 'fnac.com', iconColor: '#fbbf24', iconText: 'fnac', hasWifi: true },
  { id: '2', name: 'Fnac Darty', domain: 'fnacdarty.com', iconColor: '#1a1a1a', iconText: 'Darty' },
  { id: '3', name: 'FNAC Portugal', domain: 'fnac.pt', iconColor: '#fbbf24', iconText: 'fnac' },
  { id: '4', name: 'Fnac Belgium', domain: 'fnac.be', iconColor: '#fbbf24', iconText: 'fnac' },
  { id: '5', name: 'Fnac Luxembourg', domain: 'fnac.lu', iconColor: '#fbbf24', iconText: 'fnac' },
  { id: '6', name: 'Fnac Vanden Borre', domain: '', iconColor: '#a16207', iconText: 'Vanden Borre' },
  { id: '7', name: 'Fnac Suisse SA', domain: 'fnac.ch', iconColor: '#fbbf24', iconText: 'fnac' },
  { id: '8', name: 'Fnac Brasil Ltda', domain: 'fnac.com.br', iconColor: '#fbbf24', iconText: 'fnac' },
  { id: '9', name: 'Adobe', domain: 'adobe.com', iconColor: '#ff4444', iconText: 'A', hasWifi: true },
  { id: '10', name: 'Atos', domain: 'atos.com', iconColor: '#3b82f6', iconText: 'A' },
  { id: '11', name: 'OVH', domain: 'ovhcloud.com', iconColor: '#764ba2', iconText: 'OVH' },
  { id: '12', name: 'Telefonica', domain: 'telefonica.com', iconColor: '#3b82f6', iconText: 'T' },
]

interface FindCompaniesProps {
  onNavigate: (page: 'leads' | 'companies' | 'find-companies' | 'company', generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void
}

const FindCompanies = ({ onNavigate }: FindCompaniesProps) => {
  const [activeTab, setActiveTab] = useState<SearchTab>('lookalike')
  const [searchQuery, setSearchQuery] = useState('')
  const [openFilter, setOpenFilter] = useState<string | null>(null)
  const [showAutocomplete, setShowAutocomplete] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isLoading, setIsLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<SearchResultCompany[]>([])
  const [selectedCompanies, setSelectedCompanies] = useState<Set<string>>(new Set())
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false)
  const [maxContactsPerCompany, setMaxContactsPerCompany] = useState(10)
  const [maxContactsPerPersona, setMaxContactsPerPersona] = useState(10)
  const [includePhoneNumbers, setIncludePhoneNumbers] = useState(true)
  const [isEvaluatePanelOpen, setIsEvaluatePanelOpen] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evaluationConfig, setEvaluationConfig] = useState<EvaluationConfig | null>(null)
  const [selectedEvaluationCompany, setSelectedEvaluationCompany] = useState<SearchResultCompany | null>(null)
  const [isEvaluationDrawerOpen, setIsEvaluationDrawerOpen] = useState(false)
  const [selectedCompany, setSelectedCompany] = useState<SearchResultCompany | null>(null)
  const [isCompanyDrawerOpen, setIsCompanyDrawerOpen] = useState(false)
  const [watchedCompanies, setWatchedCompanies] = useState<Set<string>>(new Set())
  const [isGeneratingLeads, setIsGeneratingLeads] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationIds, setGenerationIds] = useState<string[]>([])
  const autocompleteRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const generateButtonRef = useRef<HTMLDivElement>(null)
  const justSelectedRef = useRef(false)

  const quickStarts = [
    {
      id: 1,
      iconType: 'brand' as const,
      title: 'Find companies similar to Adobe',
      meta: '~1.2k results',
    },
    {
      id: 2,
      iconType: 'search' as const,
      title: 'Run ICP: France',
      meta: '',
    },
    {
      id: 3,
      iconType: 'clock' as const,
      title: 'All in France  ·  +200 employees',
      meta: '+ 3 filters',
    },
  ]

  // Filter companies based on search query
  const filteredCompanies = searchQuery.trim()
    ? fakeCompanies.filter(
        (company) =>
          company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          company.domain.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : []

  // Handle click outside to close autocomplete
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        autocompleteRef.current &&
        !autocompleteRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowAutocomplete(false)
      }
    }

    if (showAutocomplete) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showAutocomplete])

  // Show autocomplete when typing
  useEffect(() => {
    // Don't reopen if we just selected a company
    if (justSelectedRef.current) {
      justSelectedRef.current = false
      return
    }
    
    if (searchQuery.trim() && filteredCompanies.length > 0 && (activeTab === 'search' || activeTab === 'lookalike')) {
      setShowAutocomplete(true)
    } else {
      setShowAutocomplete(false)
    }
    setSelectedIndex(-1)
  }, [searchQuery, filteredCompanies.length, activeTab])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleInputFocus = () => {
    if (searchQuery.trim() && filteredCompanies.length > 0) {
      setShowAutocomplete(true)
    }
  }

  const handleCompanySelect = (company: CompanySuggestion) => {
    justSelectedRef.current = true
    setSearchQuery(company.name)
    setShowAutocomplete(false)
    setSelectedIndex(-1)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !showAutocomplete) {
      e.preventDefault()
      handleSearch()
      return
    }

    if (!showAutocomplete || filteredCompanies.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev < filteredCompanies.length - 1 ? prev + 1 : prev))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault()
      handleCompanySelect(filteredCompanies[selectedIndex])
    } else if (e.key === 'Escape') {
      setShowAutocomplete(false)
    }
  }

  // Generate fake search results
  const generateSearchResults = (): SearchResultCompany[] => {
    const companyNames = ['Capgemini', 'Dassault Systemes', 'Orange', 'SAP', 'Microsoft', 'Salesforce', 'Oracle', 'IBM', 'Accenture', 'Cisco', 'Dell', 'HP']
    const industries = ['Software', 'Telecom infrastructure', 'Digital transformation', 'Retail', 'E-commerce']
    const activities = ['New funding round', 'Product launch', 'Partnership announcement', 'Expansion news', 'Recent acquisition']
    const hqs = ['FR', 'US', 'UK', 'DE', 'ES']
    
    return Array.from({ length: 12 }, (_, i) => ({
      id: `result-${i + 1}`,
      name: searchQuery.trim() ? companyNames[i % companyNames.length] : companyNames[i % companyNames.length],
      industry: industries[i % industries.length],
      image: [trackedImg1, trackedImg2, trackedImg3][i % 3],
      activity: activities[i % activities.length],
      hasCrm: i % 3 !== 0,
      contacts: Math.floor(Math.random() * 50),
      size: Math.floor(Math.random() * 100000) + 1000,
      hq: hqs[i % hqs.length],
      canGenerate: i % 4 === 0,
      salesPerf: i % 2 === 0 ? [`FY 2024 revenue: €${Math.floor(Math.random() * 10)}B`] : undefined,
    }))
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setIsLoading(true)
    setShowAutocomplete(false)
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const results = generateSearchResults()
    setSearchResults(results)
    setIsLoading(false)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCompanies(new Set(searchResults.map(c => c.id)))
    } else {
      setSelectedCompanies(new Set())
    }
  }

  const handleSelectCompany = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedCompanies)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedCompanies(newSelected)
  }

  const handleBack = () => {
    setSearchResults([])
    setSearchQuery('')
    setSelectedCompanies(new Set())
  }

  const handleGenerateLeadsClick = () => {
    if (selectedCompanies.size > 0) {
      setIsGenerateModalOpen(true)
    }
  }

  const handleCloseModal = () => {
    setIsGenerateModalOpen(false)
  }

  const handleGenerateLeads = () => {
    // Get selected company ids and names
    const selected = searchResults.filter(company => selectedCompanies.has(company.id))
    const selectedCompanyNames = selected.map(company => company.name)
    const selectedIds = selected.map(company => company.id)

    // Close modal and start generation state in results table
    setIsGenerateModalOpen(false)
    if (selectedIds.length > 0) {
      setGenerationIds(selectedIds)
      setGenerationProgress(0)
      setIsGeneratingLeads(true)
    }

    // Also keep existing navigation to leads workspace with generating state
    if (selectedCompanyNames.length > 0) {
      onNavigate('leads', { companyNames: selectedCompanyNames })
    }
  }

  // Fake evaluation generator - generates deterministic results based on company id
  const generateEvaluationResults = (config: EvaluationConfig, companyId: string): EvaluationResults => {
    // Use company id to create deterministic results (no randomness)
    const idHash = companyId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    
    const results: EvaluationResults = {
      evaluatedAt: new Date()
    }

    if (config.icpFit.enabled) {
      const fitOptions: ('Strong fit' | 'Partial fit' | 'Weak fit')[] = ['Strong fit', 'Partial fit', 'Weak fit']
      const confidenceOptions: ('High' | 'Medium' | 'Low')[] = ['High', 'Medium', 'Low']
      const reasons = [
        'Matches revenue and team size criteria',
        'Industry fit but unclear outbound maturity',
        'Below target employee range',
        'Strong revenue signals but limited public data',
        'Meets ICP criteria across multiple dimensions',
        'Partial match on key indicators',
        'Limited fit based on available signals'
      ]
      const explanations = [
        'This company demonstrates strong alignment with your ICP criteria, showing consistent revenue growth and team expansion that matches your target profile.',
        'While the company shows promise in certain areas, there are gaps in outbound maturity indicators that suggest a partial fit.',
        'The available data suggests limited alignment with your target criteria, though some signals indicate potential for future fit.'
      ]

      results.icpFit = {
        resultLabel: fitOptions[idHash % fitOptions.length],
        confidence: confidenceOptions[idHash % confidenceOptions.length],
        oneLineReason: reasons[idHash % reasons.length],
        explanation: explanations[idHash % explanations.length]
      }
    }

    if (config.salesReadiness.enabled) {
      const enabledSignals = Object.entries(config.salesReadiness.signals)
        .filter(([_, enabled]) => enabled)
        .map(([key]) => key.split(/(?=[A-Z])/).join(' ').replace(/^\w/, c => c.toUpperCase()))
      
      // Deterministic score based on company id
      const score = 60 + (idHash % 40) // Score between 60-100
      
      results.salesReadiness = {
        score,
        signals: enabledSignals
      }
    }

    if (config.customQuestions.enabled && config.customQuestions.questions.length > 0) {
      const confidenceOptions: ('High' | 'Medium' | 'Low')[] = ['High', 'Medium', 'Low']
      const answers = [
        'Yes, based on available data',
        'Partially, with some limitations',
        'No, does not meet this criterion',
        'Insufficient data to determine'
      ]

      results.customQuestions = config.customQuestions.questions.map((q, idx) => ({
        question: q.text,
        answer: answers[(idHash + idx) % answers.length],
        confidence: confidenceOptions[(idHash + idx) % confidenceOptions.length]
      }))
    }

    return results
  }

  const handleRunEvaluation = (config: EvaluationConfig) => {
    setIsEvaluatePanelOpen(false)
    setIsEvaluating(true)
    setEvaluationConfig(config)

    // Simulate async evaluation with setTimeout (keep "Evaluating…" shimmering for ~6s)
    setTimeout(() => {
      const selectedIds = Array.from(selectedCompanies)
      setSearchResults(prev => prev.map(company => {
        if (selectedIds.includes(company.id)) {
          return {
            ...company,
            evaluation: generateEvaluationResults(config, company.id)
          }
        }
        return company
      }))
      setIsEvaluating(false)
    }, 6000) // 6 second delay
  }

  const handleEvaluationCellClick = (company: SearchResultCompany) => {
    if (company.evaluation) {
      setSelectedEvaluationCompany(company)
      setIsEvaluationDrawerOpen(true)
    }
  }

  const handleToggleWatch = (companyId: string) => {
    setWatchedCompanies(prev => {
      const next = new Set(prev)
      if (next.has(companyId)) {
        next.delete(companyId)
      } else {
        next.add(companyId)
      }
      return next
    })
  }

  // Simulate generation progress for selected companies
  useEffect(() => {
    if (!isGeneratingLeads || generationIds.length === 0) return

    setGenerationProgress(0)
    let step = 0

    const interval = setInterval(() => {
      step += 1
      setGenerationProgress(step)
      if (step >= generationIds.length) {
        clearInterval(interval)
        setIsGeneratingLeads(false)
      }
    }, 1200)

    return () => {
      clearInterval(interval)
    }
  }, [isGeneratingLeads, generationIds])

  const selectedCount = selectedCompanies.size
  const generateButtonText = selectedCount > 0 
    ? `Generate leads for ${selectedCount} ${selectedCount === 1 ? 'company' : 'companies'}`
    : 'Generate leads'

  return (
    <div className={`main-content find-search-page ${searchResults.length > 0 ? 'has-results' : ''}`}>
      {searchResults.length === 0 && (
        <div className={`search-page-wrapper ${searchResults.length > 0 ? 'has-results' : ''}`}>
          <div className="search-card">
          <div className="search-tabs-row">
            <button
              className={`search-tab ${activeTab === 'lookalike' ? 'active' : ''}`}
              onClick={() => setActiveTab('lookalike')}
            >
              <Icons.Grid size={14} />
              <span>Find lookalike</span>
            </button>
            <button
              className={`search-tab ${activeTab === 'search' ? 'active' : ''}`}
              onClick={() => setActiveTab('search')}
            >
              <Icons.Search size={14} />
              <span>Search</span>
            </button>
            <button
              className={`search-tab ${activeTab === 'criteria' ? 'active' : ''}`}
              onClick={() => setActiveTab('criteria')}
            >
              <Icons.Filter size={14} />
              <span>By criteria</span>
            </button>
            <button
              className={`search-tab ${activeTab === 'crm' ? 'active' : ''}`}
              onClick={() => setActiveTab('crm')}
            >
              <Icons.Upload size={14} />
              <span>From CRM/file</span>
            </button>
          </div>

          {activeTab === 'crm' ? (
            <div className="search-input-row">
              <div className="crm-upload-zone">
                <div className="crm-upload-icon">
                  <Icons.Upload size={20} />
                </div>
                <div className="crm-upload-text">
                  <div className="crm-upload-title">Drop a CSV or connect your CRM</div>
                  <div className="crm-upload-subtitle">We&apos;ll ingest the file and surface the right companies.</div>
                </div>
                <button className="search-main-button light">
                  <span>Upload file</span>
                </button>
              </div>
            </div>
          ) : activeTab === 'criteria' ? (
            <div className="search-input-row criteria-row">
              <div className="criteria-chips">
                <button
                  className={`criteria-chip ${openFilter === 'keywords' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'keywords' ? null : 'keywords')
                  }
                >
                  <Icons.Search size={16} />
                  <span className="criteria-main">Keywords:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'industry' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'industry' ? null : 'industry')
                  }
                >
                  <Icons.Building size={16} />
                  <span className="criteria-main">Industry:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'countries' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'countries' ? null : 'countries')
                  }
                >
                  <Icons.Globe size={16} />
                  <span className="criteria-main">Countries:</span>
                  <span className="criteria-value">
                    {openFilter === 'countries' ? '5 selected' : 'All'}
                  </span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'cities' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'cities' ? null : 'cities')
                  }
                >
                  <Icons.MapPin size={16} />
                  <span className="criteria-main">HQ Cities:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'states' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'states' ? null : 'states')
                  }
                >
                  <Icons.AccountTree size={16} />
                  <span className="criteria-main">HQ States:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'size' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'size' ? null : 'size')
                  }
                >
                  <Icons.Users size={16} />
                  <span className="criteria-main">Size:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'founded' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'founded' ? null : 'founded')
                  }
                >
                  <Icons.Calendar size={16} />
                  <span className="criteria-main">Founded Year:</span>
                  <span className="criteria-value">All</span>
                </button>
                <button
                  className={`criteria-chip ${openFilter === 'maxResults' ? 'active' : ''}`}
                  onClick={() =>
                    setOpenFilter(openFilter === 'maxResults' ? null : 'maxResults')
                  }
                >
                  <Icons.BarChart size={16} />
                  <span className="criteria-main">Max Results:</span>
                  <span className="criteria-value">100</span>
                </button>
              </div>
              {openFilter && (
                <div className={`criteria-dropdown dropdown-${openFilter}`}>
                  <div className="criteria-dropdown-header">
                    <span className="criteria-dropdown-title">
                      {openFilter === 'keywords' && 'Keywords'}
                      {openFilter === 'industry' && 'Industry'}
                      {openFilter === 'countries' && 'Countries'}
                      {openFilter === 'cities' && 'HQ Cities'}
                      {openFilter === 'states' && 'HQ States'}
                      {openFilter === 'size' && 'Size'}
                      {openFilter === 'founded' && 'Founded Year'}
                      {openFilter === 'maxResults' && 'Max Results'}
                    </span>
                  </div>
                  <div className="criteria-dropdown-body">
                    {openFilter === 'keywords' && (
                      <div className="criteria-field-row">
                        <input
                          type="text"
                          className="criteria-text-input"
                          placeholder="Add keywords…"
                        />
                      </div>
                    )}
                    {openFilter === 'industry' && (
                      <div className="criteria-field-row">
                        <select className="criteria-select">
                          <option>All industries</option>
                          <option>SaaS</option>
                          <option>Retail</option>
                          <option>Telecom</option>
                        </select>
                      </div>
                    )}
                    {openFilter === 'countries' && (
                      <div className="criteria-field-row">
                        <select className="criteria-select" multiple>
                          <option>France</option>
                          <option>Germany</option>
                          <option>United Kingdom</option>
                          <option>Spain</option>
                        </select>
                      </div>
                    )}
                    {openFilter === 'cities' && (
                      <div className="criteria-field-row">
                        <input
                          type="text"
                          className="criteria-text-input"
                          placeholder="Type a city…"
                        />
                      </div>
                    )}
                    {openFilter === 'states' && (
                      <div className="criteria-field-row">
                        <input
                          type="text"
                          className="criteria-text-input"
                          placeholder="Type a state or region…"
                        />
                      </div>
                    )}
                    {openFilter === 'size' && (
                      <div className="criteria-field-row range-row">
                        <input
                          type="number"
                          className="criteria-number-input"
                          placeholder="Min employees"
                        />
                        <span className="range-separator">–</span>
                        <input
                          type="number"
                          className="criteria-number-input"
                          placeholder="Max employees"
                        />
                      </div>
                    )}
                    {openFilter === 'founded' && (
                      <div className="criteria-field-row range-row">
                        <input
                          type="number"
                          className="criteria-number-input"
                          placeholder="From year"
                        />
                        <span className="range-separator">–</span>
                        <input
                          type="number"
                          className="criteria-number-input"
                          placeholder="To year"
                        />
                      </div>
                    )}
                    {openFilter === 'maxResults' && (
                      <div className="criteria-field-row">
                        <input
                          type="number"
                          className="criteria-number-input"
                          defaultValue={100}
                          min={1}
                          max={10000}
                        />
                      </div>
                    )}
                    <div className="criteria-actions">
                      <button
                        className="criteria-action-button secondary"
                        onClick={() => setOpenFilter(null)}
                        type="button"
                      >
                        Cancel
                      </button>
                      <button
                        className="criteria-action-button primary"
                        onClick={() => setOpenFilter(null)}
                        type="button"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="search-input-row">
              <div className="search-input-wrapper">
                <span className="search-input-icon">
                  <Icons.Search size={16} />
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  className="search-main-input"
                  placeholder={
                    activeTab === 'lookalike'
                      ? 'Search for a company to find lookalikes...'
                      : 'Search companies by name, industry, size...'
                  }
                  value={searchQuery}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  onKeyDown={handleKeyDown}
                  autoFocus={activeTab === 'search' || activeTab === 'lookalike'}
                />
                {showAutocomplete && filteredCompanies.length > 0 && (
                  <div className="autocomplete-dropdown" ref={autocompleteRef}>
                    {filteredCompanies.map((company, index) => (
                      <div
                        key={company.id}
                        className={`autocomplete-item ${selectedIndex === index ? 'selected' : ''}`}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleCompanySelect(company)
                        }}
                        onMouseEnter={() => setSelectedIndex(index)}
                      >
                        <div className="autocomplete-company-icon" style={{ backgroundColor: company.iconColor }}>
                          {company.iconText}
                        </div>
                        <div className="autocomplete-company-info">
                          <div className="autocomplete-company-name">{company.name}</div>
                          {company.domain && (
                            <div className="autocomplete-company-domain">{company.domain}</div>
                          )}
                        </div>
                        {company.hasWifi && (
                          <Icons.Wifi size={16} className="autocomplete-wifi-icon" />
                        )}
                      </div>
                    ))}
                    <div className="autocomplete-footer">
                      <button className="autocomplete-footer-link">
                        <Icons.Plus size={14} />
                        <span>Can&apos;t find your company?</span>
                      </button>
                      <button className="autocomplete-footer-link secondary">
                        <span>Small company?</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button className="search-main-button" onClick={handleSearch} disabled={isLoading || !searchQuery.trim()}>
                {isLoading ? (
                  <>
                    <span>Searching...</span>
                    <div className="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </>
                ) : (
                  <>
                    <span>Search</span>
                    <Icons.Search size={14} />
                  </>
                )}
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="search-loading-container">
              <div className="ai-loading-animation">
                <div className="ai-loading-icon">
                  <Icons.Sparkles size={32} />
                </div>
                <div className="ai-loading-text">
                  <div className="ai-loading-title">Analyzing companies...</div>
                  <div className="ai-loading-subtitle">Finding the best matches for your search</div>
                </div>
                <div className="ai-loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          ) : (
            <div className="search-quickstarts">
              <div className="search-quickstarts-title">Quick starts</div>

              <div className="search-quickstart-list">
                {quickStarts.map((item) => (
                  <button key={item.id} className="quickstart-row">
                    <div className="quickstart-left">
                      <div
                        className={`quickstart-icon quickstart-icon-${item.iconType}`}
                      >
                        {item.iconType === 'brand' && <span>A</span>}
                        {item.iconType === 'search' && <Icons.Search size={14} />}
                        {item.iconType === 'clock' && <Icons.Calendar size={14} />}
                      </div>
                      <div className="quickstart-text">
                        <span className="quickstart-title">{item.title}</span>
                        {item.meta && (
                          <span className="quickstart-meta">{item.meta}</span>
                        )}
                      </div>
                    </div>
                    <Icons.ChevronDown size={14} className="quickstart-chevron" />
                  </button>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>
      )}
      {searchResults.length > 0 && (
        <div className="search-results-container">
          <div className="search-results-toolbar">
            <div className="search-results-toolbar-left">
              <button className="search-back-button" onClick={handleBack}>
                <Icons.ArrowLeft size={16} />
              </button>
              <div className="search-input-wrapper search-input-compact">
                <span className="search-input-icon">
                  <Icons.Search size={16} />
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  className="search-main-input search-input-compact-input"
                  placeholder="Search companies..."
                  value={searchQuery}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  onKeyDown={handleKeyDown}
                />
              </div>
              <button className="search-filter-button">
                <Icons.Globe size={16} />
                <span>Countries</span>
              </button>
              <button className="search-filter-button">
                <Icons.Users size={16} />
                <span>Size</span>
              </button>
            </div>
            <div className="search-results-toolbar-right">
              <div className="evaluate-tooltip-wrapper">
                <button
                  className={`toolbar-action-button ${selectedCompanies.size === 0 ? 'disabled' : ''}`}
                  onClick={() => setIsEvaluatePanelOpen(true)}
                  disabled={selectedCompanies.size === 0}
                >
                  <Icons.BarChart size={16} />
                  <span>Evaluate companies</span>
                </button>
                <div className="evaluate-tooltip">
                  {selectedCompanies.size === 0
                    ? 'Select at least one company in the table to run an evaluation.'
                    : 'Evaluate selected companies on ICP fit, sales readiness, and your custom questions.'}
                </div>
              </div>
              <div className="generate-button-wrapper" ref={generateButtonRef}>
                <button 
                  className={`toolbar-action-button primary ${selectedCount === 0 ? 'disabled' : ''}`}
                  onClick={handleGenerateLeadsClick}
                  disabled={selectedCount === 0}
                >
                  <Icons.Sparkles size={16} />
                  <span>{generateButtonText}</span>
                </button>
              </div>
            </div>
          </div>
          <SearchResultsTable
            companies={searchResults}
            selectedCompanies={selectedCompanies}
            onSelectAll={handleSelectAll}
            onSelectCompany={handleSelectCompany}
            isGeneratingLeads={isGeneratingLeads}
            generationIds={generationIds}
            generationProgress={generationProgress}
            watchedCompanies={watchedCompanies}
            onToggleWatch={handleToggleWatch}
            evaluationConfig={evaluationConfig}
            isEvaluating={isEvaluating}
            onEvaluationCellClick={handleEvaluationCellClick}
            onCompanyClick={(company) => {
              setSelectedCompany(company)
              setIsCompanyDrawerOpen(true)
            }}
          />
        </div>
      )}
      <EvaluateCompaniesPanel
        isOpen={isEvaluatePanelOpen}
        onClose={() => setIsEvaluatePanelOpen(false)}
        selectedCount={selectedCompanies.size}
        onRunEvaluation={handleRunEvaluation}
      />
      {selectedCompany && (
        <CompanyDrawer
          company={{
            id: selectedCompany.id,
            name: selectedCompany.name,
            industry: selectedCompany.industry,
            image: selectedCompany.image,
            icon: selectedCompany.icon,
            iconColor: selectedCompany.iconColor,
            description: `A leading company in ${selectedCompany.industry}`,
            website: selectedCompany.name.toLowerCase().replace(/\s+/g, '') + '.com',
            revenue: selectedCompany.size ? `$${(selectedCompany.size * 1000).toLocaleString()}` : undefined,
            employees: selectedCompany.size ? `${selectedCompany.size.toLocaleString()}+` : undefined,
            location: selectedCompany.hq ? `Headquarters: ${selectedCompany.hq}` : undefined,
            contacts: selectedCompany.contacts,
            icpFit: selectedCompany.evaluation?.icpFit?.resultLabel === 'Strong fit' ? 'Strong' : 
                    selectedCompany.evaluation?.icpFit?.resultLabel === 'Partial fit' ? 'Medium' : 'Low'
          }}
          isOpen={isCompanyDrawerOpen}
          onClose={() => setIsCompanyDrawerOpen(false)}
          onTrackCompany={() => {
            // TODO: wire into tracked companies state
          }}
          onAddToKeyAccounts={() => {
            // TODO: wire into key accounts state
          }}
          onOpenCompanyPage={() => {
            setIsCompanyDrawerOpen(false)
            onNavigate('company', undefined, selectedCompany.id)
          }}
        />
      )}
      <GenerateLeadsModal
        isOpen={isGenerateModalOpen}
        onClose={handleCloseModal}
        onGenerate={handleGenerateLeads}
        selectedCount={selectedCount}
        maxContactsPerCompany={maxContactsPerCompany}
        maxContactsPerPersona={maxContactsPerPersona}
        includePhoneNumbers={includePhoneNumbers}
        onMaxContactsPerCompanyChange={setMaxContactsPerCompany}
        onMaxContactsPerPersonaChange={setMaxContactsPerPersona}
        onIncludePhoneNumbersChange={setIncludePhoneNumbers}
        buttonRef={generateButtonRef}
      />
      {selectedEvaluationCompany && selectedEvaluationCompany.evaluation && (
        <EvaluationDetailsDrawer
          company={selectedEvaluationCompany}
          isOpen={isEvaluationDrawerOpen}
          onClose={() => {
            setIsEvaluationDrawerOpen(false)
            setSelectedEvaluationCompany(null)
          }}
        />
      )}
    </div>
  )
}

const SearchResultsTable = ({
  companies,
  selectedCompanies,
  onSelectAll,
  onSelectCompany,
  isGeneratingLeads,
  generationIds,
  generationProgress,
  watchedCompanies,
  onToggleWatch,
  evaluationConfig,
  isEvaluating,
  onEvaluationCellClick,
  onCompanyClick
}: {
  companies: SearchResultCompany[]
  selectedCompanies: Set<string>
  onSelectAll: (checked: boolean) => void
  onSelectCompany: (id: string, checked: boolean) => void
  isGeneratingLeads: boolean
  generationIds: string[]
  generationProgress: number
  watchedCompanies: Set<string>
  onToggleWatch: (id: string) => void
  evaluationConfig: EvaluationConfig | null
  isEvaluating: boolean
  onEvaluationCellClick: (company: SearchResultCompany) => void
  onCompanyClick: (company: SearchResultCompany) => void
}) => {
  const hasEvaluations = companies.some(c => c.evaluation)
  const showEvaluationColumn = evaluationConfig !== null || hasEvaluations || isEvaluating
  const allSelected = companies.length > 0 && companies.every(c => selectedCompanies.has(c.id))
  const someSelected = companies.some(c => selectedCompanies.has(c.id))

  return (
    <div className="table-container">
      <table className="companies-table">
        <thead>
          <tr>
            <th className="checkbox-col">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                ref={(input) => {
                  if (input) {
                    input.indeterminate = someSelected && !allSelected
                  }
                }}
              />
            </th>
            <th>Name</th>
            <th>Industry</th>
            <th>Activity</th>
            {showEvaluationColumn && (
              <>
                {evaluationConfig?.icpFit.enabled && (
                  <th className="evaluation-col">ICP fit</th>
                )}
                {evaluationConfig?.salesReadiness.enabled && (
                  <th className="evaluation-col">Sales readiness</th>
                )}
                {evaluationConfig?.customQuestions.enabled && evaluationConfig.customQuestions.questions.length > 0 && (
                  <th className="evaluation-col">Custom</th>
                )}
                {isEvaluating && !hasEvaluations && (
                  <th className="evaluation-col">
                    <span className="evaluating-header">Evaluating…</span>
                  </th>
                )}
              </>
            )}
            <th className="generation-status-col">
              Lead gen
              {isGeneratingLeads && generationIds.length > 0 && (
                <span className="generation-progress-label">
                  {generationProgress}/{generationIds.length}
                </span>
              )}
            </th>
            <th>CRM</th>
            <th>Contacts</th>
            <th><Icons.Star size={14} /> Sales perf (FR)</th>
            <th><Icons.Star size={14} /> Generate</th>
            <th>Size</th>
            <th>HQ</th>
            <th>+</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr 
              key={company.id}
              onClick={(e) => {
                const target = e.target as HTMLElement
                if (!target.closest('input') && !target.closest('button') && !target.closest('.evaluation-result-cell')) {
                  onCompanyClick(company)
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <td className="checkbox-col">
                <input
                  type="checkbox"
                  checked={selectedCompanies.has(company.id)}
                  onChange={(e) => {
                    e.stopPropagation()
                    onSelectCompany(company.id, e.target.checked)
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
              </td>
              <td className="name-col">
                <div className="table-company-name">
                  <div className="table-company-icon">
                    {company.image ? (
                      <img src={company.image} alt={company.name} className="table-company-icon-image" />
                    ) : (
                      <span style={{ backgroundColor: company.iconColor || '#3b82f6' }}>
                        {company.icon || company.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <span className="table-company-name-text">{company.name}</span>
                  {company.badge && (
                    <span className="table-company-badge" style={{ backgroundColor: company.badgeColor }}>
                      {company.badge}
                    </span>
                  )}
                </div>
                <button
                  className={`watch-button ${watchedCompanies.has(company.id) ? 'watched' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleWatch(company.id)
                  }}
                >
                  <Icons.Eye size={14} />
                  <span>{watchedCompanies.has(company.id) ? 'Watched' : 'Watch'}</span>
                </button>
              </td>
              <td className="industry-col">{company.industry}</td>
              <td className="activity-col">
                <div className="table-activity-content">
                  <Icons.BarChart className="activity-chart-icon" size={14} style={{ color: company.badgeColor || '#666' }} />
                  <span className="table-activity-text">{company.activity}</span>
                </div>
              </td>
              {showEvaluationColumn && (
                <>
                  {evaluationConfig?.icpFit.enabled && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">
                          Evaluating…
                        </span>
                      ) : company.evaluation?.icpFit ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <span className={`evaluation-confidence-badge ${company.evaluation.icpFit.confidence.toLowerCase()}`}>
                            {company.evaluation.icpFit.confidence}
                          </span>
                          <div className="evaluation-result-reason">{company.evaluation.icpFit.oneLineReason}</div>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                  {evaluationConfig?.salesReadiness.enabled && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">
                          Evaluating…
                        </span>
                      ) : company.evaluation?.salesReadiness ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <div
                            className={`evaluation-result-label ${
                              isGeneratingLeads && generationIds.includes(company.id) ? 'generating' : ''
                            }`}
                          >
                            {company.evaluation.salesReadiness.score}/100
                          </div>
                          <div className="evaluation-result-reason">
                            {company.evaluation.salesReadiness.signals.length} signals
                          </div>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                  {evaluationConfig?.customQuestions.enabled && evaluationConfig.customQuestions.questions.length > 0 && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">
                          Evaluating…
                        </span>
                      ) : company.evaluation?.customQuestions && company.evaluation.customQuestions.length > 0 ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <div className="evaluation-result-label">{company.evaluation.customQuestions.length} answered</div>
                          <div className="evaluation-result-reason">Custom questions</div>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                </>
              )}
              <td className="generation-status-col">
                {isGeneratingLeads && generationIds.includes(company.id) ? (
                  <span className="generation-status-text generating">Generating</span>
                ) : (
                  <span className="generation-status-text idle">—</span>
                )}
              </td>
              <td className="crm-col">
                {company.hasCrm ? (
                  <Icons.Check className="check-icon" size={16} />
                ) : (
                  <Icons.X className="error-icon" size={16} />
                )}
              </td>
              <td className="contacts-col">
                <Icons.UserPlus className="contacts-icon" size={14} />
                <span>{company.contacts || 0}</span>
              </td>
              <td className="sales-perf-col">
                {company.salesPerf && company.salesPerf.length > 0 ? (
                  <div className="sales-perf-content">
                    {company.salesPerf.map((perf, idx) => (
                      <div key={idx} className="sales-perf-item">• {perf}</div>
                    ))}
                  </div>
                ) : (
                  <span className="sales-perf-empty">-</span>
                )}
              </td>
              <td className="generate-col">
                {company.canGenerate && (
                  <button className="generate-button" onClick={(e) => e.stopPropagation()}>
                    <Icons.Star size={14} />
                    <span>Generate</span>
                  </button>
                )}
              </td>
              <td className="size-col">{company.size ? company.size.toLocaleString() : '-'}</td>
              <td className="hq-col">
                {company.hq && <span className="flag-icon">{company.hq}</span>}
              </td>
              <td className="add-col"></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Evaluation Details Drawer Component
const EvaluationDetailsDrawer = ({
  company,
  isOpen,
  onClose
}: {
  company: SearchResultCompany
  isOpen: boolean
  onClose: () => void
}) => {
  if (!isOpen || !company.evaluation) return null

  const evaluation = company.evaluation

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer evaluation-drawer">
        <button className="drawer-close" onClick={onClose}>
          <Icons.X size={24} />
        </button>

        <div className="drawer-header">
          <div className="drawer-avatar-container">
            <div className="drawer-avatar">
              {company.image ? (
                <img src={company.image} alt={company.name} className="drawer-avatar-image" />
              ) : (
                <span style={{ backgroundColor: company.iconColor || '#3b82f6' }}>
                  {company.icon || company.name.charAt(0)}
                </span>
              )}
            </div>
          </div>
          <h2 className="drawer-name">{company.name}</h2>
          <p className="drawer-role">Evaluation Results</p>
        </div>

        {evaluation.icpFit && (
          <div className="drawer-section">
            <h3 className="drawer-section-title">ICP Fit</h3>
            <div className="evaluation-result-header">
              <div className="evaluation-result-main">
                <span className="evaluation-result-label-large">{evaluation.icpFit.resultLabel}</span>
                <span className={`evaluation-confidence-badge-large ${evaluation.icpFit.confidence.toLowerCase()}`}>
                  {evaluation.icpFit.confidence} confidence
                </span>
              </div>
            </div>
            <p className="evaluation-explanation">{evaluation.icpFit.explanation}</p>
            <p className="evaluation-explanation" style={{ fontSize: '13px', color: '#666', marginTop: '8px' }}>
              {evaluation.icpFit.oneLineReason}
            </p>
          </div>
        )}

        {evaluation.salesReadiness && (
          <div className="drawer-section">
            <h3 className="drawer-section-title">Sales Readiness</h3>
            <div className="evaluation-result-header">
              <div className="evaluation-result-main">
                <span className="evaluation-result-label-large">{evaluation.salesReadiness.score}/100</span>
                <span className="evaluation-option-meta">{evaluation.salesReadiness.signals.length} signals evaluated</span>
              </div>
            </div>
            <div style={{ marginTop: '12px' }}>
              <strong style={{ fontSize: '13px', color: '#666' }}>Signals:</strong>
              <ul className="evaluation-sources-list" style={{ marginTop: '8px' }}>
                {evaluation.salesReadiness.signals.map((signal, index) => (
                  <li key={index}>{signal}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {evaluation.customQuestions && evaluation.customQuestions.length > 0 && (
          <div className="drawer-section">
            <h3 className="drawer-section-title">Custom Questions</h3>
            {evaluation.customQuestions.map((q, index) => (
              <div key={index} style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: index < evaluation.customQuestions!.length - 1 ? '1px solid #e5e5e5' : 'none' }}>
                <div style={{ fontWeight: 500, marginBottom: '8px', color: '#1a1a1a' }}>Q{index + 1}: {q.question}</div>
                <div style={{ color: '#666', marginBottom: '4px' }}>{q.answer}</div>
                <span className={`evaluation-confidence-badge ${q.confidence.toLowerCase()}`} style={{ fontSize: '11px' }}>
                  {q.confidence} confidence
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="drawer-section">
          <p className="evaluation-footer-text">Evaluated just now</p>
        </div>
      </div>
    </>
  )
}

interface GenerateLeadsModalProps {
  isOpen: boolean
  onClose: () => void
  onGenerate: () => void
  selectedCount: number
  maxContactsPerCompany: number
  maxContactsPerPersona: number
  includePhoneNumbers: boolean
  onMaxContactsPerCompanyChange: (value: number) => void
  onMaxContactsPerPersonaChange: (value: number) => void
  onIncludePhoneNumbersChange: (value: boolean) => void
  buttonRef: React.RefObject<HTMLDivElement>
}

const GenerateLeadsModal = ({
  isOpen,
  onClose,
  onGenerate,
  selectedCount,
  maxContactsPerCompany,
  maxContactsPerPersona,
  includePhoneNumbers,
  onMaxContactsPerCompanyChange,
  onMaxContactsPerPersonaChange,
  onIncludePhoneNumbersChange,
  buttonRef
}: GenerateLeadsModalProps) => {
  const modalRef = useRef<HTMLDivElement>(null)
  const [modalPosition, setModalPosition] = useState({ top: 0, right: 0 })
  const [selectedPersona, setSelectedPersona] = useState<'sales-t1' | 'sales-t2' | 'revops-t1'>('sales-t1')

  const personaOptions: { id: 'sales-t1' | 'sales-t2' | 'revops-t1'; label: string }[] = [
    { id: 'sales-t1', label: 'Sales Leader (Tier 1)' },
    { id: 'sales-t2', label: 'Sales Leader (Tier 2)' },
    { id: 'revops-t1', label: 'RevOps (Tier 1)' },
  ]

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const updatePosition = () => {
        if (buttonRef.current) {
          const buttonRect = buttonRef.current.getBoundingClientRect()
          setModalPosition({
            top: buttonRect.bottom + 8,
            right: window.innerWidth - buttonRect.right
          })
        }
      }
      updatePosition()
      window.addEventListener('scroll', updatePosition, true)
      window.addEventListener('resize', updatePosition)
      return () => {
        window.removeEventListener('scroll', updatePosition, true)
        window.removeEventListener('resize', updatePosition)
      }
    }
  }, [isOpen, buttonRef])

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose, buttonRef])

  if (!isOpen) return null

  const estimatedCost = selectedCount * 5 // Example calculation

  return (
    <div 
      ref={modalRef}
      className="generate-leads-modal"
      style={{
        top: `${modalPosition.top}px`,
        right: `${modalPosition.right}px`
      }}
    >
        <button className="modal-close" onClick={onClose}>
          <Icons.X size={20} />
        </button>
        
        <div className="modal-header">
          <div className="modal-title-with-icon">
            <Icons.Sparkles size={20} />
            <h2 className="modal-title">Generate contacts</h2>
          </div>
        </div>

        <div className="modal-content">
          <div className="modal-section">
            <div className="modal-section-title">We will:</div>
            <ul className="modal-bullet-list">
              <li>Find contacts matching your personas</li>
              <li>Enrich them with emails and phone numbers</li>
              <li>Add them to the Prospect tab</li>
            </ul>
          </div>

          <div className="modal-section">
            <div className="modal-persona-header">
              <span className="modal-persona-label">Persona</span>
              <span className="modal-persona-help">
                Choose who you want these contacts to represent.
              </span>
            </div>
            <div className="modal-persona-chips">
              {personaOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`modal-persona-chip ${selectedPersona === option.id ? 'active' : ''}`}
                  onClick={() => setSelectedPersona(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-inputs-row">
            <div className="modal-input-group">
              <label className="modal-input-label">Max contacts per company</label>
              <input
                type="number"
                className="modal-input"
                value={maxContactsPerCompany}
                onChange={(e) => onMaxContactsPerCompanyChange(parseInt(e.target.value) || 0)}
                min="1"
                max="100"
              />
            </div>
            <div className="modal-input-group">
              <label className="modal-input-label">Max contacts per persona</label>
              <input
                type="number"
                className="modal-input"
                value={maxContactsPerPersona}
                onChange={(e) => onMaxContactsPerPersonaChange(parseInt(e.target.value) || 0)}
                min="1"
                max="100"
              />
            </div>
          </div>

          <div className="modal-toggle-group">
            <label className="modal-toggle-label">
              <input
                type="checkbox"
                className="modal-toggle-input"
                checked={includePhoneNumbers}
                onChange={(e) => onIncludePhoneNumbersChange(e.target.checked)}
              />
              <span className="modal-toggle-switch"></span>
              <span className="modal-toggle-text">Include phone numbers</span>
            </label>
          </div>
        </div>

        <div className="modal-footer">
          <div className="modal-cost">Estimated costs: {estimatedCost} tokens</div>
          <button className="modal-generate-button" onClick={onGenerate}>
            <Icons.Sparkles size={16} />
            <span>Generate leads</span>
          </button>
        </div>
      </div>
  )
}

export default FindCompanies
