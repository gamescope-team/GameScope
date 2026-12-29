import { useState } from 'react';
import { Brain, Info, Sparkles } from 'lucide-react';
import './Pages.css';

function Prediction() {
  const [formData, setFormData] = useState({
    platform: '',
    genre: '',
    publisher: '',
    year: '',
  });

  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.platform ||
      !formData.genre ||
      !formData.publisher ||
      !formData.year
    ) {
      setMessage('Please complete all fields before continuing.');
      return;
    }

    setMessage(
      'Your inputs are ready. Prediction API integration will be connected in Phase 9.'
    );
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
                placeholder="e.g. PS4, Xbox 360, PC"
                value={formData.platform}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="genre">Genre</label>
              <select
                id="genre"
                name="genre"
                value={formData.genre}
                onChange={handleChange}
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
              />
            </div>
          </div>

          <button type="submit" className="primary-button">
            <Brain size={17} />
            Prepare Prediction
          </button>
        </form>

        {message && (
          <div className="page-notice">
            <Info size={19} />
            <p>{message}</p>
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
            <p>Your model prediction will appear here.</p>
          </div>
        </div>

        <div className="empty-result">
          <div className="empty-result-icon">
            <Sparkles size={25} />
          </div>
          <h3>No prediction available yet</h3>
          <p>
            The trained model will provide the estimated global sales after
            the prediction API is connected.
          </p>
          <span className="status-label">API integration pending</span>
        </div>
      </div>
    </div>
  );
}

export default Prediction;