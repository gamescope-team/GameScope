
import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse'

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
  { title: 'Total Games', value: '16,717', icon: Gamepad2 },
  { title: 'Global Sales', value: '8,917.88M', icon: TrendingUp },
  { title: 'Platforms', value: '31', icon: Monitor },
  { title: 'Genres', value: '12', icon: Tags },
  { title: 'Publishers', value: '580', icon: Building2 },
]

const formatSales = (value) =>
  Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('All')
  const [platform, setPlatform] = useState('All')
  const [publisher, setPublisher] = useState('All')
  const [year, setYear] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const rowsPerPage = 10

  // Load the CSV dataset.
  useEffect(() => {
    Papa.parse('/data/cleaned_data.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,

      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn('CSV parsing warnings:', results.errors)
        }

        const validRows = results.data.filter((game) => game.Name)
        setGames(validRows)
        setLoading(false)
      },

      error: () => {
        setLoadError(
          'Could not load the CSV file. Check that cleaned_data.csv is inside frontend/public/data.'
        )
        setLoading(false)
      },
    })
  }, [])

  // Create dropdown options from the dataset.
  const getOptions = (column) => {
    return [
      ...new Set(
        games
          .map((game) => game[column])
          .filter(
            (value) =>
              value !== null &&
              value !== undefined &&
              value !== ''
          )
          .map(String)
      ),
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    )
  }

  const genres = useMemo(() => getOptions('Genre'), [games])
  const platforms = useMemo(() => getOptions('Platform'), [games])
  const publishers = useMemo(() => getOptions('Publisher'), [games])

  const years = useMemo(
    () =>
      getOptions('Year_of_Release').sort(
        (a, b) => Number(b) - Number(a)
      ),
    [games]
  )

  // Apply search and filters.
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const matchesSearch = String(game.Name || '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesGenre =
        genre === 'All' || String(game.Genre) === genre

      const matchesPlatform =
        platform === 'All' ||
        String(game.Platform) === platform

      const matchesPublisher =
        publisher === 'All' ||
        String(game.Publisher) === publisher

      const matchesYear =
        year === 'All' ||
        String(game.Year_of_Release) === year

      return (
        matchesSearch &&
        matchesGenre &&
        matchesPlatform &&
        matchesPublisher &&
        matchesYear
      )
    })
  }, [games, search, genre, platform, publisher, year])

  // Calculate sales by genre.
  const genreSales = useMemo(() => {
    const totals = {}

    filteredGames.forEach((game) => {
      const name = game.Genre || 'Unknown'
      totals[name] =
        (totals[name] || 0) +
        (Number(game.Global_Sales) || 0)
    })

    return Object.entries(totals)
      .map(([name, sales]) => ({
        name,
        sales: Number(sales.toFixed(2)),
      }))
      .sort((a, b) => b.sales - a.sales)
  }, [filteredGames])

  // Calculate top 10 platforms by sales.
  const platformSales = useMemo(() => {
    const totals = {}

    filteredGames.forEach((game) => {
      const name = game.Platform || 'Unknown'
      totals[name] =
        (totals[name] || 0) +
        (Number(game.Global_Sales) || 0)
    })

    return Object.entries(totals)
      .map(([name, sales]) => ({
        name,
        sales: Number(sales.toFixed(2)),
      }))
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 10)
  }, [filteredGames])

  // Pagination.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredGames.length / rowsPerPage)
  )

  const startIndex = (currentPage - 1) * rowsPerPage

  const visibleGames = filteredGames.slice(
    startIndex,
    startIndex + rowsPerPage
  )

  // Return to page 1 when filters change.
  useEffect(() => {
    setCurrentPage(1)
  }, [search, genre, platform, publisher, year])

  const resetFilters = () => {
    setSearch('')
    setGenre('All')
    setPlatform('All')
    setPublisher('All')
    setYear('All')
    setCurrentPage(1)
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

        {activePage === 'Overview' ? (
          <div className="page-content">

          {/* PAGE HEADING */}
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

                  <h2>{item.value}</h2>

                </div>
              )
            })}

          </section>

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

                  {loading ? (
                    <p className="chart-message">
                      Loading chart data...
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

                  {loading ? (
                    <p className="chart-message">
                      Loading chart data...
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

          {/* GAME EXPLORER */}
          <section className="explorer-section">

            <div className="section-heading">

              <div>
                <h2>Game Explorer</h2>
                <p>Search and filter games from the dataset.</p>
              </div>

              <span className="record-count">
                {filteredGames.length.toLocaleString()} games found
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
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />
              </div>

              <div className="filters-grid">

                <select
                  value={genre}
                  onChange={(event) =>
                    setGenre(event.target.value)
                  }
                >
                  <option value="All">All Genres</option>

                  {genres.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>

                <select
                  value={platform}
                  onChange={(event) =>
                    setPlatform(event.target.value)
                  }
                >
                  <option value="All">All Platforms</option>

                  {platforms.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>

                <select
                  value={publisher}
                  onChange={(event) =>
                    setPublisher(event.target.value)
                  }
                >
                  <option value="All">All Publishers</option>

                  {publishers.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>

                <select
                  value={year}
                  onChange={(event) =>
                    setYear(event.target.value)
                  }
                >
                  <option value="All">All Years</option>

                  {years.map((value) => (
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

              {loading ? (
                <div className="table-message">
                  Loading game records...
                </div>
              ) : loadError ? (
                <div className="table-message error-message">
                  {loadError}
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

                        {visibleGames.length > 0 ? (
                          visibleGames.map((game, index) => (
                            <tr
                              key={`${game.Name}-${game.Platform}-${startIndex + index}`}
                            >
                              <td className="game-name">
                                {game.Name}
                              </td>

                              <td>{game.Platform || '—'}</td>

                              <td>
                                {game.Year_of_Release || '—'}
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
                      Showing{' '}
                      {filteredGames.length === 0
                        ? 0
                        : startIndex + 1}
                      –
                      {Math.min(
                        startIndex + rowsPerPage,
                        filteredGames.length
                      )}{' '}
                      of {filteredGames.length.toLocaleString()} games
                    </span>

                    <div className="pagination-controls">

                      <button
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.max(1, page - 1)
                          )
                        }
                        disabled={currentPage === 1}
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={17} />
                      </button>

                      <span>
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1)
                          )
                        }
                        disabled={currentPage === totalPages}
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
