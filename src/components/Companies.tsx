import { useState, useEffect, useRef } from 'react'
import './Companies.css'
import './MainContent.css'
import CompanyDrawer from './CompanyDrawer'
import EvaluateCompaniesPanel from './EvaluateCompaniesPanel'
import { Icons } from './Icons'
import trackedImg1 from '../assets/companies/tracked-img/14087.jpeg'
import trackedImg2 from '../assets/companies/tracked-img/17227.jpeg'
import trackedImg3 from '../assets/companies/tracked-img/18003901.jpeg'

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

interface Company {
  id: string
  name: string
  industry: string
  icon?: string
  iconColor?: string
  image?: string
  activity: string
  activityTime?: string
  badge?: string
  badgeColor?: string
  // Table view fields
  hasCrm?: boolean
  contacts?: number
  icpFit?: 'Strong' | 'Low' | 'Medium'
  salesPerf?: string[]
  size?: number
  hq?: string
  hasWarning?: boolean
  hasError?: boolean
  canGenerate?: boolean
  evaluation?: EvaluationResults
  // Drawer fields
  description?: string
  website?: string
  revenue?: string
  employees?: string
  location?: string
}

const recentlyTracked: Company[] = [
  {
    id: '1',
    name: 'Telefonica',
    industry: 'Telecom infrastructure',
    image: trackedImg1,
    activity: 'Lookalike of Fnac',
    badgeColor: '#22c55e'
  },
  {
    id: '2',
    name: 'OVH',
    industry: 'Telecom infrastructure',
    image: trackedImg2,
    activity: 'No recent activity',
    badgeColor: '#22c55e'
  },
  {
    id: '3',
    name: 'Adobe',
    industry: 'Software',
    image: trackedImg3,
    activity: 'Matches your territory + 2 more',
    badge: '42',
    badgeColor: '#22c55e'
  },
]

const allTracked: Company[] = [
  {
    id: '1',
    name: 'Telefonica',
    industry: 'Telecom infrastructure',
    image: trackedImg1,
    activity: 'Lookalike of Fnac',
    badgeColor: '#22c55e',
    hasCrm: true,
    contacts: 12,
    icpFit: 'Strong',
    size: 128338,
    hq: 'FR',
    description: 'A leading telecommunications company providing infrastructure and connectivity solutions.',
    website: 'telefonica.com',
    revenue: '€40.8B',
    employees: '100,000+',
    location: 'Madrid, Spain'
  },
  {
    id: '2',
    name: 'OVH',
    industry: 'Telecom infrastructure',
    image: trackedImg2,
    activity: 'Promoted to CRO · 3 days ago',
    badgeColor: '#22c55e',
    hasCrm: true,
    contacts: 8,
    icpFit: 'Strong',
    size: 2866,
    hq: 'FR',
    description: 'European cloud provider offering hosting, dedicated servers, and cloud infrastructure.',
    website: 'ovhcloud.com',
    revenue: '€1B',
    employees: '2,500+',
    location: 'Roubaix, France'
  },
  {
    id: '3',
    name: 'Adobe',
    industry: 'Software',
    image: trackedImg3,
    activity: 'Promoted to CRO · 3 days ago',
    badge: '42',
    badgeColor: '#22c55e',
    hasCrm: true,
    contacts: 42,
    icpFit: 'Strong',
    size: 28000,
    hq: 'US',
    description: 'Creative software company known for Photoshop, Illustrator, and digital marketing solutions.',
    website: 'adobe.com',
    revenue: '$17.6B',
    employees: '28,000+',
    location: 'San Jose, California'
  },
]

interface CompaniesProps {
  onNavigate: (page: 'leads' | 'companies' | 'find-companies' | 'company', generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void
}

const Companies = ({ onNavigate }: CompaniesProps) => {
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')
  const [selectedCompanies, setSelectedCompanies] = useState<Set<string>>(new Set())
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isEvaluatePanelOpen, setIsEvaluatePanelOpen] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [evaluationConfig, setEvaluationConfig] = useState<EvaluationConfig | null>(null)
  const [selectedEvaluationCompany, setSelectedEvaluationCompany] = useState<Company | null>(null)
  const [isEvaluationDrawerOpen, setIsEvaluationDrawerOpen] = useState(false)
  const [allCompanies, setAllCompanies] = useState<Company[]>([...recentlyTracked, ...allTracked])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCompanies(new Set(allTracked.map(c => c.id)))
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

  const handleViewToggle = (newMode: 'card' | 'table') => {
    setIsTransitioning(true)
    setTimeout(() => {
      setViewMode(newMode)
      setTimeout(() => setIsTransitioning(false), 50)
    }, 150)
  }

  const handleCompanyClick = (company: Company) => {
    setSelectedCompany(company)
    setIsDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedCompany(null)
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
      setAllCompanies(prev => prev.map(company => {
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

  const handleEvaluationCellClick = (company: Company) => {
    if (company.evaluation) {
      setSelectedEvaluationCompany(company)
      setIsEvaluationDrawerOpen(true)
    }
  }

  return (
    <div className={`main-content companies-page ${viewMode === 'table' ? 'table-view-active' : ''}`}>
      <div className={`content-wrapper ${viewMode === 'table' ? 'table-view-mode' : ''}`}>
        {viewMode === 'card' && (
          <div className="content-header">
            <div className="header-left">
              <h1 className="page-title">Tracked companies</h1>
            </div>
            <div className="header-actions">
              <button className="action-button">
                <Icons.Plus size={16} />
                <span>Find more companies</span>
              </button>
              <button className="action-button" onClick={() => handleViewToggle('table')}>
                <Icons.Grid size={16} />
                <span>All companies</span>
              </button>
            </div>
          </div>
        )}

        <div className={`view-transition-container ${isTransitioning ? 'transitioning' : ''}`}>
          {viewMode === 'table' ? (
            <div className={`table-view-container ${isTransitioning ? 'entering' : 'entered'}`}>
              <div className="table-header-compact">
                <h2 className="table-title-compact">Tracked companies</h2>
                <button className="action-button" onClick={() => handleViewToggle('card')}>
                  <Icons.Grid size={16} />
                  <span>Back to focus</span>
                </button>
              </div>
              <TableToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                isFiltersOpen={isFiltersOpen}
                onFiltersToggle={() => setIsFiltersOpen(!isFiltersOpen)}
                selectedCount={selectedCompanies.size}
                onEvaluateClick={() => selectedCompanies.size > 0 && setIsEvaluatePanelOpen(true)}
              />
              <CompanyTable 
                companies={allCompanies}
                selectedCompanies={selectedCompanies}
                onSelectAll={handleSelectAll}
                onSelectCompany={handleSelectCompany}
                evaluationConfig={evaluationConfig}
                isEvaluating={isEvaluating}
                onEvaluationCellClick={handleEvaluationCellClick}
                onCompanyClick={handleCompanyClick}
              />
            </div>
          ) : (
            <div className={`card-view ${isTransitioning ? 'leaving' : 'entered'}`}>
              <div className="companies-section">
                <div className="section-header">
                  <div className="section-title-row">
                    <h2 className="section-title">Recently tracked</h2>
                    <span className="section-badge">{recentlyTracked.length}</span>
                  </div>
                </div>
                <CompanyList companies={recentlyTracked} showAddButton={true} onCompanyClick={handleCompanyClick} />
              </div>

              <div className="companies-section">
                <div className="section-header">
                  <div className="section-header-left">
                    <div className="section-title-row">
                      <h2 className="section-title">All tracked</h2>
                      <span className="section-badge">{allTracked.length}</span>
                    </div>
                    <p className="section-subtitle">Every company you're tracking</p>
                  </div>
                  <button className="filter-button">
                    <Icons.Filter size={16} />
                    <span>Filter</span>
                  </button>
                </div>
                <CompanyList companies={allTracked} showAddButton={false} onCompanyClick={handleCompanyClick} />
                <div className="section-footer">
                  <button className="display-all-button">
                    <span>Display all</span>
                    <Icons.ChevronDown size={14} />
                  </button>
                  <p className="footer-text">See all Every company you're tracking</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {selectedCompany && (
        <CompanyDrawer 
          company={{
            ...selectedCompany,
            description:
              selectedCompany.description ||
              `A leading company in ${selectedCompany.industry}`,
            website:
              selectedCompany.website ||
              selectedCompany.name.toLowerCase().replace(/\s+/g, '') + '.com',
            revenue:
              selectedCompany.revenue ||
              (selectedCompany.size ? `$${(selectedCompany.size * 1000).toLocaleString()}` : undefined),
            employees:
              selectedCompany.employees ||
              (selectedCompany.size ? `${selectedCompany.size.toLocaleString()}+` : undefined),
            location:
              selectedCompany.location ||
              (selectedCompany.hq ? `Headquarters: ${selectedCompany.hq}` : undefined),
            contacts: selectedCompany.contacts,
            icpFit:
              selectedCompany.evaluation?.icpFit?.resultLabel === 'Strong fit'
                ? 'Strong'
                : selectedCompany.evaluation?.icpFit?.resultLabel === 'Partial fit'
                ? 'Medium'
                : selectedCompany.evaluation?.icpFit?.resultLabel === 'Weak fit'
                ? 'Low'
                : selectedCompany.icpFit,
          }} 
          isOpen={isDrawerOpen} 
          onClose={handleCloseDrawer}
          onAddToKeyAccounts={() => {
            // TODO: wire into key accounts state
          }}
          onOpenCompanyPage={() => {
            setIsDrawerOpen(false)
            onNavigate('company', undefined, selectedCompany.id)
          }}
        />
      )}
              <EvaluateCompaniesPanel
                isOpen={isEvaluatePanelOpen}
                onClose={() => setIsEvaluatePanelOpen(false)}
                selectedCount={selectedCompanies.size}
                onRunEvaluation={handleRunEvaluation}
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

const CompanyList = ({ companies, showAddButton, onCompanyClick }: { companies: Company[], showAddButton: boolean, onCompanyClick: (company: Company) => void }) => {
  const handleCardClick = (e: React.MouseEvent, company: Company) => {
    const target = e.target as HTMLElement
    if (target.closest('button')) {
      return
    }
    onCompanyClick(company)
  }

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div className="company-list">
      {companies.map((company) => (
        <div 
          key={company.id} 
          className="company-card"
          onClick={(e) => handleCardClick(e, company)}
        >
          <div className="company-icon">
            {company.image ? (
              <img src={company.image} alt={company.name} className="company-icon-image" />
            ) : (
              <span style={{ backgroundColor: company.iconColor }}>{company.icon}</span>
            )}
          </div>
          <div className="company-info">
            <div className="company-name-row">
              <h3 className="company-name">{company.name}</h3>
              {company.badge && (
                <span className="company-badge" style={{ backgroundColor: company.badgeColor }}>
                  {company.badge}
                </span>
              )}
            </div>
            <p className="company-industry">{company.industry}</p>
          </div>
          <div className="company-activity">
            <Icons.BarChart className="activity-chart-icon" size={14} style={{ color: company.badgeColor }} />
            <span>{company.activity}</span>
          </div>
          <div className="company-actions" onClick={handleActionClick}>
            {showAddButton && (
              <button className="add-people-button">
                <Icons.UserPlus size={16} />
                <Icons.Plus size={12} />
              </button>
            )}
            <button className="menu-button-small"><Icons.Menu size={16} /></button>
          </div>
        </div>
      ))}
    </div>
  )
}

const TableToolbar = ({
  searchQuery,
  onSearchChange,
  isFiltersOpen,
  onFiltersToggle,
  selectedCount,
  onEvaluateClick
}: {
  searchQuery: string
  onSearchChange: (query: string) => void
  isFiltersOpen: boolean
  onFiltersToggle: () => void
  selectedCount: number
  onEvaluateClick: () => void
}) => {
  const filtersRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filtersRef.current && !filtersRef.current.contains(event.target as Node)) {
        if (isFiltersOpen) {
          onFiltersToggle()
        }
      }
    }

    if (isFiltersOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isFiltersOpen, onFiltersToggle])

  return (
    <div className="table-toolbar">
      <div className="toolbar-left">
        <div className="search-container-toolbar">
          <input
            type="text"
            placeholder="Search companies..."
            className="search-input-toolbar"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <span className="search-icon-toolbar"><Icons.Search size={14} /></span>
        </div>
        <div className="filters-container" ref={filtersRef}>
          <button 
            className={`filters-button ${isFiltersOpen ? 'active' : ''}`}
            onClick={onFiltersToggle}
          >
            <Icons.Filter size={16} />
            <span>Filters</span>
          </button>
          {isFiltersOpen && (
            <div className="filters-dropdown">
              <div className="filter-item">
                <label>
                  <input type="checkbox" />
                  <span>Has CRM</span>
                </label>
              </div>
              <div className="filter-item">
                <label>
                  <input type="checkbox" />
                  <span>Strong ICP Fit</span>
                </label>
              </div>
              <div className="filter-item">
                <label>
                  <input type="checkbox" />
                  <span>Has Contacts</span>
                </label>
              </div>
              <div className="filter-divider"></div>
              <div className="filter-item">
                <button className="filter-apply-button">Apply</button>
                <button className="filter-clear-button">Clear</button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="toolbar-right">
        <button
          className={`toolbar-action-button ${selectedCount === 0 ? 'disabled' : ''}`}
          onClick={onEvaluateClick}
          disabled={selectedCount === 0}
          title={selectedCount === 0 ? 'Select at least 1 company' : ''}
        >
          <Icons.BarChart size={16} />
          <span>Evaluate companies</span>
        </button>
        <button className="toolbar-action-button primary">
          <Icons.UserPlus size={16} />
          <span>Generate leads</span>
        </button>
      </div>
    </div>
  )
}

const CompanyTable = ({
  companies,
  selectedCompanies,
  onSelectAll,
  onSelectCompany,
  evaluationConfig,
  isEvaluating,
  onEvaluationCellClick,
  onCompanyClick
}: {
  companies: Company[]
  selectedCompanies: Set<string>
  onSelectAll: (checked: boolean) => void
  onSelectCompany: (id: string, checked: boolean) => void
  evaluationConfig: EvaluationConfig | null
  isEvaluating: boolean
  onEvaluationCellClick: (company: Company) => void
  onCompanyClick: (company: Company) => void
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
            <th>CRM</th>
            <th>Contacts</th>
                    <th><Icons.Star size={14} /> Sales perf (FR)</th>
                    <th><Icons.Star size={14} /> Generate</th>
                    <th>Size</th>
                    <th>HQ</th>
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
                      <span style={{ backgroundColor: company.iconColor }}>{company.icon}</span>
                    )}
                  </div>
                  <span className="table-company-name-text">{company.name}</span>
                  {company.badge && (
                    <span className="table-company-badge" style={{ backgroundColor: company.badgeColor }}>
                      {company.badge}
                    </span>
                  )}
                  {company.hasWarning && <Icons.UserPlus className="warning-icon" size={14} />}
                  {company.hasError && <Icons.X className="error-icon" size={14} />}
                </div>
              </td>
              <td className="industry-col">{company.industry}</td>
              <td className="activity-col">
                <div className="table-activity-content">
                  <Icons.BarChart className="activity-chart-icon" size={14} style={{ color: company.badgeColor || '#666' }} />
                  <span className="table-activity-text">{company.activity}</span>
                </div>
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
                      {showEvaluationColumn && (
                        <>
                  {evaluationConfig?.icpFit.enabled && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">Evaluating…</span>
                      ) : company.evaluation?.icpFit ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <div className="evaluation-result-label generating">{company.evaluation.icpFit.resultLabel}</div>
                          <div className="evaluation-result-reason">{company.evaluation.icpFit.oneLineReason}</div>
                          <span className={`evaluation-confidence-badge ${company.evaluation.icpFit.confidence.toLowerCase()}`}>
                            {company.evaluation.icpFit.confidence}
                          </span>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                  {evaluationConfig?.salesReadiness.enabled && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">Evaluating…</span>
                      ) : company.evaluation?.salesReadiness ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <div className="evaluation-result-label generating">{company.evaluation.salesReadiness.score}/100</div>
                          <div className="evaluation-result-reason">{company.evaluation.salesReadiness.signals.length} signals</div>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                  {evaluationConfig?.customQuestions.enabled && evaluationConfig.customQuestions.questions.length > 0 && (
                    <td className="evaluation-col">
                      {isEvaluating && selectedCompanies.has(company.id) ? (
                        <span className="evaluating-cell generating">Evaluating…</span>
                      ) : company.evaluation?.customQuestions && company.evaluation.customQuestions.length > 0 ? (
                        <div
                          className="evaluation-result-cell"
                          onClick={() => onEvaluationCellClick(company)}
                        >
                          <div className="evaluation-result-label generating">{company.evaluation.customQuestions.length} answered</div>
                          <div className="evaluation-result-reason">Custom questions</div>
                        </div>
                      ) : (
                        <span className="evaluation-empty">-</span>
                      )}
                    </td>
                  )}
                        </>
                      )}
                      <td className="add-col"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

// Evaluation Details Drawer Component (same as in FindCompanies)
const EvaluationDetailsDrawer = ({
  company,
  isOpen,
  onClose
}: {
  company: Company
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
                {evaluation.salesReadiness.signals.map((signal: string, index: number) => (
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

        export default Companies
