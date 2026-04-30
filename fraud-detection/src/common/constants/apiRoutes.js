const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const API_BASE = BASE

export const ROUTES = {
  health: `${BASE.replace('/api', '')}/health`,

  stats:        `${BASE}/fraud/stats`,
  fraudAll:     `${BASE}/fraud/all`,
  fraudCheck:   `${BASE}/fraud/check`,
  fraudAnalyse: `${BASE}/fraud/analyse`,

  heatmap:      `${BASE}/fraud/heatmap`,
  transactions: `${BASE}/transactions`,

  generateSample: `${BASE}/ingestion/generate-sample`,
  ingestFile:     `${BASE}/ingestion/file`,
  ingestBatch:    `${BASE}/ingestion/batch`,
}
