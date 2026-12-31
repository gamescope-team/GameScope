
import { useEffect, useMemo, useState } from 'react'

import {
  LayoutDashboard,
  Gamepad2,
  ChartNoAxesCombined,
  Library,
  Info,
  Search,
  Bell,
  ChevronDown,
  Database,
  TrendingUp,
  Monitor,
  Tags,
  Building2,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import {
  getDashboardSummary,
  getDashboardCharts,
  getGames,
  getFilterOptions,
} from './api'

import './App.css'
import Prediction from './pages/Prediction'
import Chatbot from './pages/Chatbot'
import About from './pages/About'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Analytics', icon: ChartNoAxesCombined },
  { label: 'Game Library', icon: Library },
  { label: 'Prediction', icon: TrendingUp },
  { label: 'Chatbot', icon: Gamepad2 },
  { label: 'About', icon: Info },
]

const kpiData = [
  { title: 'Total Games', key: 'total_games', icon: Gamepad2 },
  { title: 'Global Sales', key: 'global_sales', icon: TrendingUp },
  { title: 'Platforms', key: 'total_platforms', icon: Monitor },
  { title: 'Genres', key: 'total_genres', icon: Tags },
  { title: 'Publishers', key: 'total_publishers', icon: Building2 },
]

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-US')

const formatSales = (value) =>
  Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

function App() {
  const [activePage, setActivePage] = useState('Overview')

  // Dashboard summary
  const [summary, setSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [summaryError, setSummaryError] = useState('')

  // Filter dropdown options
  const [filterOptions, setFilterOptions] = useState({
    genres: [],
    platforms: [],
    publishers: [],
    years: [],
  })
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [optionsError, setOptionsError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('All')
  const [platform, setPlatform] = useState('All')
  const [publisher, setPublisher] = useState('All')
  const [year, setYear] = useState('All')

  // Charts
  const [charts, setCharts] = useState({
    genre_sales: [],
    platform_sales: [],
  })
  const [chartsLoading, setChartsLoading] = useState(true)
  const [chartsError, setChartsError] = useState('')

  // Game table
  const [games, setGames] = useState([])
  const [totalGames, setTotalGames] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [gamesLoading, setGamesLoading] = useState(true)
  const [gamesError, setGamesError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const rowsPerPage = 10

  // Prepare the selected filters for backend requests.
  const filters = useMemo(
    () => ({
      search,
      genre,
      platform,
      publisher,
      year,
    }),
    [search, genre, platform, publisher, year]
  )

  // Fetch the overall dashboard KPIs.
  useEffect(() => {
    let active = true

    async function loadSummary() {
      setSummaryLoading(true)
      setSummaryError('')

      try {
        const data = await getDashboardSummary()

        if (active) {
          setSummary(data)
        }
      } catch (error) {
        if (active) {
          setSummaryError(error.message)
        }
      } finally {
        if (active) {
          setSummaryLoading(false)
        }
      }
    }

    loadSummary()

    return () => {
      active = false
    }
  }, [])

  // Fetch dropdown options from the backend.
  useEffect(() => {
    let active = true

    async function loadOptions() {
      setOptionsLoading(true)
      setOptionsError('')

      try {
        const data = await getFilterOptions()

        if (active) {
          setFilterOptions({
            genres: data.genres || [],
            platforms: data.platforms || [],
            publishers: data.publishers || [],
            years: data.years || [],
          })
        }
      } catch (error) {
        if (active) {
          setOptionsError(error.message)
        }
      } finally {
        if (active) {
          setOptionsLoading(false)
        }
      }
    }

    loadOptions()

    return () => {
      active = false
    }
  }, [])

  // Fetch charts whenever the selected filters change.
  useEffect(() => {
    let active = true

    async function loadCharts() {
      setChartsLoading(true)
      setChartsError('')

      try {
        const data = await getDashboardCharts(filters)

        if (active) {
          setCharts({
            genre_sales: data.genre_sales || [],
            platform_sales: data.platform_sales || [],
          })
        }
      } catch (error) {
        if (active) {
          setChartsError(error.message)
        }
      } finally {
        if (active) {
          setChartsLoading(false)
        }
      }
    }

    loadCharts()

    return () => {
      active = false
    }
  }, [filters])

  // Fetch the current page of filtered game records.
  useEffect(() => {
    let active = true

    async function loadGames() {
      setGamesLoading(true)
      setGamesError('')

      try {
        const data = await getGames(
          filters,
          currentPage,
          rowsPerPage
        )

        if (active) {
          setGames(data.games || [])
          setTotalGames(data.total || 0)
          setTotalPages(data.total_pages || 0)
        }
      } catch (error) {
        if (active) {
          setGames([])
          setTotalGames(0)
          setTotalPages(0)
          setGamesError(error.message)
        }
      } finally {
        if (active) {
          setGamesLoading(false)
        }
      }
    }

    loadGames()

    return () => {
      active = false
    }
  }, [filters, currentPage])

  // Reset all selected filters.
  const resetFilters = () => {
    setSearch('')
    setGenre('All')
    setPlatform('All')
    setPublisher('All')
    setYear('All')
    setCurrentPage(1)
  }

  const genreSales = charts.genre_sales
  const platformSales = charts.platform_sales.slice(0, 10)

  const startIndex =
    totalGames === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1

  const endIndex = Math.min(
    currentPage * rowsPerPage,
    totalGames
  )

  const displayKpiValue = (key) => {
    if (!summary) return '—'

    if (key === 'global_sales') {
      return `${formatSales(summary[key])}M`
    }

    return formatNumber(summary[key])
  }

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <Gamepad2 size={25} />
          </div>

          <div>
            <h2>GameScope</h2>
            <span>Video Game Insights</span>
          </div>
        </div>

        <p className="nav-heading">MENU</p>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <a
                href="#"
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? 'active' : ''
                }`}
                onClick={(event) => {
                  event.preventDefault()
                  setActivePage(item.label)
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <Database size={18} />

          <div>
            <strong>Dataset connected</strong>
            <span>Video game sales data</span>
          </div>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <div className="breadcrumb">
            Dashboard / {activePage}
          </div>

          <div className="topbar-right">

            <button
              className="icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="profile">
              <div className="profile-avatar">GS</div>
              <span>GameScope</span>
              <ChevronDown size={16} />
            </div>

          </div>
        </header>

        {/* OVERVIEW */}
        {activePage === 'Overview' ? (
          <div className="page-content">

            <section className="page-heading">
              <div>
                <p className="eyebrow">
                  VIDEO GAME SALES ANALYSIS
                </p>

                <h1>Dashboard Overview</h1>

                <p className="page-subtitle">
                  Explore historical video game sales, platforms and genres.
                </p>
              </div>
            </section>

            {/* WELCOME BANNER */}
            <section className="welcome-banner">

              <div>
                <span className="welcome-label">
                  WELCOME TO GAMESCOPE
                </span>

                <h2>
                  Understand the world of video game sales.
                </h2>

                <p>
                  Explore trends and discover insights from historical game sales
                  data.
                </p>
              </div>

              <div className="banner-icon">
                <Gamepad2 size={64} />
              </div>

            </section>

            {/* KPI CARDS */}
            <section className="kpi-grid">

              {kpiData.map((item) => {
                const Icon = item.icon

                return (
                  <div className="kpi-card" key={item.title}>

                    <div className="kpi-top">
                      <span>{item.title}</span>

                      <div className="kpi-icon">
                        <Icon size={19} />
                      </div>
                    </div>

                    <h2>
                      {summaryLoading
                        ? 'Loading...'
                        : summaryError
                          ? 'Unavailable'
                          : displayKpiValue(item.key)}
                    </h2>

                  </div>
                )
              })}

            </section>

            {summaryError && (
              <div className="table-message error-message">
                Could not load dashboard statistics: {summaryError}
              </div>
            )}

            {/* SALES ANALYTICS */}
            <section className="analytics-section">

              <div className="section-heading analytics-heading">
                <div>
                  <h2>Sales Analytics</h2>

                  <p>
                    Global sales distribution across genres and platforms.
                    <span className="filtered-note">
                      {' '}
                      Charts respond to your filters below.
                    </span>
                  </p>
                </div>
              </div>

              <div className="charts-grid">

                {/* GENRE CHART */}
                <div className="chart-card">

                  <div className="chart-header">
                    <div>
                      <h3>Global Sales by Genre</h3>
                      <p>Sales in millions of units</p>
                    </div>

                    <span className="chart-unit">M units</span>
                  </div>

                  <div className="chart-container">

                    {chartsLoading ? (
                      <p className="chart-message">
                        Loading chart data...
                      </p>
                    ) : chartsError ? (
                      <p className="chart-message error-message">
                        Could not load chart data.
                      </p>
                    ) : genreSales.length === 0 ? (
                      <p className="chart-message">
                        No matching data.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={genreSales}
                          layout="vertical"
                          margin={{
                            top: 5,
                            right: 15,
                            left: 15,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                          />

                          <XAxis type="number" />

                          <YAxis
                            type="category"
                            dataKey="name"
                            width={105}
                            tick={{ fontSize: 11 }}
                          />

                          <Tooltip
                            formatter={(value) => [
                              `${formatSales(value)}M`,
                              'Global Sales',
                            ]}
                          />

                          <Bar
                            dataKey="sales"
                            fill="#7865d8"
                            radius={[0, 5, 5, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                  </div>
                </div>

                {/* PLATFORM CHART */}
                <div className="chart-card">

                  <div className="chart-header">
                    <div>
                      <h3>Top 10 Platforms</h3>
                      <p>Platforms ranked by global sales</p>
                    </div>

                    <span className="chart-unit">M units</span>
                  </div>

                  <div className="chart-container">

                    {chartsLoading ? (
                      <p className="chart-message">
                        Loading chart data...
                      </p>
                    ) : chartsError ? (
                      <p className="chart-message error-message">
                        Could not load chart data.
                      </p>
                    ) : platformSales.length === 0 ? (
                      <p className="chart-message">
                        No matching data.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={platformSales}
                          margin={{
                            top: 10,
                            right: 10,
                            left: 0,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11 }}
                            interval={0}
                          />

                          <YAxis tick={{ fontSize: 11 }} />

                          <Tooltip
                            formatter={(value) => [
                              `${formatSales(value)}M`,
                              'Global Sales',
                            ]}
                          />

                          <Bar
                            dataKey="sales"
                            fill="#a18de8"
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                  </div>
                </div>

              </div>
            </section>

            {chartsError && (
              <p className="table-message error-message">
                {chartsError}
              </p>
            )}

            {/* GAME EXPLORER */}
            <section className="explorer-section">

              <div className="section-heading">

                <div>
                  <h2>Game Explorer</h2>
                  <p>Search and filter games from the dataset.</p>
                </div>

                <span className="record-count">
                  {gamesLoading
                    ? 'Loading records...'
                    : `${formatNumber(totalGames)} games found`}
                </span>

              </div>

              {/* FILTERS */}
              <div className="filter-card">

                <div className="search-box">
                  <Search size={18} />

                  <input
                    type="text"
                    placeholder="Search game by name..."
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value)
                      setCurrentPage(1)
                    }}
                  />
                </div>

                {optionsError && (
                  <p className="error-message">
                    Could not load filter options: {optionsError}
                  </p>
                )}

                <div className="filters-grid">

                  <select
                    value={genre}
                    onChange={(event) => {
                      setGenre(event.target.value)
                      setCurrentPage(1)
                    }}
                    disabled={optionsLoading}
                  >
                    <option value="All">All Genres</option>

                    {filterOptions.genres.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>

                  <select
                    value={platform}
                    onChange={(event) => {
                      setPlatform(event.target.value)
                      setCurrentPage(1)
                    }}
                    disabled={optionsLoading}
                  >
                    <option value="All">All Platforms</option>

                    {filterOptions.platforms.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>

                  <select
                    value={publisher}
                    onChange={(event) => {
                      setPublisher(event.target.value)
                      setCurrentPage(1)
                    }}
                    disabled={optionsLoading}
                  >
                    <option value="All">All Publishers</option>

                    {filterOptions.publishers.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>

                  <select
                    value={year}
                    onChange={(event) => {
                      setYear(event.target.value)
                      setCurrentPage(1)
                    }}
                    disabled={optionsLoading}
                  >
                    <option value="All">All Years</option>

                    {filterOptions.years.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>

                  <button
                    className="reset-button"
                    onClick={resetFilters}
                  >
                    <RefreshCcw size={15} />
                    Reset
                  </button>

                </div>
              </div>

              {/* GAME TABLE */}
              <div className="table-card">

                {gamesLoading ? (
                  <div className="table-message">
                    Loading game records...
                  </div>
                ) : gamesError ? (
                  <div className="table-message error-message">
                    Could not load game records: {gamesError}
                  </div>
                ) : (
                  <>
                    <div className="table-wrapper">

                      <table className="games-table">

                        <thead>
                          <tr>
                            <th>Game Name</th>
                            <th>Platform</th>
                            <th>Year</th>
                            <th>Genre</th>
                            <th>Publisher</th>
                            <th>Global Sales (M)</th>
                          </tr>
                        </thead>

                        <tbody>

                          {games.length > 0 ? (
                            games.map((game, index) => (
                              <tr
                                key={`${game.Name}-${game.Platform}-${index}`}
                              >
                                <td className="game-name">
                                  {game.Name || '—'}
                                </td>

                                <td>{game.Platform || '—'}</td>

                                <td>
                                  {game.Year_of_Release ?? '—'}
                                </td>

                                <td>{game.Genre || '—'}</td>

                                <td className="publisher-cell">
                                  {game.Publisher || '—'}
                                </td>

                                <td className="sales-cell">
                                  {game.Global_Sales !== null &&
                                  game.Global_Sales !== undefined
                                    ? formatSales(game.Global_Sales)
                                    : '—'}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="6" className="empty-state">
                                No games match your search or selected filters.
                                Try changing your filters.
                              </td>
                            </tr>
                          )}

                        </tbody>
                      </table>

                    </div>

                    {/* PAGINATION */}
                    <div className="pagination">

                      <span>
                        Showing {startIndex}–{endIndex} of{' '}
                        {formatNumber(totalGames)} games
                      </span>

                      <div className="pagination-controls">

                        <button
                          onClick={() =>
                            setCurrentPage((page) =>
                              Math.max(1, page - 1)
                            )
                          }
                          disabled={currentPage <= 1 || gamesLoading}
                          aria-label="Previous page"
                        >
                          <ChevronLeft size={17} />
                        </button>

                        <span>
                          Page {currentPage} of {Math.max(totalPages, 1)}
                        </span>

                        <button
                          onClick={() =>
                            setCurrentPage((page) =>
                              Math.min(Math.max(totalPages, 1), page + 1)
                            )
                          }
                          disabled={
                            currentPage >= totalPages ||
                            totalPages === 0 ||
                            gamesLoading
                          }
                          aria-label="Next page"
                        >
                          <ChevronRight size={17} />
                        </button>

                      </div>
                    </div>
                  </>
                )}

              </div>
            </section>

            {/* FOOTER */}
            <footer className="dashboard-footer">
              <span>GameScope — Video Game Sales Analysis</span>
              <span>Historical dataset: 1980–2016</span>
            </footer>

          </div>

        ) : activePage === 'Prediction' ? (
          <div className="page-content">
            <Prediction />
          </div>

        ) : activePage === 'Chatbot' ? (
          <div className="page-content">
            <Chatbot />
          </div>

        ) : activePage === 'About' ? (
          <div className="page-content">
            <About />
          </div>

        ) : (
          <div className="page-content">
            <div className="page-heading">
              <div>
                <h1>{activePage}</h1>
                <p className="page-subtitle">
                  This section has not been implemented yet.
                </p>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

export default App
