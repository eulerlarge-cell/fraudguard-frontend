import { useState } from 'react'
import client from '../api/client'

const SCENARIOS = {
  velocity: {
    userId: 'user_vel_test', amount: 100,
    merchant: 'Shell', location: '6.5244,3.3792',
  },
  daily: {
    userId: 'user_big_spender', amount: 10001,
    merchant: 'Rolex Store', location: '6.5244,3.3792',
  },
  geo: {
    userId: 'user_traveller', amount: 250,
    merchant: 'Amazon', location: '40.7128,-74.0060',
  },
}

export default function LiveAnalyser() {
  const [form, setForm] = useState({
    transactionId: 'txn_test_001',
    userId: 'user_0001',
    amount: '500',
    merchant: 'Amazon',
    location: '6.5244,3.3792',
    timestamp: new Date().toISOString(),
  })
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(false)

  function set(key, val) {
    setForm(f => ({ ...f, [key]: val }))
  }

  function loadScenario(type) {
    const s = SCENARIOS[type]
    setForm({
      transactionId: `txn_${type}_${Date.now()}`,
      userId:    s.userId,
      amount:    String(s.amount),
      merchant:  s.merchant,
      location:  s.location,
      timestamp: new Date().toISOString(),
    })
    setResult(null)
  }

  async function analyse() {
    setLoading(true)
    try {
      // Parse location string into lat/lng numbers
      const locationParts = form.location.split(',')
      const latitude  = parseFloat(locationParts[0])
      const longitude = parseFloat(locationParts[1])

      const body = {
        transactionId: form.transactionId,
        userId:        form.userId,
        amount:        parseFloat(form.amount),
        timestamp:     form.timestamp,
        merchant:      form.merchant,
        location:      form.location,
        latitude,
        longitude,
      }

      const r = await client.post('/fraud/analyse', body)
      setResult(r)
      // Auto-increment txn ID for next run
      set('transactionId', `txn_${Date.now()}`)
      set('timestamp', new Date().toISOString())
    } catch (e) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  const metaItems = result ? [
    { key: 'Risk Score', val: (result.riskScore || 0).toFixed(2) },
    { key: 'Reasons',    val: result.reasons?.join(', ') || 'None' },
    result.metadata?.velocityCount   && { key: 'Velocity Count', val: result.metadata.velocityCount },
    result.metadata?.dailyTotal      && { key: 'Daily Total',    val: `$${parseFloat(result.metadata.dailyTotal).toLocaleString()}` },
    result.metadata?.distanceKm      && { key: 'Distance',       val: `${result.metadata.distanceKm} km` },
    result.metadata?.timeDiffSeconds && { key: 'Time Diff',      val: `${result.metadata.timeDiffSeconds}s` },
    result.metadata?.prevLocation    && { key: 'Prev Location',  val: result.metadata.prevLocation },
  ].filter(Boolean) : []

  return (
    <div className="page-wrap">
      <div className="card">
        <div className="card-title"><span className="accent">⚡</span> Real-time Single Transaction Fraud Check</div>

        <div className="form-grid">
          {[
            { label: 'Transaction ID',     key: 'transactionId' },
            { label: 'User ID',            key: 'userId'        },
            { label: 'Amount ($)',         key: 'amount',   type: 'number' },
            { label: 'Merchant',           key: 'merchant'      },
            { label: 'Location (lat,lng)', key: 'location', placeholder: '6.5244,3.3792' },
            { label: 'Timestamp (ISO)',    key: 'timestamp' },
          ].map(f => (
            <div className="form-group" key={f.key}>
              <label>{f.label}</label>
              <input
                className="input"
                type={f.type || 'text'}
                placeholder={f.placeholder || ''}
                value={form[f.key]}
                onChange={e => set(f.key, e.target.value)}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={analyse} disabled={loading}>
            {loading ? <><span className="spinner"/>Analysing...</> : '⚡ Analyse Transaction'}
          </button>
          <button className="btn btn-ghost" onClick={() => loadScenario('velocity')}>Velocity Scenario</button>
          <button className="btn btn-ghost" onClick={() => loadScenario('daily')}>Daily Limit Scenario</button>
          <button className="btn btn-ghost" onClick={() => loadScenario('geo')}>Geo Scenario</button>
        </div>

        {result && (
          <div className={`result-box ${result.isFraud ? 'fraud' : 'clean'}`}>
            <div className="result-header">
              <div className="result-icon">{result.isFraud ? '🚨' : '✅'}</div>
              <div>
                <div className="result-title">
                  {result.isFraud ? 'FRAUD DETECTED' : 'TRANSACTION CLEAN'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted2)', fontFamily: 'var(--mono)', marginTop: 2 }}>
                  {form.transactionId} · {form.userId}
                </div>
              </div>
            </div>
            <div className="result-meta">
              {metaItems.map(m => (
                <div className="meta-item" key={m.key}>
                  <div className="meta-key">{m.key}</div>
                  <div className="meta-val">{m.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
