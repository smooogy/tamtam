import './Drawer.css'
import { Icons } from './Icons'

interface Lead {
  id: string
  name: string
  company: string
  activity: string
  activityTime: string
  isNew?: boolean
  hasConnection?: boolean
  role?: string
  phone?: string
  email?: string
  fitScore?: number
  fitDescription?: string
  profileImage?: string
  companyLogo?: string
  backgroundInfo?: {
    experience?: Array<{
      title: string
      company: string
      duration: string
      location?: string
    }>
    companyInfo?: {
      sales?: number
      clients?: string
      outbound?: string
      performance?: string[]
      market?: string
    }
  }
  icebreakers?: Array<{
    type: 'activity' | 'achievement' | 'interest' | 'news'
    title: string
    description: string
    icon?: React.ReactNode
  }>
}

interface DrawerProps {
  lead: Lead | null
  isOpen: boolean
  onClose: () => void
}

const Drawer = ({ lead, isOpen, onClose }: DrawerProps) => {
  if (!isOpen || !lead) return null

  const defaultRole = lead.role || 'Sales'
  const defaultPhone = lead.phone || '+33 8 77 33 33'
  const defaultEmail = lead.email || `${lead.name.toLowerCase()}.g@gmail.com`
  const fitScore = lead.fitScore || 80
  const fitDescription = lead.fitDescription || 'A large European retailer undergoing channel modernization. Potential opportunities in CRM and Ops.'
  
  // Default background information
  const backgroundInfo = lead.backgroundInfo || {
    experience: [
      {
        title: defaultRole,
        company: lead.company,
        duration: '2 years',
        location: 'Paris, France'
      }
    ],
    companyInfo: {
      sales: 67,
      clients: 'No data available on most prestigious client references.',
      outbound: 'Company lists job postings for B2B Sales Agents that include generating additional business value through outbound calls.',
      performance: [
        'Platform saw a 73% rise in sign-ups in Q1 2023',
        'Digital retail media ad revenue in Europe was $15 million U.S. in 2023'
      ],
      market: 'Focuses on SMBs rather than mid-market or enterprise customers.'
    }
  }
  
  // Default icebreakers
  const icebreakers = lead.icebreakers || [
    {
      type: 'activity' as const,
      title: 'Recent Activity',
      description: lead.activity + ' · ' + lead.activityTime,
      icon: <Icons.Signal size={16} />
    },
    {
      type: 'achievement' as const,
      title: 'Company Growth',
      description: 'Their platform saw significant growth in Q1 2023 with a 73% rise in sign-ups.',
      icon: <Icons.BarChart size={16} />
    },
    {
      type: 'news' as const,
      title: 'Industry News',
      description: 'Recent expansion in the European market with strong digital retail media performance.',
      icon: <Icons.Wifi size={16} />
    }
  ]

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <button className="drawer-close" onClick={onClose}><Icons.X size={24} /></button>
        
        <div className="drawer-header">
          <div className="drawer-avatar-container">
            <div className="drawer-avatar">
              {lead.profileImage ? (
                <img src={lead.profileImage} alt={lead.name} className="drawer-avatar-image" />
              ) : (
                <span>{lead.name.charAt(0)}</span>
              )}
            </div>
            {lead.companyLogo && (
              <div className="drawer-company-logo">
                <img src={lead.companyLogo} alt={lead.company} className="drawer-company-logo-image" />
              </div>
            )}
          </div>
          <h2 className="drawer-name">{lead.name}</h2>
          <p className="drawer-role">{defaultRole} at {lead.company}</p>
          <div className="drawer-location">
            <Icons.MapPin size={14} />
            <span>Paris, France</span>
          </div>
        </div>

        <div className="drawer-section">
          <div className="fit-score-container">
            <div className="fit-score-circle">
              <svg className="fit-score-svg" viewBox="0 0 100 100">
                <circle
                  className="fit-score-bg"
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#e5e5e5"
                  strokeWidth="8"
                />
                <circle
                  className="fit-score-progress"
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - fitScore / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="fit-score-text">{fitScore}%</div>
            </div>
            <div className="fit-score-info">
              <h3 className="fit-score-label">Fit score</h3>
              <p className="fit-score-description">{fitDescription}</p>
            </div>
          </div>
        </div>

        <div className="drawer-section">
          <div className="contact-cards">
            <div className="contact-card">
              <div className="contact-icon"><Icons.Phone size={20} /></div>
              <div className="contact-info">
                <div className="contact-label">Phone</div>
                <div className="contact-value">{defaultPhone}</div>
              </div>
            </div>
            <div className="contact-card">
              <div className="contact-icon"><Icons.Mail size={20} /></div>
              <div className="contact-info">
                <div className="contact-label">Email</div>
                <div className="contact-value">{defaultEmail}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="drawer-section">
          <div className="section-header-with-icon">
            <Icons.User size={18} />
            <h3 className="drawer-section-title">Background Information</h3>
          </div>
          
          {backgroundInfo.experience && backgroundInfo.experience.length > 0 && (
            <div className="info-subsection">
              <h4 className="info-subsection-title">Experience</h4>
              <div className="experience-timeline">
                {backgroundInfo.experience.map((exp, idx) => (
                  <div key={idx} className="experience-item">
                    <div className="experience-timeline-line"></div>
                    <div className="experience-content">
                      <div className="experience-header">
                        <div className="experience-company-logo">
                          {lead.companyLogo ? (
                            <img src={lead.companyLogo} alt={exp.company} className="experience-logo-image" />
                          ) : (
                            <div className="experience-logo-placeholder">{exp.company.charAt(0)}</div>
                          )}
                        </div>
                        <div className="experience-details">
                          <div className="experience-title">{exp.title}</div>
                          <div className="experience-company">{exp.company}</div>
                          <div className="experience-meta">
                            <span className="experience-duration">{exp.duration}</span>
                            {exp.location && (
                              <>
                                <span className="experience-separator">·</span>
                                <span className="experience-location">
                                  <Icons.MapPin size={12} />
                                  {exp.location}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {backgroundInfo.companyInfo && (
            <div className="info-subsection">
              <h4 className="info-subsection-title">Company Insights</h4>
              <div className="company-insights-grid">
                {backgroundInfo.companyInfo.sales && (
                  <div className="insight-card">
                    <div className="insight-header">
                      <span className="insight-label">Sales</span>
                      <Icons.Info size={14} className="insight-info-icon" />
                    </div>
                    <div className="insight-value">{backgroundInfo.companyInfo.sales}</div>
                  </div>
                )}
                
                {backgroundInfo.companyInfo.clients && (
                  <div className="insight-card full-width">
                    <div className="insight-header">
                      <span className="insight-label">Clients</span>
                    </div>
                    <div className="insight-text">{backgroundInfo.companyInfo.clients}</div>
                  </div>
                )}
                
                {backgroundInfo.companyInfo.outbound && (
                  <div className="insight-card full-width">
                    <div className="insight-header">
                      <span className="insight-label">Outbound & Cold-Calling</span>
                      <Icons.Info size={14} className="insight-info-icon" />
                    </div>
                    <div className="insight-text">{backgroundInfo.companyInfo.outbound}</div>
                  </div>
                )}
                
                {backgroundInfo.companyInfo.performance && backgroundInfo.companyInfo.performance.length > 0 && (
                  <div className="insight-card full-width">
                    <div className="insight-header">
                      <span className="insight-label">Sales Team Performance</span>
                      <Icons.Info size={14} className="insight-info-icon" />
                    </div>
                    <ul className="insight-list">
                      {backgroundInfo.companyInfo.performance.map((perf, idx) => (
                        <li key={idx} className="insight-list-item">{perf}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {backgroundInfo.companyInfo.market && (
                  <div className="insight-card full-width">
                    <div className="insight-header">
                      <span className="insight-label">Market Focus</span>
                      <Icons.Info size={14} className="insight-info-icon" />
                    </div>
                    <div className="insight-text">{backgroundInfo.companyInfo.market}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="drawer-section">
          <div className="section-header-with-icon">
            <Icons.Sparkles size={18} />
            <h3 className="drawer-section-title">Icebreakers</h3>
          </div>
          <div className="icebreakers-grid">
            {icebreakers.map((icebreaker, idx) => (
              <div key={idx} className="icebreaker-card">
                <div className="icebreaker-icon-wrapper">
                  {icebreaker.icon || <Icons.Sparkles size={16} />}
                </div>
                <div className="icebreaker-content">
                  <div className="icebreaker-title">{icebreaker.title}</div>
                  <div className="icebreaker-description">{icebreaker.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default Drawer
