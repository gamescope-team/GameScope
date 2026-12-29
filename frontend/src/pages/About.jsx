import {
  Gamepad2,
  Database,
  BarChart3,
  Brain,
  Code2,
  Target,
  Info,
} from 'lucide-react';
import './Pages.css';

function About() {
  return (
    <div className="project-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">ABOUT THE PROJECT</span>
          <h1>About GameScope</h1>
          <p>
            Understanding video game sales through data analysis,
            machine learning and AI-powered information retrieval.
          </p>
        </div>

        <div className="page-heading-icon">
          <Gamepad2 size={27} />
        </div>
      </div>

      <section className="page-card about-intro">
        <div className="section-heading">
          <div className="section-icon">
            <Info size={20} />
          </div>
          <div>
            <h2>Project Overview</h2>
            <p>What GameScope is designed to do</p>
          </div>
        </div>

        <p className="about-paragraph">
          GameScope is a video game sales analysis and prediction project.
          It uses historical video game sales data to explore patterns
          across platforms, genres, publishers and regions. The project
          combines data analytics, machine learning and a Retrieval-Augmented
          Generation (RAG) chatbot in one interactive application.
        </p>
      </section>

      <div className="about-grid">
        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <Target size={20} />
            </div>
            <h2>Objectives</h2>
          </div>
          <ul className="about-list">
            <li>Explore historical video game sales patterns.</li>
            <li>Compare sales across genres and platforms.</li>
            <li>Prepare data for machine learning.</li>
            <li>Estimate global game sales using a trained model.</li>
            <li>Provide gaming information through a RAG chatbot.</li>
          </ul>
        </section>

        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <Database size={20} />
            </div>
            <h2>Dataset</h2>
          </div>
          <p className="about-paragraph">
            The project uses a historical video game sales dataset containing
            information such as game names, platforms, release years, genres,
            publishers and regional sales.
          </p>
          <div className="tag-list">
            <span>Game</span>
            <span>Platform</span>
            <span>Genre</span>
            <span>Publisher</span>
            <span>Release Year</span>
            <span>Global Sales</span>
          </div>
        </section>

        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <BarChart3 size={20} />
            </div>
            <h2>Data Analysis</h2>
          </div>
          <p className="about-paragraph">
            Pandas and NumPy are used for data inspection, cleaning and
            preprocessing. Exploratory Data Analysis is used to identify
            trends and relationships in the dataset. Visualizations help
            present sales patterns across different categories.
          </p>
        </section>

        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <Brain size={20} />
            </div>
            <h2>Machine Learning</h2>
          </div>
          <p className="about-paragraph">
            The machine learning component uses regression to estimate
            global video game sales. A baseline model is compared with a
            Random Forest Regressor. Model performance is assessed using
            Mean Absolute Error (MAE), Root Mean Squared Error (RMSE) and
            the R-squared score.
          </p>
        </section>

        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <MessageCircleIcon />
            </div>
            <h2>RAG Chatbot</h2>
          </div>
          <p className="about-paragraph">
            The chatbot uses Retrieval-Augmented Generation to retrieve
            relevant information from a gaming knowledge base and use that
            information to answer user questions. FAISS supports vector
            similarity search, while Ollama runs the local language model.
          </p>
        </section>

        <section className="page-card about-section">
          <div className="section-heading">
            <div className="section-icon">
              <Code2 size={20} />
            </div>
            <h2>Technologies</h2>
          </div>
          <div className="tag-list">
            <span>Python</span>
            <span>Pandas</span>
            <span>NumPy</span>
            <span>Scikit-learn</span>
            <span>Matplotlib</span>
            <span>Seaborn</span>
            <span>FastAPI</span>
            <span>React</span>
            <span>Vite</span>
            <span>Recharts</span>
            <span>FAISS</span>
            <span>Ollama</span>
          </div>
        </section>
      </div>

      <section className="page-card limitations-card">
        <h2>Project Limitations</h2>
        <p className="about-paragraph">
          Predictions depend on the quality and coverage of the historical
          dataset and should be treated as estimates rather than guaranteed
          future sales. The chatbot's responses depend on the information
          available in its knowledge base and the relevance of retrieved
          documents.
        </p>
      </section>
    </div>
  );
}

function MessageCircleIcon() {
  return <Gamepad2 size={20} />;
}

export default About;