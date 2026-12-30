
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Bot,
  Send,
  User,
  MessageCircle,
  FileText,
  LoaderCircle,
} from 'lucide-react';
import './Pages.css';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

function Chatbot() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSend = async (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) {
      return;
    }

    const messageId = Date.now();

    setMessages((previous) => [
      ...previous,
      {
        id: messageId,
        role: 'user',
        text: trimmedQuestion,
      },
    ]);

    setQuestion('');
    setNotice('');
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: trimmedQuestion,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || `Request failed (${response.status})`
        );
      }

      if (typeof data.answer !== 'string') {
        throw new Error('The backend returned an unexpected response.');
      }

      setMessages((previous) => [
        ...previous,
        {
          id: messageId + 1,
          role: 'assistant',
          text: data.answer,
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ]);
    } catch (error) {
      setNotice(
        error.message ||
        'Unable to connect to the GameScope backend. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="project-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">AI KNOWLEDGE ASSISTANT</span>
          <h1>GameScope Chatbot</h1>
          <p>
            Ask questions about video games, genres, gaming trends and
            information in the project knowledge base.
          </p>
        </div>

        <div className="page-heading-icon">
          <MessageCircle size={26} />
        </div>
      </div>

      <div className="page-card chatbot-card">
        <div className="chatbot-header">
          <div className="chatbot-avatar">
            <Bot size={22} />
          </div>

          <div>
            <h2>Gaming Knowledge Assistant</h2>
            <p>RAG-based question answering</p>
          </div>

          <span className="status-label">
            {loading ? 'Thinking...' : 'Connected'}
          </span>
        </div>

        <div className="chat-messages">
          {messages.length === 0 && !loading ? (
            <div className="chat-empty">
              <div className="empty-result-icon">
                <Bot size={27} />
              </div>

              <h3>Start a conversation</h3>

              <p>
                Enter a question below to get an answer from the
                GameScope knowledge base.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div
                className={`chat-message ${
                  message.role === 'user'
                    ? 'user-message'
                    : 'assistant-message'
                }`}
                key={message.id}
              >
                <div className="message-avatar">
                  {message.role === 'user' ? (
                    <User size={17} />
                  ) : (
                    <Bot size={17} />
                  )}
                </div>

                <div className="message-content">
                  <span>
                    {message.role === 'user' ? 'You' : 'GameScope AI'}
                  </span>

                  {message.role === 'assistant' ? (
                    <div className="markdown-answer">
                      <ReactMarkdown>
                        {message.text}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p>{message.text}</p>
                  )}

                  {message.role === 'assistant' &&
                    message.sources?.length > 0 && (
                      <div className="chat-sources">
                        <h4>
                          <FileText size={16} />
                          Sources ({message.sources.length})
                        </h4>

                        {message.sources.map((source, index) => (
                          <details
                            className="chat-source-item"
                            key={`${source.source}-${source.page}-${index}`}
                          >
                            <summary>
                              {source.source || 'Unknown source'}
                              {' — Page '}
                              {source.page ?? 'Unknown'}
                            </summary>

                            <p>{source.snippet}</p>
                          </details>
                        ))}
                      </div>
                    )}

                  {message.role === 'assistant' &&
                    message.sources?.length === 0 && (
                      <p className="no-sources">
                        No source documents were returned for this answer.
                      </p>
                    )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="chat-message assistant-message">
              <div className="message-avatar">
                <Bot size={17} />
              </div>

              <div className="message-content">
                <span>GameScope AI</span>
                <p>
                  <LoaderCircle
                    size={16}
                    className="chat-loading-icon"
                  />
                  Searching the knowledge base and preparing an answer...
                </p>
              </div>
            </div>
          )}
        </div>

        {notice && (
          <div className="page-notice chat-notice">
            <p>{notice}</p>
          </div>
        )}

        <form className="chat-input-area" onSubmit={handleSend}>
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask something about video games..."
            aria-label="Enter your question"
            disabled={loading}
          />

          <button
            type="submit"
            className="primary-button send-button"
            disabled={!question.trim() || loading}
          >
            <Send size={17} />
            {loading ? 'Sending...' : 'Send'}
          </button>
        </form>

        <p className="chat-disclaimer">
          Answers are generated using the GameScope knowledge base.
          Source references are displayed when available.
        </p>
      </div>
    </div>
  );
}

export default Chatbot;
