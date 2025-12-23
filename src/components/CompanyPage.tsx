import { useState, useRef, useEffect } from 'react'
import './CompanyPage.css'
import { Icons } from './Icons'
import user1 from '../assets/companies/user1.jpeg'
import user2 from '../assets/companies/user2.jpeg'
import user3 from '../assets/companies/user3.jpeg'

type Tab = 'overview' | 'people' | 'insights' | 'strategy'

interface CompanyPageProps {
  companyId: string
  onNavigate: (page: 'leads' | 'companies' | 'find-companies' | 'company', generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void
}

// Mock company data - in real app, this would come from API
const getCompanyData = (id: string) => {
  // This would be fetched from API based on companyId
  return {
    id,
    name: 'Dixons Carphone',
    type: 'Retail',
    image: null,
    iconColor: '#ff4444',
    icon: 'A',
    industry: 'Retail',
    employees: '10,303',
    location: 'Germany, France +2',
    team: '80',
    description: 'A leading retailer providing products to enhance customers\' lives and keep them connected, with a team of 39,000 employees across eight countries',
    icpFit: {
      score: 80,
      description: 'A large European retailer undergoing channel modernization. Potential opportunities in CRM and Ops.'
    },
    keyPeople: [
      { id: '1', name: 'Samathan', persona: ['CRO+', 'Sales'], title: 'Ventes', country: 'FR', engage: '85376', image: user1 },
      { id: '2', name: 'Mariam', persona: ['CRO+', 'Sales'], title: 'Ventes', country: 'FR', engage: '2866', image: user2 },
      { id: '3', name: 'Philippe A.', persona: ['CRO+', 'Sales'], title: 'Ventes', country: 'FR', engage: '128338', image: user3 },
      { id: '4', name: 'Elisa', persona: ['CRO+', 'Sales'], title: 'Ventes', country: 'FR', engage: '2866', image: user1 }
    ]
  }
}

type PersonaId = 'sales_leader' | 'revops' | 'technical_buyer'
type TierId = 'tier1' | 'tier2' | 'tier3'

const CompanyPage = ({ companyId, onNavigate }: CompanyPageProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [peopleSearch, setPeopleSearch] = useState('')
  const [peoplePersona, setPeoplePersona] = useState<PersonaId>('sales_leader')
  const [peopleTier, setPeopleTier] = useState<TierId>('tier1')
  const [hasGeneratedContacts, setHasGeneratedContacts] = useState(false)
  const [isPersonaCardOpen, setIsPersonaCardOpen] = useState(true)
  const [isLoadingContacts, setIsLoadingContacts] = useState(false)
  const personaFilterRef = useRef<HTMLDivElement | null>(null)
  const [isPersonaFilterOpen, setIsPersonaFilterOpen] = useState(false)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (personaFilterRef.current && !personaFilterRef.current.contains(event.target as Node)) {
        if (isPersonaFilterOpen) {
          setIsPersonaFilterOpen(false)
        }
      }
    }

    if (isPersonaFilterOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isPersonaFilterOpen])
  const company = getCompanyData(companyId)

  return (
    <div className="company-page">
      <div className="company-page-back-link" onClick={() => onNavigate('find-companies')}>
        <Icons.ArrowLeft size={14} />
        <span>Back to key accounts</span>
      </div>
      <div className="company-page-header">
        <div className="company-page-header-content">
          <div className="company-page-image">
            {company.image ? (
              <img src={company.image} alt={company.name} />
            ) : (
              <div className="company-page-icon" style={{ backgroundColor: company.iconColor }}>
                {company.icon || company.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="company-page-title-section">
            <h1 className="company-page-name">{company.name}</h1>
            <span className="company-page-type">{company.type} · {company.employees} employees ·</span>
          </div>
        </div>
        <div className="company-page-header-actions">
          <button className="company-page-action-button">
            <Icons.Star size={16} />
            <span>Track company</span>
          </button>
          <button className="company-page-action-button primary">
            <Icons.Target size={16} />
            <span>Add to key accounts</span>
          </button>
        </div>
      </div>

      <div className="company-page-nav">
        <button
          className={`company-page-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Icons.Home size={14} />
          <span>Overview</span>
        </button>
        <button
          className={`company-page-nav-item ${activeTab === 'people' ? 'active' : ''}`}
          onClick={() => setActiveTab('people')}
        >
          <Icons.People size={14} />
          <span>People</span>
        </button>
        <button
          className={`company-page-nav-item ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <Icons.Info size={14} />
          <span>Insights</span>
        </button>
        <button
          className={`company-page-nav-item ${activeTab === 'strategy' ? 'active' : ''}`}
          onClick={() => setActiveTab('strategy')}
        >
          <Icons.Target size={14} />
          <span>Strategy</span>
        </button>
      </div>

      <div className="company-page-content">
        {activeTab === 'overview' && (
          <div className="company-page-overview">
            <div className="company-page-overview-left">
              <div className="fit-score-card">
                <div className="fit-score-content">
                  <div className="fit-score-circle">
                    <svg className="fit-score-svg" viewBox="0 0 50 50">
                      <circle
                        className="fit-score-bg"
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        stroke="#e5e5e5"
                        strokeWidth="4"
                      />
                      <circle
                        className="fit-score-progress"
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        stroke="#328756"
                        strokeWidth="4"
                        strokeDasharray={`${2 * Math.PI * 20}`}
                        strokeDashoffset={`${2 * Math.PI * 20 * (1 - company.icpFit.score / 100)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="fit-score-text">{company.icpFit.score}%</div>
                  </div>
                  <div className="fit-score-info">
                    <p className="fit-score-label">Fit score</p>
                    <p className="fit-score-description">{company.icpFit.description}</p>
                  </div>
                </div>
              </div>

              <div className="key-people-section">
                <h3 className="key-people-title">Key people</h3>
                <div className="key-people-table">
                  <table className="key-people-table-content">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Persona</th>
                        <th>Title</th>
                        <th>Country</th>
                        <th>Engage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {company.keyPeople.map((person) => (
                        <tr key={person.id}>
                          <td>
                            <div className="key-person-cell">
                              <div className="key-person-avatar">
                                {person.image ? (
                                  <img src={person.image} alt={person.name} />
                                ) : (
                                  <span>{person.name.charAt(0)}</span>
                                )}
                              </div>
                              <span>{person.name}</span>
                            </div>
                          </td>
                          <td>
                            <div className="persona-tags">
                              {person.persona.map((p, idx) => (
                                <span key={idx} className="persona-tag">{p}</span>
                              ))}
                            </div>
                          </td>
                          <td>{person.title}</td>
                          <td>
                            <span className="country-flag">{person.country}</span>
                          </td>
                          <td>{person.engage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="company-page-overview-right">
              <div className="company-information-card">
                <h3 className="company-information-title">Company information</h3>
                <p className="company-information-description">{company.description}</p>
                <div className="company-information-list">
                  <div className="company-information-item">
                    <div className="company-information-item-left">
                      <Icons.Building size={16} />
                      <span>Industry</span>
                    </div>
                    <span className="company-information-value">{company.industry}</span>
                  </div>
                  <div className="company-information-item">
                    <div className="company-information-item-left">
                      <Icons.Users size={16} />
                      <span>Team</span>
                    </div>
                    <span className="company-information-value">{company.team}</span>
                  </div>
                  <div className="company-information-item">
                    <div className="company-information-item-left">
                      <Icons.MapPin size={16} />
                      <span>Location</span>
                    </div>
                    <span className="company-information-value">{company.location}</span>
                  </div>
                </div>
                <div className="company-information-divider"></div>
                <div className="company-information-linkedin">
                  <Icons.Globe size={16} />
                  <span>linkedin profile</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'people' && (
          <div className="company-page-tab-content">
            {(isPersonaCardOpen || !hasGeneratedContacts) && (
              <div className="company-people-setup-card">
                <div className="company-people-card-header">
                  <div className="company-people-card-icon">
                    <Icons.UserPlus size={16} />
                  </div>
                  <h3 className="company-people-card-title">Find the right people in this company</h3>
                  <p className="company-people-card-subtitle">
                    We’ll suggest contacts based on role, seniority, and your personas. You can refine or discard them anytime.
                  </p>
                </div>

                <div className="company-people-card-controls">
                  <div className="company-people-control">
                    <div className="company-people-control-label-row">
                      <span className="company-people-control-label">Persona</span>
                    </div>
                    <div className="company-people-persona-segmented">
                      <button
                        className={`company-people-segment ${peoplePersona === 'sales_leader' ? 'active' : ''}`}
                        onClick={() => setPeoplePersona('sales_leader')}
                      >
                        Sales leader
                      </button>
                      <button
                        className={`company-people-segment ${peoplePersona === 'revops' ? 'active' : ''}`}
                        onClick={() => setPeoplePersona('revops')}
                      >
                        RevOps
                      </button>
                      <button
                        className={`company-people-segment ${peoplePersona === 'technical_buyer' ? 'active' : ''}`}
                        onClick={() => setPeoplePersona('technical_buyer')}
                      >
                        Technical buyer
                      </button>
                    </div>
                    <p className="company-people-control-help">
                      Personas define which roles are considered relevant.
                    </p>
                  </div>

                  <div className="company-people-control">
                    <div className="company-people-control-label-row">
                      <span className="company-people-control-label">Priority level</span>
                    </div>
                    <div className="company-people-tier-segmented">
                      <button
                        className={`company-people-segment ${peopleTier === 'tier1' ? 'active' : ''}`}
                        onClick={() => setPeopleTier('tier1')}
                      >
                        Tier 1 · Decision makers
                      </button>
                      <button
                        className={`company-people-segment ${peopleTier === 'tier2' ? 'active' : ''}`}
                        onClick={() => setPeopleTier('tier2')}
                      >
                        Tier 2 · Influencers
                      </button>
                      <button
                        className={`company-people-segment ${peopleTier === 'tier3' ? 'active' : ''}`}
                        onClick={() => setPeopleTier('tier3')}
                      >
                        Tier 3 · Operators
                      </button>
                    </div>
                  </div>
                </div>

                <div className="company-people-scope">
                  <div className="company-people-scope-label">Preview</div>
                  <ul className="company-people-scope-list">
                    <li>~8–15 contacts</li>
                    <li>Seniority: Director+</li>
                    <li>Roles: Sales, RevOps</li>
                    <li>Source: public profiles &amp; signals</li>
                  </ul>
                </div>

                <div className="company-people-card-actions">
                  <button
                    className="company-people-generate-button"
                    onClick={() => {
                      setIsLoadingContacts(true)
                      setIsPersonaCardOpen(false)
                      setTimeout(() => {
                        setHasGeneratedContacts(true)
                        setIsLoadingContacts(false)
                      }, 1500)
                    }}
                  >
                    Generate key contacts
                  </button>
                </div>
              </div>
            )}

            {hasGeneratedContacts && !isLoadingContacts && (
              <div className="company-people-toolbar">
                <div className="toolbar-left">
                  <div className="search-container-toolbar">
                    <input
                      type="text"
                      placeholder="Search contacts..."
                      className="search-input-toolbar"
                      value={peopleSearch}
                      onChange={(e) => setPeopleSearch(e.target.value)}
                    />
                    <span className="search-icon-toolbar"><Icons.Search size={14} /></span>
                  </div>
                  <div className="persona-filter-container" ref={personaFilterRef}>
                    <button
                      className="persona-filter-button active"
                      onClick={() => setIsPersonaFilterOpen(!isPersonaFilterOpen)}
                    >
                      <Icons.User size={14} />
                      <span>
                        {peoplePersona === 'sales_leader'
                          ? 'Sales leader'
                          : peoplePersona === 'revops'
                          ? 'RevOps'
                          : 'Technical buyer'}
                      </span>
                      <Icons.ChevronDown size={14} />
                    </button>
                    {isPersonaFilterOpen && (
                      <div className="persona-filter-dropdown">
                        <button
                          className={`persona-filter-option ${peoplePersona === 'sales_leader' ? 'selected' : ''}`}
                          onClick={() => {
                            setPeoplePersona('sales_leader')
                            setIsPersonaFilterOpen(false)
                          }}
                        >
                          Sales leader
                        </button>
                        <button
                          className={`persona-filter-option ${peoplePersona === 'revops' ? 'selected' : ''}`}
                          onClick={() => {
                            setPeoplePersona('revops')
                            setIsPersonaFilterOpen(false)
                          }}
                        >
                          RevOps
                        </button>
                        <button
                          className={`persona-filter-option ${peoplePersona === 'technical_buyer' ? 'selected' : ''}`}
                          onClick={() => {
                            setPeoplePersona('technical_buyer')
                            setIsPersonaFilterOpen(false)
                          }}
                        >
                          Technical buyer
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="toolbar-right">
                  <button
                    className="company-people-add-leads-button"
                    type="button"
                    disabled
                  >
                    <Icons.UserPlus size={14} />
                    <span>Add to leads</span>
                  </button>
                </div>
              </div>
            )}

            {hasGeneratedContacts && !isLoadingContacts && (
              <div className="company-people-active-context">
                <span className="company-people-active-label">
                  Showing contacts for{' '}
                  {peoplePersona === 'sales_leader'
                    ? 'Sales leader'
                    : peoplePersona === 'revops'
                    ? 'RevOps'
                    : 'Technical buyer'}{' '}
                  ·{' '}
                  {peopleTier === 'tier1'
                    ? 'Tier 1'
                    : peopleTier === 'tier2'
                    ? 'Tier 2'
                    : 'Tier 3'}
                </span>
                <button
                  type="button"
                  className="company-people-link-button"
                  onClick={() => setIsPersonaCardOpen(true)}
                >
                  Change persona or tier
                </button>
              </div>
            )}

            {isLoadingContacts && (
              <div className="company-people-loading">
                <div className="company-people-loading-dot" />
                <span>Generating key contacts…</span>
              </div>
            )}

            {hasGeneratedContacts && !isLoadingContacts && (
              <div className="company-people-table-wrapper">
                <table className="leads-table company-people-table">
                  <thead>
                    <tr>
                      <th className="checkbox-col">
                        <input type="checkbox" disabled />
                      </th>
                      <th>Contact</th>
                      <th>Persona</th>
                      <th>Title</th>
                      <th>Country</th>
                      <th>Engage</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {company.keyPeople
                      .filter((person) => {
                        const q = peopleSearch.toLowerCase().trim()
                        if (!q) return true
                        return (
                          person.name.toLowerCase().includes(q) ||
                          person.title.toLowerCase().includes(q) ||
                          person.persona.some((p: string) => p.toLowerCase().includes(q))
                        )
                      })
                      .map((person) => (
                        <tr key={person.id} className="company-people-row">
                          <td className="checkbox-col">
                            <input type="checkbox" />
                          </td>
                          <td>
                            <div className="key-person-cell">
                              <div className="key-person-avatar">
                                {person.image ? (
                                  <img src={person.image} alt={person.name} />
                                ) : (
                                  <span>{person.name.charAt(0)}</span>
                                )}
                              </div>
                              <div className="company-people-contact-text">
                                <div className="company-people-name">{person.name}</div>
                                <div className="company-people-company">Dixons Carphone</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="persona-tags">
                              {person.persona.map((p, idx) => (
                                <span key={idx} className="persona-tag">
                                  {p}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>{person.title}</td>
                          <td>
                            <span className="country-flag">{person.country}</span>
                          </td>
                          <td>{person.engage}</td>
                          <td className="company-people-actions-col">
                            <button className="add-as-lead-button">
                              <Icons.UserPlus size={14} />
                              <span>Add as lead</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="company-page-tab-content">
            <p>Insights tab content coming soon...</p>
          </div>
        )}

        {activeTab === 'strategy' && (
          <div className="company-page-tab-content">
            <p>Strategy tab content coming soon...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default CompanyPage

