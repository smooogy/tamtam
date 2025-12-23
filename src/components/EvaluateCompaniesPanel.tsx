import { useState } from 'react'
import './EvaluateCompaniesPanel.css'
import { Icons } from './Icons'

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

interface EvaluateCompaniesPanelProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  onRunEvaluation: (config: EvaluationConfig) => void
}

const fakeICPs = [
  { name: 'Enterprise SaaS', tier: 'Tier 1' },
  { name: 'Mid-Market Retail', tier: 'Tier 2' },
  { name: 'SMB E-commerce', tier: 'Tier 3' },
]

const EvaluateCompaniesPanel = ({
  isOpen,
  onClose,
  selectedCount,
  onRunEvaluation
}: EvaluateCompaniesPanelProps) => {
  const [config, setConfig] = useState<EvaluationConfig>({
    icpFit: {
      enabled: true,
      icpName: 'Enterprise SaaS',
      icpTier: 'Tier 1'
    },
    salesReadiness: {
      enabled: true,
      signals: {
        companySize: true,
        outboundMaturity: true,
        hiringFunding: true,
        websiteActivity: true,
        linkedinActivity: false,
        techStack: false
      }
    },
    customQuestions: {
      enabled: false,
      questions: []
    }
  })

  const [showIcpSelector, setShowIcpSelector] = useState(false)
  const [showIcpCriteria, setShowIcpCriteria] = useState(false)
  const [showSalesCustomize, setShowSalesCustomize] = useState(false)

  if (!isOpen) return null

  const getEnabledSignalsCount = () => {
    return Object.values(config.salesReadiness.signals).filter(Boolean).length
  }

  const getTotalChecks = () => {
    let count = 0
    if (config.icpFit.enabled) count += 1
    if (config.salesReadiness.enabled) count += getEnabledSignalsCount()
    if (config.customQuestions.enabled) count += config.customQuestions.questions.length
    return count
  }

  const handleRun = () => {
    const totalChecks = getTotalChecks()
    if (totalChecks === 0) return
    onRunEvaluation(config)
  }

  const handleAddCustomQuestion = () => {
    setConfig(prev => ({
      ...prev,
      customQuestions: {
        enabled: true,
        questions: [
          ...prev.customQuestions.questions,
          { id: Date.now().toString(), text: '', saveAsReusable: false }
        ]
      }
    }))
  }

  const handleUpdateCustomQuestion = (id: string, text: string) => {
    setConfig(prev => ({
      ...prev,
      customQuestions: {
        ...prev.customQuestions,
        questions: prev.customQuestions.questions.map(q =>
          q.id === id ? { ...q, text } : q
        )
      }
    }))
  }

  const handleDeleteCustomQuestion = (id: string) => {
    setConfig(prev => ({
      ...prev,
      customQuestions: {
        ...prev.customQuestions,
        questions: prev.customQuestions.questions.filter(q => q.id !== id),
        enabled: prev.customQuestions.questions.length > 1
      }
    }))
  }

  const handleToggleSignal = (signalKey: keyof typeof config.salesReadiness.signals) => {
    setConfig(prev => ({
      ...prev,
      salesReadiness: {
        ...prev.salesReadiness,
        signals: {
          ...prev.salesReadiness.signals,
          [signalKey]: !prev.salesReadiness.signals[signalKey]
        }
      }
    }))
  }

  const handleResetSignals = () => {
    setConfig(prev => ({
      ...prev,
      salesReadiness: {
        ...prev.salesReadiness,
        signals: {
          companySize: true,
          outboundMaturity: true,
          hiringFunding: true,
          websiteActivity: true,
          linkedinActivity: false,
          techStack: false
        }
      }
    }))
  }

  const totalChecks = getTotalChecks()
  const enabledSignalsCount = getEnabledSignalsCount()

  return (
    <>
      <div className="evaluate-panel-overlay" onClick={onClose} />
      <div className="evaluate-panel">
        <div className="evaluate-panel-header">
          <button className="evaluate-panel-close" onClick={onClose}>
            <Icons.X size={20} />
          </button>
          <h2 className="evaluate-panel-title">Evaluate companies</h2>
          <p className="evaluate-panel-subtitle">
            Understand how these companies match your sales criteria
          </p>
          <p className="evaluate-panel-meta">{selectedCount} {selectedCount === 1 ? 'company' : 'companies'} selected</p>
        </div>

        <div className="evaluate-panel-content">
          <div className="evaluate-section">
            <h3 className="evaluate-section-title">Evaluate these companies on…</h3>
            
            <div className="evaluate-options">
              {/* ICP Fit Block */}
              <div className={`evaluate-block ${config.icpFit.enabled ? 'enabled' : ''}`}>
                <label className="evaluate-block-header">
                  <input
                    type="checkbox"
                    checked={config.icpFit.enabled}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      icpFit: { ...prev.icpFit, enabled: e.target.checked }
                    }))}
                  />
                  <div className="evaluate-block-content">
                    <div className="evaluate-block-title-row">
                      <span className="evaluate-option-title">ICP fit</span>
                      {config.icpFit.enabled && (
                        <span className="evaluate-option-meta">{config.icpFit.icpName} · {config.icpFit.icpTier}</span>
                      )}
                    </div>
                    <p className="evaluate-option-description">
                      Uses your saved ICP criteria to assess company fit.
                    </p>
                    {config.icpFit.enabled && (
                      <div className="evaluate-block-actions">
                        <button
                          className="evaluate-action-link"
                          onClick={() => setShowIcpCriteria(true)}
                        >
                          View criteria
                        </button>
                        <span className="evaluate-action-separator">·</span>
                        <button
                          className="evaluate-action-link"
                          onClick={() => setShowIcpSelector(true)}
                        >
                          Change ICP
                        </button>
                      </div>
                    )}
                  </div>
                </label>
              </div>

              {/* Sales Readiness Block */}
              <div className={`evaluate-block ${config.salesReadiness.enabled ? 'enabled' : ''}`}>
                <label className="evaluate-block-header">
                  <input
                    type="checkbox"
                    checked={config.salesReadiness.enabled}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      salesReadiness: { ...prev.salesReadiness, enabled: e.target.checked }
                    }))}
                  />
                  <div className="evaluate-block-content">
                    <div className="evaluate-block-title-row">
                      <span className="evaluate-option-title">Sales readiness & signals</span>
                      {config.salesReadiness.enabled && (
                        <span className="evaluate-option-meta">Included signals ({enabledSignalsCount})</span>
                      )}
                    </div>
                    <p className="evaluate-option-description">
                      Revenue, company size, outbound maturity, recent activity.
                    </p>
                    {config.salesReadiness.enabled && (
                      <div className="evaluate-block-actions">
                        <button
                          className="evaluate-action-link"
                          onClick={() => setShowSalesCustomize(!showSalesCustomize)}
                        >
                          {showSalesCustomize ? 'Hide' : 'Customize'} signals
                        </button>
                      </div>
                    )}
                  </div>
                </label>
                {config.salesReadiness.enabled && showSalesCustomize && (
                  <div className="evaluate-signals-panel">
                    <div className="evaluate-signals-list">
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.companySize}
                          onChange={() => handleToggleSignal('companySize')}
                        />
                        <span>Company size & revenue</span>
                      </label>
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.outboundMaturity}
                          onChange={() => handleToggleSignal('outboundMaturity')}
                        />
                        <span>Outbound maturity</span>
                      </label>
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.hiringFunding}
                          onChange={() => handleToggleSignal('hiringFunding')}
                        />
                        <span>Hiring / funding signals</span>
                      </label>
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.websiteActivity}
                          onChange={() => handleToggleSignal('websiteActivity')}
                        />
                        <span>Website activity</span>
                      </label>
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.linkedinActivity}
                          onChange={() => handleToggleSignal('linkedinActivity')}
                        />
                        <span>LinkedIn activity</span>
                      </label>
                      <label className="evaluate-signal-item">
                        <input
                          type="checkbox"
                          checked={config.salesReadiness.signals.techStack}
                          onChange={() => handleToggleSignal('techStack')}
                        />
                        <span>Tech stack hints</span>
                      </label>
                    </div>
                    <button className="evaluate-reset-signals" onClick={handleResetSignals}>
                      Reset to standard
                    </button>
                  </div>
                )}
              </div>

              {/* Custom Questions Block */}
              <div className={`evaluate-block ${config.customQuestions.enabled ? 'enabled' : ''}`}>
                {!config.customQuestions.enabled ? (
                  <button
                    className="evaluate-add-custom-cta"
                    onClick={() => setConfig(prev => ({
                      ...prev,
                      customQuestions: {
                        enabled: true,
                        questions: [{ id: Date.now().toString(), text: '', saveAsReusable: false }]
                      }
                    }))}
                  >
                    <Icons.Plus size={16} />
                    <span>Add a custom question</span>
                  </button>
                ) : (
                  <>
                    <label className="evaluate-block-header">
                      <input
                        type="checkbox"
                        checked={config.customQuestions.enabled}
                        onChange={(e) => setConfig(prev => ({
                          ...prev,
                          customQuestions: { ...prev.customQuestions, enabled: e.target.checked }
                        }))}
                      />
                      <span className="evaluate-option-title">Custom questions</span>
                    </label>
                    <div className="evaluate-custom-questions-list">
                      {config.customQuestions.questions.map((question, index) => (
                        <div key={question.id} className="evaluate-custom-question-item">
                          <div className="evaluate-custom-question-header">
                            <span className="evaluate-custom-question-number">Q{index + 1}</span>
                            <button
                              className="evaluate-delete-question"
                              onClick={() => handleDeleteCustomQuestion(question.id)}
                            >
                              <Icons.X size={14} />
                            </button>
                          </div>
                          <textarea
                            className="evaluate-custom-input"
                            placeholder="e.g. Do these companies sell to enterprise customers?"
                            value={question.text}
                            onChange={(e) => handleUpdateCustomQuestion(question.id, e.target.value)}
                            rows={2}
                          />
                          <label className="evaluate-save-reusable">
                            <input
                              type="checkbox"
                              checked={question.saveAsReusable}
                              onChange={(e) => setConfig(prev => ({
                                ...prev,
                                customQuestions: {
                                  ...prev.customQuestions,
                                  questions: prev.customQuestions.questions.map(q =>
                                    q.id === question.id ? { ...q, saveAsReusable: e.target.checked } : q
                                  )
                                }
                              }))}
                            />
                            <span>Save as reusable criterion</span>
                          </label>
                        </div>
                      ))}
                    </div>
                    <button className="evaluate-add-question-btn" onClick={handleAddCustomQuestion}>
                      <Icons.Plus size={14} />
                      <span>Add another question</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Dynamic Summary */}
          <div className={`evaluate-summary-block ${totalChecks === 0 ? 'warning' : ''}`}>
            <h4 className="evaluate-info-title">What will be evaluated</h4>
            {totalChecks === 0 ? (
              <p className="evaluate-summary-warning">Please enable at least one evaluation criteria</p>
            ) : (
              <ul className="evaluate-summary-list">
                {config.icpFit.enabled && (
                  <li>ICP fit ({config.icpFit.icpName} · {config.icpFit.icpTier})</li>
                )}
                {config.salesReadiness.enabled && (
                  <li>Sales readiness signals ({enabledSignalsCount} selected)</li>
                )}
                {config.customQuestions.enabled && config.customQuestions.questions.length > 0 && (
                  <li>Custom questions ({config.customQuestions.questions.length})</li>
                )}
              </ul>
            )}
          </div>
        </div>

        <div className="evaluate-panel-footer">
          <p className="evaluate-panel-microcopy">This may take a few seconds depending on scope</p>
          <div className="evaluate-panel-actions">
            <button className="evaluate-button secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="evaluate-button primary"
              onClick={handleRun}
              disabled={totalChecks === 0}
            >
              Evaluate companies ({totalChecks} {totalChecks === 1 ? 'check' : 'checks'})
            </button>
          </div>
        </div>
      </div>

      {/* ICP Criteria Dialog */}
      {showIcpCriteria && (
        <div className="evaluate-dialog-overlay" onClick={() => setShowIcpCriteria(false)}>
          <div className="evaluate-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="evaluate-dialog-header">
              <h3>ICP Criteria: {config.icpFit.icpName} · {config.icpFit.icpTier}</h3>
              <button onClick={() => setShowIcpCriteria(false)}>
                <Icons.X size={20} />
              </button>
            </div>
            <div className="evaluate-dialog-content">
              <p>Company size: 200-5000 employees</p>
              <p>Revenue range: $10M - $500M</p>
              <p>Industry: SaaS, Technology</p>
              <p>Geography: North America, Europe</p>
              <p>Tech stack indicators: Cloud-first, Modern stack</p>
            </div>
          </div>
        </div>
      )}

      {/* ICP Selector Dialog */}
      {showIcpSelector && (
        <div className="evaluate-dialog-overlay" onClick={() => setShowIcpSelector(false)}>
          <div className="evaluate-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="evaluate-dialog-header">
              <h3>Select ICP</h3>
              <button onClick={() => setShowIcpSelector(false)}>
                <Icons.X size={20} />
              </button>
            </div>
            <div className="evaluate-dialog-content">
              <div className="evaluate-icp-list">
                {fakeICPs.map((icp) => (
                  <button
                    key={icp.name}
                    className={`evaluate-icp-item ${config.icpFit.icpName === icp.name ? 'selected' : ''}`}
                    onClick={() => {
                      setConfig(prev => ({
                        ...prev,
                        icpFit: { ...prev.icpFit, icpName: icp.name, icpTier: icp.tier }
                      }))
                      setShowIcpSelector(false)
                    }}
                  >
                    <span>{icp.name} · {icp.tier}</span>
                    {config.icpFit.icpName === icp.name && <Icons.Check size={16} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default EvaluateCompaniesPanel
