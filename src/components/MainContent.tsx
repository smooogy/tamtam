import { useState, useEffect, useRef } from 'react'
import './MainContent.css'
import Drawer from './Drawer'
import { Icons } from './Icons'
import user1 from '../assets/companies/user1.jpeg'
import user2 from '../assets/companies/user2.jpeg'
import user3 from '../assets/companies/user3.jpeg'
import atosLogo from '../assets/companies/atos.jpeg'
import sesameLogo from '../assets/companies/sesame.jpeg'
import telefonicaLogo from '../assets/companies/telefonica.jpeg'
import hubspotIcon from '../assets/Tables/hubspot.svg'
import user4 from '../../ref/companies/user4.jpeg'
import user5 from '../../ref/companies/user5.jpeg'
import user6 from '../../ref/companies/user6.jpeg'
import user7 from '../../ref/companies/user7.jpeg'

interface Signal {
  id: string
  type: string
  label: string
  category: string
  confidence: string
  detected_at: string
  source: string
  summary: string
  details: Record<string, any>
}

interface Lead {
  id: string
  name: string
  company: string
  activity: string
  activityTime: string
  signal?: Signal
  isNew?: boolean
  hasConnection?: boolean
  hasHubspot?: boolean
  role?: string
  phone?: string
  email?: string
  fitScore?: number
  fitDescription?: string
  profileImage?: string
  companyLogo?: string
}

type PersonaFilter = 'all' | 'sales_leader_t1' | 'sales_leader_t2' | 'revops_t1'

const leadsData: Lead[] = [
  { 
    id: '1', 
    name: 'Samathan', 
    company: 'Atos', 
    activity: 'New role', 
    activityTime: '3 days ago',
    signal: {
      id: 'sig_001',
      type: 'new_role',
      label: 'New role',
      category: 'people',
      confidence: 'medium',
      detected_at: '2025-12-20T10:32:00Z',
      source: 'linkedin',
      summary: 'Started a new role as Sales Director',
      details: {
        previous_role: 'Senior Account Executive',
        new_role: 'Sales Director',
        role_seniority: 'decision-maker',
        decision_window_days: 30
      }
    },
    hasConnection: true,
    hasHubspot: true,
    role: 'Sales',
    phone: '+33 8 77 33 33',
    email: 'samathan.g@gmail.com',
    fitScore: 80,
    fitDescription: 'A large European retailer undergoing channel modernization. Potential opportunities in CRM and Ops.',
    profileImage: user1,
    companyLogo: atosLogo
  },
  { 
    id: '2', 
    name: 'Mariam', 
    company: 'OVH', 
    activity: 'Hiring activity', 
    activityTime: '3 days ago',
    signal: {
      id: 'sig_005',
      type: 'job_posting',
      label: 'Hiring activity',
      category: 'company',
      confidence: 'medium',
      detected_at: '2025-12-19T14:22:00Z',
      source: 'job_board',
      summary: 'Hiring for sales roles',
      details: {
        roles: ['BDR', 'Account Executive'],
        department: 'Sales'
      }
    },
    isNew: true,
    role: 'Marketing',
    fitScore: 75,
    profileImage: user2,
    companyLogo: sesameLogo
  },
  { 
    id: '3', 
    name: 'Philippe', 
    company: 'Adobe', 
    activity: 'Replied', 
    activityTime: 'yesterday',
    signal: {
      id: 'sig_002',
      type: 'reply',
      label: 'Replied',
      category: 'engagement',
      confidence: 'high',
      detected_at: '2025-12-22T08:15:00Z',
      source: 'email',
      summary: 'Replied to outreach',
      details: {
        channel: 'email',
        sentiment: 'positive',
        next_action: 'follow_up'
      }
    },
    hasConnection: true,
    hasHubspot: true,
    role: 'CTO',
    fitScore: 90,
    profileImage: user3,
    companyLogo: atosLogo
  },
  { 
    id: '4', 
    name: 'Elisa', 
    company: 'Telefonica', 
    activity: 'Viewed recently', 
    activityTime: 'today',
    signal: {
      id: 'sig_003',
      type: 'profile_view',
      label: 'Viewed recently',
      category: 'engagement',
      confidence: 'low',
      detected_at: '2025-12-23T07:48:00Z',
      source: 'linkedin',
      summary: 'Viewed your profile',
      details: {
        times_viewed: 1
      }
    },
    role: 'Product Manager',
    fitScore: 65,
    profileImage: user1,
    companyLogo: telefonicaLogo
  },
]

// Leads for "Interested" section (different from "Leads to act on")
const interestedLeadsData: Lead[] = [
  { 
    id: 'int-1', 
    name: 'Julien', 
    company: 'SAP', 
    activity: 'Funding round', 
    activityTime: '1 day ago',
    signal: {
      id: 'sig_004',
      type: 'funding_round',
      label: 'Funding round',
      category: 'company',
      confidence: 'high',
      detected_at: '2025-12-20T06:00:00Z',
      source: 'press',
      summary: 'Series B funding announced',
      details: {
        round: 'Series B',
        amount: '$45M',
        investors: ['Accel', 'Index Ventures']
      }
    },
    hasConnection: true,
    role: 'VP Sales',
    phone: '+33 1 23 45 67',
    email: 'julien.m@sap.com',
    fitScore: 88,
    fitDescription: 'Enterprise software leader with strong European presence. High potential for CRM solutions.',
    profileImage: user4,
    companyLogo: atosLogo
  },
  { 
    id: 'int-2', 
    name: 'Claire', 
    company: 'Oracle', 
    activity: 'Technology detected', 
    activityTime: '2 days ago',
    signal: {
      id: 'sig_006',
      type: 'technology_signal',
      label: 'Technology detected',
      category: 'company',
      confidence: 'medium',
      detected_at: '2025-12-18T11:10:00Z',
      source: 'tech_scan',
      summary: 'Uses Salesforce and HubSpot',
      details: {
        technologies: ['Salesforce', 'HubSpot']
      }
    },
    hasHubspot: true,
    role: 'Marketing Director',
    phone: '+33 1 98 76 54',
    email: 'claire.b@oracle.com',
    fitScore: 82,
    fitDescription: 'Cloud infrastructure provider expanding in Europe. Opportunities in sales automation.',
    profileImage: user5,
    companyLogo: sesameLogo
  },
  { 
    id: 'int-3', 
    name: 'Antoine', 
    company: 'IBM', 
    activity: 'Content engagement', 
    activityTime: '3 days ago',
    signal: {
      id: 'sig_007',
      type: 'content_engagement',
      label: 'Content engagement',
      category: 'engagement',
      confidence: 'low',
      detected_at: '2025-12-21T09:40:00Z',
      source: 'linkedin',
      summary: 'Liked a competitor post',
      details: {
        engaged_with: 'Competitor brand',
        content_type: 'post'
      }
    },
    hasConnection: true,
    hasHubspot: true,
    role: 'Head of Operations',
    phone: '+33 1 11 22 33',
    email: 'antoine.l@ibm.com',
    fitScore: 85,
    fitDescription: 'Technology consulting firm with large enterprise client base. Strong fit for our solutions.',
    profileImage: user6,
    companyLogo: telefonicaLogo
  },
  { 
    id: 'int-4', 
    name: 'Camille', 
    company: 'Salesforce', 
    activity: 'New role', 
    activityTime: '4 days ago',
    signal: {
      id: 'sig_001',
      type: 'new_role',
      label: 'New role',
      category: 'people',
      confidence: 'medium',
      detected_at: '2025-12-20T10:32:00Z',
      source: 'linkedin',
      summary: 'Started a new role as Sales Director',
      details: {
        previous_role: 'Senior Account Executive',
        new_role: 'Sales Director',
        role_seniority: 'decision-maker',
        decision_window_days: 30
      }
    },
    role: 'Product Manager',
    phone: '+33 1 44 55 66',
    email: 'camille.r@salesforce.com',
    fitScore: 90,
    fitDescription: 'Leading CRM platform with European expansion. Potential partnership opportunities.',
    profileImage: user7,
    companyLogo: atosLogo
  },
]

// Sample leads for "Leads just added" section
const newLeadsData: Lead[] = [
  { 
    id: 'new-1', 
    name: 'Alexandre', 
    company: 'Capgemini', 
    activity: 'New lead', 
    activityTime: 'just now',
    isNew: true,
    role: 'Sales Director',
    fitScore: 85,
    profileImage: user1,
    companyLogo: atosLogo
  },
  { 
    id: 'new-2', 
    name: 'Sophie', 
    company: 'Dassault Systemes', 
    activity: 'New lead', 
    activityTime: 'just now',
    isNew: true,
    role: 'VP Marketing',
    fitScore: 78,
    profileImage: user2,
    companyLogo: sesameLogo
  },
  { 
    id: 'new-3', 
    name: 'Thomas', 
    company: 'Orange', 
    activity: 'New lead', 
    activityTime: 'just now',
    isNew: true,
    role: 'CTO',
    fitScore: 92,
    profileImage: user3,
    companyLogo: telefonicaLogo
  },
  { 
    id: 'new-4', 
    name: 'Marie', 
    company: 'SAP', 
    activity: 'New lead', 
    activityTime: 'just now',
    isNew: true,
    role: 'Head of Sales',
    fitScore: 88,
    profileImage: user1,
    companyLogo: atosLogo
  },
  { 
    id: 'new-5', 
    name: 'Pierre', 
    company: 'Microsoft', 
    activity: 'New lead', 
    activityTime: 'just now',
    isNew: true,
    role: 'Product Manager',
    fitScore: 82,
    profileImage: user2,
    companyLogo: sesameLogo
  },
]

interface MainContentProps {
  generatingLeads?: { companyNames: string[] } | null
  onClearGeneratingLeads?: () => void
  onNavigate?: (page: 'leads' | 'companies' | 'find-companies' | 'company', generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void
}

const MainContent = ({ generatingLeads, onClearGeneratingLeads, onNavigate }: MainContentProps = {}) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set())
  const [searchQuery, setSearchQuery] = useState('')
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [personaFilter, setPersonaFilter] = useState<PersonaFilter>('all')
  const [isGenerationComplete, setIsGenerationComplete] = useState(false)
  const [hasNewLeads, setHasNewLeads] = useState(false)
  const [isViewingNewLeads, setIsViewingNewLeads] = useState(false)
  const [hasViewedLeads, setHasViewedLeads] = useState(false)
  const [activeTab, setActiveTab] = useState<'interested' | 'recently-added'>('interested')

  // Reset completion state when new generation starts
  useEffect(() => {
    if (generatingLeads && generatingLeads.companyNames.length > 0) {
      setIsGenerationComplete(false)
      setHasNewLeads(false)
      setHasViewedLeads(false)
    }
  }, [generatingLeads])

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead)
    setIsDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false)
    setSelectedLead(null)
  }

  const handleViewToggle = (newMode: 'card' | 'table') => {
    setIsTransitioning(true)
    setTimeout(() => {
      setViewMode(newMode)
      setTimeout(() => setIsTransitioning(false), 50)
    }, 150)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(new Set(leadsData.map(l => l.id)))
    } else {
      setSelectedLeads(new Set())
    }
  }

  const handleSelectLead = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedLeads)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedLeads(newSelected)
  }

  return (
    <div className={`main-content ${viewMode === 'table' ? 'table-view-active' : ''}`}>
      <div className={`content-wrapper ${viewMode === 'table' ? 'table-view-mode' : ''}`}>
        {viewMode === 'card' && !isViewingNewLeads && (
          <div className="content-header">
            <div className="header-left">
              <h1 className="page-title">Leads workspace</h1>
              <p className="page-subtitle">2 replies today · 1 meeting this week</p>
            </div>
            <div className="header-actions">
              <button className="action-button">
                <Icons.Search size={16} />
                <span>Find more leads</span>
              </button>
              <button className="action-button" onClick={() => handleViewToggle('table')}>
                <Icons.Grid size={16} />
                <span>All leads</span>
              </button>
            </div>
          </div>
        )}
        {viewMode === 'card' && isViewingNewLeads && (
          <div className="content-header">
            <button className="back-button" onClick={() => {
              setIsViewingNewLeads(false)
              setActiveTab('recently-added')
            }}>
              <Icons.ArrowLeft size={20} />
              <span>Go back</span>
            </button>
          </div>
        )}

        <div className={`view-transition-container ${isTransitioning ? 'transitioning' : ''}`}>
          {viewMode === 'table' ? (
            <div className={`table-view-container ${isTransitioning ? 'entering' : 'entered'}`}>
              <div className="table-header-compact">
                <h2 className="table-title-compact">Leads workspace</h2>
                <button className="action-button" onClick={() => handleViewToggle('card')}>
                  <Icons.Grid size={16} />
                  <span>Back to focus</span>
                </button>
              </div>
              <LeadsTableToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                isFiltersOpen={isFiltersOpen}
                onFiltersToggle={() => setIsFiltersOpen(!isFiltersOpen)}
                personaFilter={personaFilter}
                onPersonaFilterChange={setPersonaFilter}
              />
              <LeadsTable
                leads={leadsData}
                selectedLeads={selectedLeads}
                onSelectAll={handleSelectAll}
                onSelectLead={handleSelectLead}
                onLeadClick={handleLeadClick}
                searchQuery={searchQuery}
                personaFilter={personaFilter}
              />
            </div>
          ) : (
            <div className={`card-view ${isTransitioning ? 'leaving' : 'entered'}`}>
              {generatingLeads && generatingLeads.companyNames.length > 0 && !isViewingNewLeads && !hasViewedLeads && (
                <div className={`generating-leads-card ${isGenerationComplete ? 'complete' : ''}`}>
                  <div className="generating-leads-loader">
                    {isGenerationComplete ? (
                      <div className="success-icon">
                        <Icons.Check size={20} />
                      </div>
                    ) : (
                      <div className="ai-loader"></div>
                    )}
                  </div>
                  <div className="generating-leads-content">
                    {isGenerationComplete ? (
                      <>
                        <div className="generating-leads-title">New leads added to your pipeline</div>
                        <div className="generating-leads-companies">
                          32 leads from {generatingLeads.companyNames.join(', ')}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="generating-leads-title">Generating leads…</div>
                        <div className="generating-leads-companies">From {generatingLeads.companyNames.join(', ')}</div>
                      </>
                    )}
                  </div>
                  <div className="generating-leads-right">
                    {!isGenerationComplete && (
                      <div className="generating-leads-subtitle">This may take a few minutes</div>
                    )}
                    {isGenerationComplete && (
                      <button 
                        className="generating-leads-view-button"
                        onClick={() => {
                          setIsViewingNewLeads(true)
                          setHasViewedLeads(true)
                        }}
                      >
                        <span>View leads</span>
                      </button>
                    )}
                    {onClearGeneratingLeads && (
                      <button 
                        className="generating-leads-close" 
                        onClick={() => {
                          if (isGenerationComplete) {
                            onClearGeneratingLeads()
                          } else {
                            setIsGenerationComplete(true)
                            setHasNewLeads(true)
                          }
                        }}
                      >
                        <Icons.X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              )}
              {!isViewingNewLeads ? (
                <>
                  <div className="leads-section">
                    <div className="section-header">
                      <div className="section-title-row">
                        <h2 className="section-title">Leads to act on</h2>
                        <span className="section-badge">4</span>
                      </div>
                      <p className="section-subtitle">Reprioritized today</p>
                    </div>
                    <LeadList leads={leadsData} onLeadClick={handleLeadClick} onNavigate={onNavigate} />
                  </div>

                  <div className="leads-section">
                    <div className="section-header">
                      <div className="section-tabs">
                        <button
                          className={`section-tab ${activeTab === 'interested' ? 'active' : ''}`}
                          onClick={() => setActiveTab('interested')}
                        >
                          <span>Interested</span>
                          <span className="section-badge">{interestedLeadsData.length}</span>
                        </button>
                        {hasNewLeads && (
                          <button
                            className={`section-tab ${activeTab === 'recently-added' ? 'active' : ''}`}
                            onClick={() => setActiveTab('recently-added')}
                          >
                            <span>Recently added</span>
                            <span className="section-badge">{newLeadsData.length}</span>
                          </button>
                        )}
                      </div>
                    </div>
                    {activeTab === 'interested' ? (
                      <LeadList leads={interestedLeadsData} onLeadClick={handleLeadClick} onNavigate={onNavigate} />
                    ) : (
                      <LeadList leads={newLeadsData} onLeadClick={handleLeadClick} onNavigate={onNavigate} />
                    )}
                  </div>
                </>
              ) : (
                <div className="leads-section leads-just-added" style={{ marginTop: 0 }}>
                  <div className="section-header">
                    <div className="section-title-row">
                      <h2 className="section-title">Leads just added</h2>
                      <span className="section-badge">{newLeadsData.length}</span>
                    </div>
                  </div>
                  <LeadList leads={newLeadsData} onLeadClick={handleLeadClick} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <Drawer 
        lead={selectedLead} 
        isOpen={isDrawerOpen} 
        onClose={handleCloseDrawer} 
      />
    </div>
  )
}

const getLeadPriority = (fitScore?: number) => {
  const score = fitScore ?? 80
  if (score >= 85) {
    return { label: 'High', className: 'high' }
  }
  if (score >= 70) {
    return { label: 'Medium', className: 'medium' }
  }
  return { label: 'Low', className: 'low' }
}

const LeadList = ({ leads, onLeadClick, onNavigate }: { leads: Lead[], onLeadClick: (lead: Lead) => void, onNavigate?: (page: 'leads' | 'companies' | 'find-companies' | 'company', generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void }) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const menuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.keys(menuRefs.current).forEach((leadId) => {
        if (menuRefs.current[leadId] && !menuRefs.current[leadId]?.contains(event.target as Node)) {
          setOpenMenuId(null)
        }
      })
    }

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openMenuId])

  const handleCardClick = (e: React.MouseEvent, lead: Lead) => {
    // Don't open drawer if clicking on checkbox or action buttons
    const target = e.target as HTMLElement
    if (target.closest('.lead-checkbox') || target.closest('.lead-actions') || target.closest('.lead-menu-dropdown')) {
      return
    }
    onLeadClick(lead)
  }

  const handleMenuClick = (e: React.MouseEvent, leadId: string) => {
    e.stopPropagation()
    setOpenMenuId(openMenuId === leadId ? null : leadId)
  }

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation()
  }

  return (
    <div className="lead-list">
      {leads.map((lead) => (
        <div 
          key={lead.id} 
          className="lead-item"
          onClick={(e) => handleCardClick(e, lead)}
        >
          <input 
            type="checkbox" 
            className="lead-checkbox" 
            onClick={(e) => e.stopPropagation()}
          />
          <div className="lead-avatar-container">
            <div className="lead-avatar">
              {lead.profileImage ? (
                <img src={lead.profileImage} alt={lead.name} className="lead-avatar-image" />
              ) : (
                <span>{lead.name.charAt(0)}</span>
              )}
            </div>
            {lead.companyLogo && (
              <div className="lead-company-logo">
                <img src={lead.companyLogo} alt={lead.company} className="company-logo-image" />
              </div>
            )}
          </div>
          <div className="lead-info">
            <div className="lead-name-row">
              <span className="lead-name">{lead.name}</span>
              {lead.hasHubspot && (
                <img src={hubspotIcon} alt="HubSpot" className="hubspot-icon" />
              )}
            </div>
            <div className="lead-role">
              <span>{lead.role || 'Sales'} at {lead.company}</span>
              {lead.hasConnection && (
                <Icons.ArrowUpRight 
                  className="connection-icon" 
                  size={16}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (onNavigate) {
                      // Convert company name to a simple ID (lowercase, replace spaces with hyphens)
                      const companyId = lead.company.toLowerCase().replace(/\s+/g, '-')
                      onNavigate('company', undefined, companyId)
                    }
                  }}
                />
              )}
            </div>
          </div>
          <div className="lead-right">
            <div className="lead-activity-wrapper">
              <div className="lead-activity">
                <Icons.Signal size={14} className="activity-signal-icon" />
                <span>
                  {lead.signal ? `${lead.signal.label} · ${lead.signal.summary}` : `${lead.activity} · ${lead.activityTime}`}
                </span>
              </div>
              {lead.signal && (
                <div className="lead-activity-tooltip">
                  <div className="tooltip-header">
                    <span className="tooltip-label">{lead.signal.label}</span>
                    <span className={`tooltip-confidence tooltip-confidence-${lead.signal.confidence}`}>
                      {lead.signal.confidence}
                    </span>
                  </div>
                  <div className="tooltip-summary">{lead.signal.summary}</div>
                  <div className="tooltip-details">
                    {Object.entries(lead.signal.details).map(([key, value]) => (
                      <div key={key} className="tooltip-detail-item">
                        <span className="tooltip-detail-key">{key.replace(/_/g, ' ')}:</span>
                        <span className="tooltip-detail-value">
                          {Array.isArray(value) ? value.join(', ') : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="tooltip-footer">
                    <span className="tooltip-source">Source: {lead.signal.source}</span>
                    <span className="tooltip-time">{lead.activityTime}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="lead-priority">
              <div className={`lead-priority-bar lead-priority-${getLeadPriority(lead.fitScore).className}`}>
                <span className="lead-priority-label">{getLeadPriority(lead.fitScore).label}</span>
              </div>
            </div>
            <div className="lead-actions" onClick={handleActionClick}>
              <div className="lead-menu-container" ref={(el) => { menuRefs.current[lead.id] = el }}>
                <button 
                  className="lead-menu-button"
                  onClick={(e) => handleMenuClick(e, lead.id)}
                >
                  <Icons.MoreVertical size={16} />
                </button>
                {openMenuId === lead.id && (
                  <div className="lead-menu-dropdown">
                    <button className="lead-menu-item">Mark as read</button>
                    <button className="lead-menu-item">Delete</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

const LeadsTableToolbar = ({
  searchQuery,
  onSearchChange,
  isFiltersOpen,
  onFiltersToggle,
  personaFilter,
  onPersonaFilterChange,
}: {
  searchQuery: string
  onSearchChange: (query: string) => void
  isFiltersOpen: boolean
  onFiltersToggle: () => void
  personaFilter: PersonaFilter
  onPersonaFilterChange: (persona: PersonaFilter) => void
}) => {
  const filtersRef = useRef<HTMLDivElement>(null)
  const personaRef = useRef<HTMLDivElement>(null)
  const [isPersonaOpen, setIsPersonaOpen] = useState(false)

  const personaOptions: { id: PersonaFilter; label: string }[] = [
    { id: 'all', label: 'All personas' },
    { id: 'sales_leader_t1', label: 'Sales Leader (Tier 1)' },
    { id: 'sales_leader_t2', label: 'Sales Leader (Tier 2)' },
    { id: 'revops_t1', label: 'RevOps (Tier 1)' },
  ]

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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (personaRef.current && !personaRef.current.contains(event.target as Node)) {
        if (isPersonaOpen) {
          setIsPersonaOpen(false)
        }
      }
    }

    if (isPersonaOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isPersonaOpen])

  return (
    <div className="table-toolbar">
      <div className="toolbar-left">
        <div className="search-container-toolbar">
          <input
            type="text"
            placeholder="Search leads..."
            className="search-input-toolbar"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <span className="search-icon-toolbar"><Icons.Search size={14} /></span>
        </div>
        <div className="persona-filter-container" ref={personaRef}>
          <button
            className="persona-filter-button active"
            onClick={() => setIsPersonaOpen(!isPersonaOpen)}
          >
            <Icons.User size={14} />
            <span>
              {personaOptions.find((option) => option.id === personaFilter)?.label}
            </span>
            <Icons.ChevronDown size={14} />
          </button>
          {isPersonaOpen && (
            <div className="persona-filter-dropdown">
              {personaOptions.map((option) => (
                <button
                  key={option.id}
                  className={`persona-filter-option ${
                    personaFilter === option.id ? 'selected' : ''
                  }`}
                  onClick={() => {
                    onPersonaFilterChange(option.id)
                    setIsPersonaOpen(false)
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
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
                  <span>New leads</span>
                </label>
              </div>
              <div className="filter-item">
                <label>
                  <input type="checkbox" />
                  <span>Has connection</span>
                </label>
              </div>
              <div className="filter-item">
                <label>
                  <input type="checkbox" />
                  <span>Replied</span>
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
        <button className="toolbar-action-button">
          <span>Evaluate leads</span>
        </button>
        <button className="toolbar-action-button primary">
          <span>Generate leads</span>
        </button>
      </div>
    </div>
  )
}

const LeadsTable = ({
  leads,
  selectedLeads,
  onSelectAll,
  onSelectLead,
  onLeadClick,
  searchQuery,
  personaFilter,
}: {
  leads: Lead[]
  selectedLeads: Set<string>
  onSelectAll: (checked: boolean) => void
  onSelectLead: (id: string, checked: boolean) => void
  onLeadClick: (lead: Lead) => void
  searchQuery: string
  personaFilter: PersonaFilter
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  const matchesSearch = (lead: Lead) => {
    if (!normalizedQuery) return true
    return (
      lead.name.toLowerCase().includes(normalizedQuery) ||
      lead.company.toLowerCase().includes(normalizedQuery) ||
      (lead.role && lead.role.toLowerCase().includes(normalizedQuery))
    )
  }

  const matchesPersona = (lead: Lead) => {
    if (personaFilter === 'all') return true
    const role = (lead.role || '').toLowerCase()
    switch (personaFilter) {
      case 'sales_leader_t1':
      case 'sales_leader_t2':
        return role.includes('sales')
      case 'revops_t1':
        return (
          role.includes('marketing') ||
          role.includes('product') ||
          role.includes('cto') ||
          role.includes('ops')
        )
      default:
        return true
    }
  }

  const visibleLeads = leads.filter((lead) => matchesSearch(lead) && matchesPersona(lead))

  const allSelected = visibleLeads.length > 0 && visibleLeads.every(l => selectedLeads.has(l.id))
  const someSelected = visibleLeads.some(l => selectedLeads.has(l.id))

  const handleRowClick = (e: React.MouseEvent, lead: Lead) => {
    const target = e.target as HTMLElement
    if (target.closest('input[type="checkbox"]') || target.closest('button')) {
      return
    }
    onLeadClick(lead)
  }

  return (
    <div className="table-container">
      <table className="leads-table">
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
            <th>Role</th>
            <th>Company</th>
            <th>Activity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visibleLeads.map((lead) => (
            <tr key={lead.id} onClick={(e) => handleRowClick(e, lead)}>
              <td className="checkbox-col">
                <input 
                  type="checkbox" 
                  checked={selectedLeads.has(lead.id)}
                  onChange={(e) => {
                    e.stopPropagation()
                    onSelectLead(lead.id, e.target.checked)
                  }}
                />
              </td>
              <td className="name-col">
                <div className="table-lead-name">
                  <div className="table-lead-avatar-container">
                    <div className="table-lead-avatar">
                      {lead.profileImage ? (
                        <img src={lead.profileImage} alt={lead.name} className="table-lead-avatar-image" />
                      ) : (
                        <span>{lead.name.charAt(0)}</span>
                      )}
                    </div>
                    {lead.companyLogo && (
                      <div className="table-lead-company-logo">
                        <img src={lead.companyLogo} alt={lead.company} className="table-company-logo-image" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="lead-name-row-table">
                      <span>{lead.name}</span>
                      {lead.hasHubspot && (
                        <img src={hubspotIcon} alt="HubSpot" className="hubspot-icon" />
                      )}
                      {lead.hasConnection && <Icons.ArrowUpRight className="connection-icon" size={14} />}
                    </div>
                  </div>
                </div>
              </td>
              <td className="role-col">{lead.role || 'Sales'}</td>
              <td className="company-col">{lead.company}</td>
              <td className="activity-col">
                <div className="table-activity-content">
                  <Icons.Signal size={14} className="activity-signal-icon" />
                  <span>{lead.activity} · {lead.activityTime}</span>
                </div>
              </td>
              <td className="status-col">
                {lead.isNew && <span className="status-badge new">New</span>}
                {lead.hasConnection && <span className="status-badge connection">Connected</span>}
              </td>
              <td className="actions-col">
                <div className="table-actions" onClick={(e) => e.stopPropagation()}>
                  <button className="icon-button-small"><Icons.Phone size={14} /></button>
                  <button className="icon-button-small"><Icons.Mail size={14} /></button>
                  <button className="reach-out-button-small">
                    <Icons.ArrowUpRight size={14} />
                    <span>Reach out</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default MainContent
