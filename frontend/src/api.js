
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

async function apiRequest(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`)

  if (!response.ok) {
    let message = `API request failed (${response.status})`

    try {
      const errorData = await response.json()
      message = errorData.detail || message
    } catch {
      // Keep the default error message.
    }

    throw new Error(message)
  }

  return response.json()
}

function buildQueryParams(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== 'All') {
      params.append(key, value)
    }
  })

  return params.toString()
}

export function getDashboardSummary() {
  return apiRequest('/analytics/summary')
}

export function getDashboardCharts(filters = {}) {
  const query = buildQueryParams(filters)

  return apiRequest(
    `/analytics/charts${query ? `?${query}` : ''}`
  )
}

export function getGames(filters = {}, page = 1, limit = 10) {
  const query = buildQueryParams({
    ...filters,
    page,
    limit,
  })

  return apiRequest(`/games?${query}`)
}

export function getFilterOptions() {
  return apiRequest('/filters/options')
}