import { useState } from 'react'
import './Settings.css'
import './MainContent.css'
import { Icons } from './Icons'

const Settings = () => {
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    sms: false
  })


  return (
    <div className="main-content settings-page">
      <div className="content-wrapper">
        <div className="content-header">
          <div className="header-left">
            <h1 className="page-title">Settings</h1>
            <p className="page-subtitle">Manage your account and preferences</p>
          </div>
        </div>

        <div className="settings-content">
          {/* Profile Section */}
          <div className="settings-section">
            <h2 className="settings-section-title">Profile</h2>
            <div className="settings-card">
              <div className="settings-field">
                <label className="settings-label">Name</label>
                <input 
                  type="text" 
                  className="settings-input" 
                  defaultValue="MyTraffic Demo"
                />
              </div>
              <div className="settings-field">
                <label className="settings-label">Email</label>
                <input 
                  type="email" 
                  className="settings-input" 
                  defaultValue="demo@mytraffic.com"
                />
              </div>
              <div className="settings-field">
                <label className="settings-label">Company</label>
                <input 
                  type="text" 
                  className="settings-input" 
                  defaultValue="MyTraffic"
                />
              </div>
              <button className="settings-button primary">
                Save changes
              </button>
            </div>
          </div>

          {/* Notifications Section */}
          <div className="settings-section">
            <h2 className="settings-section-title">Notifications</h2>
            <div className="settings-card">
              <div className="settings-toggle-field">
                <div className="settings-toggle-info">
                  <label className="settings-label">Email notifications</label>
                  <p className="settings-description">Receive email updates about your leads and companies</p>
                </div>
                <label className="settings-switch">
                  <input
                    type="checkbox"
                    checked={notifications.email}
                    onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                  />
                  <span className="settings-slider"></span>
                </label>
              </div>
              <div className="settings-toggle-field">
                <div className="settings-toggle-info">
                  <label className="settings-label">Push notifications</label>
                  <p className="settings-description">Get real-time updates in your browser</p>
                </div>
                <label className="settings-switch">
                  <input
                    type="checkbox"
                    checked={notifications.push}
                    onChange={(e) => setNotifications({ ...notifications, push: e.target.checked })}
                  />
                  <span className="settings-slider"></span>
                </label>
              </div>
              <div className="settings-toggle-field">
                <div className="settings-toggle-info">
                  <label className="settings-label">SMS notifications</label>
                  <p className="settings-description">Receive text messages for urgent updates</p>
                </div>
                <label className="settings-switch">
                  <input
                    type="checkbox"
                    checked={notifications.sms}
                    onChange={(e) => setNotifications({ ...notifications, sms: e.target.checked })}
                  />
                  <span className="settings-slider"></span>
                </label>
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="settings-section">
            <h2 className="settings-section-title">Preferences</h2>
            <div className="settings-card">
              <div className="settings-field">
                <label className="settings-label">Language</label>
                <select className="settings-select">
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                  <option value="es">Español</option>
                </select>
              </div>
              <div className="settings-field">
                <label className="settings-label">Timezone</label>
                <select className="settings-select">
                  <option value="UTC">UTC</option>
                  <option value="EST">Eastern Time (EST)</option>
                  <option value="PST">Pacific Time (PST)</option>
                  <option value="CET">Central European Time (CET)</option>
                </select>
              </div>
              <div className="settings-field">
                <label className="settings-label">Date format</label>
                <select className="settings-select">
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>

          {/* Integrations Section */}
          <div className="settings-section">
            <h2 className="settings-section-title">Integrations</h2>
            <div className="settings-card">
              <div className="integration-item">
                <div className="integration-info">
                  <div className="integration-icon">
                    <Icons.Wifi size={20} />
                  </div>
                  <div>
                    <div className="integration-name">HubSpot</div>
                    <div className="integration-status">Connected</div>
                  </div>
                </div>
                <button className="settings-button secondary">Disconnect</button>
              </div>
              <div className="integration-item">
                <div className="integration-info">
                  <div className="integration-icon">
                    <Icons.Building size={20} />
                  </div>
                  <div>
                    <div className="integration-name">Salesforce</div>
                    <div className="integration-status">Not connected</div>
                  </div>
                </div>
                <button className="settings-button primary">Connect</button>
              </div>
            </div>
          </div>

          {/* Account Section */}
          <div className="settings-section">
            <h2 className="settings-section-title">Account</h2>
            <div className="settings-card">
              <div className="settings-field">
                <label className="settings-label">Plan</label>
                <div className="settings-plan-info">
                  <span className="settings-plan-name">Professional</span>
                  <button className="settings-button secondary">Upgrade</button>
                </div>
              </div>
              <div className="settings-field">
                <label className="settings-label">Billing</label>
                <button className="settings-button secondary">Manage billing</button>
              </div>
              <div className="settings-danger-zone">
                <h3 className="settings-danger-title">Danger Zone</h3>
                <button className="settings-button danger">Delete account</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

