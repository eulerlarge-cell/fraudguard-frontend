const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const API_BASE = BASE

export const ROUTES = {
  health:          `${BASE}/health`,
  stats:           `${BASE}/api/v1/fraud/stats`,
  fraudAll:        `${BASE}/api/v1/fraud/all`,
  fraudCheck:      `${BASE}/api/v1/fraud/check`,
  fraudAnalyse:    `${BASE}/api/v1/fraud/analyse`,
  heatmap:         `${BASE}/api/v1/fraud/heatmap`,
  transactions:    `${BASE}/api/v1/transactions`,
  generateSample:  `${BASE}/api/v1/ingestion/generate-sample`,
  ingestFile:      `${BASE}/api/v1/ingestion/file`,
  ingestBatch:     `${BASE}/api/v1/ingestion/batch`,
}
