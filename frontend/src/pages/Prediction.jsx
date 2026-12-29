
import { useState } from 'react';
import { Brain, Info, Sparkles, LoaderCircle, TrendingUp } from 'lucide-react';
import './Pages.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

function Prediction() {
  const [formData, setFormData] = useState({
    platform: '',
    genre: '',
    publisher: '',
    year: '',
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
    setError('');
    setPrediction(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage('');
    setError('');
    setPrediction(null);

    if (
      !formData.platform.trim() ||
      !formData.genre ||
      !formData.publisher.trim() ||
      !formData.year
    ) {
      setMessage('Please complete all fields before continuing.');
      return;
    }

    const year = Number(formData.year);

    if (!Number.isInteger(year) || year < 1970 || year > 2030) {
      setMessage('Please enter a valid release year between 1970 and 2030.');
      return;
    }

    const requestData = {
      platform: formData.platform.trim(),
      genre: formData.genre,
      publisher: formData.publisher.trim(),
      year: year,
    };

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to generate prediction. Please try again.'
        );
      }

      setPrediction(data);
    } catch (err) {
      setError(
        err.message ||
        'Could not connect to the prediction server. Please check that the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="project-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">MACHINE LEARNING</span>
          <h1>Game Sales Prediction</h1>
          <p>
            Explore the estimated global sales of a video game using its
            characteristics.
          </p>
        </div>

        <div className="page-heading-icon">
          <Brain size={26} />
        </div>
      </div>

      <div className="page-card prediction-card">
        <div className="section-heading">
          <div className="section-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <h2>Enter Game Details</h2>
            <p>Provide the following information about the game.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="prediction-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="platform">Platform</label>
              <input
                id="platform"
                name="platform"
                type="text"
                placeholder="e.g. PS4, X360, PC"
                value={formData.platform}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="genre">Genre</label>
              <select
                id="genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                required
              >
                <option value="">Select genre</option>
                <option value="Action">Action</option>
                <option value="Adventure">Adventure</option>
                <option value="Fighting">Fighting</option>
                <option value="Misc">Misc</option>
                <option value="Platform">Platform</option>
                <option value="Puzzle">Puzzle</option>
                <option value="Racing">Racing</option>
                <option value="Role-Playing">Role-Playing</option>
                <option value="Shooter">Shooter</option>
                <option value="Simulation">Simulation</option>
                <option value="Sports">Sports</option>
                <option value="Strategy">Strategy</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="publisher">Publisher</label>
              <input
                id="publisher"
                name="publisher"
                type="text"
                placeholder="Enter publisher name"
                value={formData.publisher}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="year">Release Year</label>
              <input
                id="year"
                name="year"
                type="number"
                min="1970"
                max="2030"
                placeholder="e.g. 2015"
                value={formData.year}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="chat-loading-icon" />
                Generating Prediction...
              </>
            ) : (
              <>
                <Brain size={17} />
                Predict Global Sales
              </>
            )}
          </button>
        </form>

        {message && (
          <div className="page-notice">
            <Info size={19} />
            <p>{message}</p>
          </div>
        )}

        {error && (
          <div className="page-notice">
            <Info size={19} />
            <p>{error}</p>
          </div>
        )}
      </div>

      <div className="page-card result-card">
        <div className="section-heading">
          <div className="section-icon">
            <Brain size={20} />
          </div>
          <div>
            <h2>Prediction Results</h2>
            <p>Your trained Random Forest model's prediction.</p>
          </div>
        </div>

        {prediction ? (
          <div className="prediction-result">
            <div className="empty-result-icon">
              <TrendingUp size={25} />
            </div>

            <h3>Estimated Global Sales</h3>

            <div className="prediction-value">
              {Number(prediction.predicted_global_sales).toFixed(3)}
            </div>

            <span className="status-label">
              {prediction.unit || 'million units'}
            </span>

            <p>
              This estimate was generated by the trained machine learning
              pipeline using the game details you provided.
            </p>
          </div>
        ) : (
          <div className="empty-result">
            <div className="empty-result-icon">
              <Sparkles size={25} />
            </div>

            <h3>No prediction available yet</h3>

            <p>
              Enter the game details above and submit the form to receive
              an estimated global sales prediction.
            </p>

            <span className="status-label">
              Ready for prediction
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default Prediction;
