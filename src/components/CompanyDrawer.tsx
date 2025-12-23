import './CompanyDrawer.css'
import { Icons } from './Icons'

interface Company {
  id: string
  name: string
  industry: string
  image?: string
  icon?: string
  iconColor?: string
  description?: string
  website?: string
  revenue?: string
  employees?: string
  location?: string
  contacts?: number
  icpFit?: 'Strong' | 'Low' | 'Medium'
}

interface CompanyDrawerProps {
  company: Company | null
  isOpen: boolean
  onClose: () => void
  onOpenCompanyPage?: () => void
  onTrackCompany?: () => void
  onAddToKeyAccounts?: () => void
}

const CompanyDrawer = ({ company, isOpen, onClose, onOpenCompanyPage, onTrackCompany, onAddToKeyAccounts }: CompanyDrawerProps) => {
  if (!isOpen || !company) return null

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer company-drawer">
        <button className="drawer-close" onClick={onClose}><Icons.X size={24} /></button>
        
        <div className="drawer-header">
          <div className="drawer-company-icon" style={{ backgroundColor: company.iconColor }}>
            {company.image ? (
              <img
                src={company.image}
                alt={company.name}
                className="drawer-company-icon-image"
              />
            ) : (
              company.icon || company.name.charAt(0)
            )}
          </div>
          <h2 className="drawer-name">{company.name}</h2>
          <p className="drawer-role">{company.industry}</p>
        </div>

        {company.description && (
          <div className="drawer-section">
            <p className="company-description">{company.description}</p>
          </div>
        )}

        {(onTrackCompany || onAddToKeyAccounts || onOpenCompanyPage) && (
          <div className="drawer-section">
            <div className="drawer-actions-row">
              {onTrackCompany && (
                <button className="drawer-action-button" onClick={onTrackCompany}>
                  <Icons.Star size={16} />
                  <span>Track company</span>
                </button>
              )}
              {onAddToKeyAccounts && (
                <button className="drawer-action-button" onClick={onAddToKeyAccounts}>
                  <Icons.Target size={16} />
                  <span>Add to key accounts</span>
                </button>
              )}
              {onOpenCompanyPage && (
                <button className="drawer-action-button primary" onClick={onOpenCompanyPage}>
                  <Icons.ArrowUpRight size={16} />
                  <span>Open company page</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="drawer-section">
          <div className="company-info-cards">
            {company.website && (
              <div className="info-card">
                <div className="info-icon"><Icons.Globe size={20} /></div>
                <div className="info-content">
                  <div className="info-label">Website</div>
                  <div className="info-value">{company.website}</div>
                </div>
              </div>
            )}
            {company.revenue && (
              <div className="info-card">
                <div className="info-icon"><Icons.Dollar size={20} /></div>
                <div className="info-content">
                  <div className="info-label">Revenue</div>
                  <div className="info-value">{company.revenue}</div>
                </div>
              </div>
            )}
            {company.employees && (
              <div className="info-card">
                <div className="info-icon"><Icons.Users size={20} /></div>
                <div className="info-content">
                  <div className="info-label">Employees</div>
                  <div className="info-value">{company.employees}</div>
                </div>
              </div>
            )}
            {company.location && (
              <div className="info-card">
                <div className="info-icon"><Icons.MapPin size={20} /></div>
                <div className="info-content">
                  <div className="info-label">Location</div>
                  <div className="info-value">{company.location}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {company.contacts !== undefined && (
          <div className="drawer-section">
            <div className="stat-row">
              <span className="stat-label">Contacts</span>
              <span className="stat-value">{company.contacts}</span>
            </div>
            {company.icpFit && (
              <div className="stat-row">
                <span className="stat-label">ICP Fit</span>
                <span className={`stat-value icp-fit-${company.icpFit.toLowerCase()}`}>
                  {company.icpFit}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="drawer-section">
          <h3 className="drawer-section-title">Recent Activity</h3>
          <div className="activity-list">
            <div className="activity-item">
              <span className="activity-dot"></span>
              <span>Company profile updated</span>
              <span className="activity-time">2 days ago</span>
            </div>
            <div className="activity-item">
              <span className="activity-dot"></span>
              <span>New contacts added</span>
              <span className="activity-time">5 days ago</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default CompanyDrawer
