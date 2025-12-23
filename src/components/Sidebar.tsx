import { useState } from 'react'
import './Sidebar.css'
import { Icons } from './Icons'
import logo from '../assets/logo.svg'

type Page = 'leads' | 'companies' | 'find-companies' | 'settings' | 'company'

interface SidebarProps {
  currentPage: Page
  onNavigate: (page: Page, generatingLeadsState?: { companyNames: string[] }, companyId?: string) => void
}

const Sidebar = ({ currentPage, onNavigate }: SidebarProps) => {
  const [settingsSection, setSettingsSection] = useState<string | null>(null)

  const handleNavClick = (e: React.MouseEvent, page: Page) => {
    e.preventDefault()
    onNavigate(page)
  }

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    onNavigate('leads' as Page)
  }

  // Settings menu view
  if (currentPage === ('settings' as Page)) {
    return (
      <div className="sidebar sidebar-settings">
        <div className="sidebar-header">
          <button className="back-button" onClick={handleBack}>
            <Icons.ArrowLeft size={20} />
            <span>Back</span>
          </button>
        </div>

        <nav className="settings-nav-menu">
          <a 
            href="#" 
            className={`settings-nav-item ${settingsSection === 'profile' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              setSettingsSection('profile')
            }}
          >
            <span className="nav-icon"><Icons.User size={18} /></span>
            <span>Profile</span>
          </a>
          <a 
            href="#" 
            className={`settings-nav-item ${settingsSection === 'notifications' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              setSettingsSection('notifications')
            }}
          >
            <span className="nav-icon"><Icons.Signal size={18} /></span>
            <span>Notifications</span>
          </a>
          <a 
            href="#" 
            className={`settings-nav-item ${settingsSection === 'preferences' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              setSettingsSection('preferences')
            }}
          >
            <span className="nav-icon"><Icons.Settings size={18} /></span>
            <span>Preferences</span>
          </a>
          <a 
            href="#" 
            className={`settings-nav-item ${settingsSection === 'integrations' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              setSettingsSection('integrations')
            }}
          >
            <span className="nav-icon"><Icons.Wifi size={18} /></span>
            <span>Integrations</span>
          </a>
          <a 
            href="#" 
            className={`settings-nav-item ${settingsSection === 'account' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              setSettingsSection('account')
            }}
          >
            <span className="nav-icon"><Icons.Users size={18} /></span>
            <span>Account</span>
          </a>
        </nav>

        <div className="user-section">
          <div className="user-avatar">MT</div>
          <div className="user-info">
            <div className="user-name">MyTraffic Demo</div>
          </div>
          <button className="user-settings"><Icons.Settings size={16} /></button>
        </div>
      </div>
    )
  }

  // Normal sidebar view
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <img src={logo} alt="Tamtam" className="logo-image" />
        </div>
        <button className="menu-button"><Icons.Menu size={20} /></button>
      </div>

      <div className="search-container">
        <input 
          type="text" 
          placeholder="Search for a company" 
          className="search-input"
        />
        <span className="search-icon"><Icons.Search size={16} /></span>
      </div>

      <nav className="nav-menu">
        <div className="nav-group" style={{ marginTop: '16px' }}>
          <a 
            href="#" 
            className={`nav-item ${currentPage === 'find-companies' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'find-companies')}
            style={{ marginBottom: '16px' }}
          >
            <span className="nav-icon"><Icons.Search size={18} /></span>
            <span>Find companies</span>
          </a>
          <a 
            href="#" 
            className={`nav-item ${currentPage === 'leads' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'leads')}
          >
            <span className="nav-icon"><Icons.Target size={18} /></span>
            <span>Leads</span>
          </a>
          <a 
            href="#" 
            className={`nav-item ${currentPage === 'companies' ? 'active' : ''}`}
            onClick={(e) => handleNavClick(e, 'companies')}
          >
            <span className="nav-icon"><Icons.Eye size={18} /></span>
            <span>Watchlist</span>
            <span className="badge">6</span>
          </a>
          <a href="#" className="nav-item">
            <span className="nav-icon"><Icons.Wifi size={18} /></span>
            <span>Key accounts</span>
            <span className="badge">6</span>
          </a>
        </div>
        
        <div className="nav-group" style={{ marginTop: '16px' }}>
          <a href="#" className="nav-item">
            <span className="nav-icon"><Icons.Calendar size={18} /></span>
            <span>Meeting prep</span>
          </a>
          <a href="#" className="nav-item">
            <span className="nav-icon"><Icons.People size={18} /></span>
            <span>Deal Intelligence</span>
          </a>
        </div>
      </nav>

      <div className="favorites-section">
        <div className="favorites-header">
          <span className="favorites-icon"><Icons.ChevronDown size={12} /></span>
          <span>Favorites</span>
        </div>
        <div className="favorites-list">
          <a href="#" className="favorite-item">
            <span className="favorite-icon" style={{ backgroundColor: '#ff4444', color: 'white' }}>A</span>
            <span>ICP France</span>
            <span className="badge">5</span>
          </a>
          <a href="#" className="favorite-item">
            <span className="favorite-icon"><Icons.Grid size={12} /></span>
            <span>Q1 Pipeline</span>
            <span className="badge">10</span>
          </a>
        </div>
      </div>

      <div className="settings-section">
        <a 
          href="#" 
          className={`settings-item ${currentPage === 'settings' ? 'active' : ''}`}
          onClick={(e) => handleNavClick(e, 'settings')}
        >
          <span className="nav-icon"><Icons.Settings size={18} /></span>
          <span>Settings</span>
        </a>
        <div className="invite-section">
          <div className="invite-text">Invite your colleagues</div>
          <div className="invite-subtext">Unlock your team's power</div>
        </div>
      </div>

      <div className="user-section">
        <div className="user-avatar">MT</div>
        <div className="user-info">
          <div className="user-name">MyTraffic Demo</div>
        </div>
        <button className="user-settings"><Icons.Settings size={16} /></button>
      </div>
    </div>
  )
}

export default Sidebar
