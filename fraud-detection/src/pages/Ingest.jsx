import { useState } from 'react'
import client from '../api/client'

function IngestResult({ data }) {
  if (!data) return null
  return (
    <div className="ingest-grid">
      <div className="ingest-stat">
        <div className="ingest-num" style={{ color: 'var(--accent)' }}>
          {data.processed}
        </div>
        <div className="ingest-lbl">Processed</div>
      </div>

      <div className="ingest-stat">
        <div className="ingest-num" style={{ color: 'var(--danger)' }}>
          {data.flagged}
        </div>
        <div className="ingest-lbl">Flagged</div>
      </div>

      <div className="ingest-stat">
        <div className="ingest-num" style={{ color: 'var(--warn)' }}>
          {data.errors}
        </div>
        <div className="ingest-lbl">Errors</div>
      </div>

      <div className="ingest-stat">
        <div className="ingest-num" style={{ color: 'var(--blue)' }}>
          {data.durationMs}ms
        </div>
        <div className="ingest-lbl">Duration</div>
      </div>
    </div>
  )
}

export default function Ingest() {
  const [count, setCount] = useState('5000')
  const [filename, setFilename] = useState('sample.json')

  const [batchJson, setBatchJson] = useState(`[
  {
    "transactionId": "txn_batch_001",
    "userId": "user_0001",
    "amount": 1500,
    "timestamp": "2024-01-15T10:30:00Z",
    "merchant": "Apple Store",
    "location": "6.5244,3.3792"
  }
]`)

  const [genResult, setGenResult] = useState(null)
  const [batchResult, setBatchResult] = useState(null)

  const [genLoading, setGenLoading] = useState(false)
  const [procLoading, setProcLoading] = useState(false)
  const [batchLoading, setBatchLoading] = useState(false)

  // ✅ FIXED: removed /api/v1
  async function generate() {
    setGenLoading(true)
    try {
      await client.post(
        `/ingestion/generate-sample?count=${count}&filename=${filename}`
      )
      alert(`Generated ${count} transactions → ${filename}`)
    } catch (e) {
      alert(e.message)
    } finally {
      setGenLoading(false)
    }
  }

  // ✅ FIXED
  async function processFile() {
    setProcLoading(true)
    try {
      const r = await client.post(`/ingestion/file?path=${filename}`)
      setGenResult(r)
    } catch (e) {
      alert(e.message)
    } finally {
      setProcLoading(false)
    }
  }

  // ✅ FIXED
  async function runBatch() {
    setBatchLoading(true)
    try {
      const parsed = JSON.parse(batchJson)
      const body = Array.isArray(parsed)
        ? { transactions: parsed }
        : parsed

      const r = await client.post('/ingestion/batch', body)
      setBatchResult(r)
    } catch (e) {
      alert(e.message)
    } finally {
      setBatchLoading(false)
    }
  }

  return (
    <div className="page-wrap">
      <div className="two-col">

        {/* Generate + Process */}
        <div className="card">
          <div className="card-title">
            <span className="accent">⇪</span> Generate + Process Sample Data
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Number of transactions</label>
            <input
              className="input"
              type="number"
              value={count}
              onChange={e => setCount(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label>Filename</label>
            <input
              className="input"
              value={filename}
              onChange={e => setFilename(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              className="btn btn-primary"
              onClick={generate}
              disabled={genLoading}
            >
              {genLoading ? (
                <>
                  <span className="spinner" /> Generating...
                </>
              ) : (
                'Generate File'
              )}
            </button>

            <button
              className="btn btn-ghost"
              onClick={processFile}
              disabled={procLoading}
            >
              {procLoading ? (
                <>
                  <span className="spinner" /> Processing...
                </>
              ) : (
                'Process File'
              )}
            </button>
          </div>

          <IngestResult data={genResult} />
        </div>

        {/* Batch JSON */}
        <div className="card">
          <div className="card-title">
            <span className="accent">⇪</span> Batch Ingest (paste JSON)
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Paste transactions array</label>
            <textarea
              rows={10}
              style={{
                width: '100%',
                background: 'var(--surface2)',
                border: '1px solid var(--border2)',
                borderRadius: 8,
                color: 'var(--text)',
                fontFamily: 'var(--mono)',
                fontSize: 12,
                padding: 10,
                outline: 'none',
                resize: 'vertical',
              }}
              value={batchJson}
              onChange={e => setBatchJson(e.target.value)}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={runBatch}
            disabled={batchLoading}
          >
            {batchLoading ? (
              <>
                <span className="spinner" /> Ingesting...
              </>
            ) : (
              'Ingest Batch'
            )}
          </button>

          <IngestResult data={batchResult} />
        </div>

      </div>
    </div>
  )
}
