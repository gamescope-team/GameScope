import { useState } from 'react';
import { Bot, Send, User, Info, MessageCircle } from 'lucide-react';
import './Pages.css';

function Chatbot() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState('');

  const handleSend = (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion) {
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        text: trimmedQuestion,
      },
    ]);

    setQuestion('');
    setNotice(
      'Your message has been added. The RAG chatbot API will be connected in Phase 9.'
    );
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

          <span className="status-label">API pending</span>
        </div>

        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <div className="empty-result-icon">
                <Bot size={27} />
              </div>
              <h3>Start a conversation</h3>
              <p>
                Enter a question below to begin. The chatbot will provide
                knowledge-base answers once the backend is connected.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <div className="chat-message user-message" key={message.id}>
                <div className="message-avatar">
                  <User size={17} />
                </div>
                <div className="message-content">
                  <span>You</span>
                  <p>{message.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {notice && (
          <div className="page-notice chat-notice">
            <Info size={19} />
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
          />

          <button
            type="submit"
            className="primary-button send-button"
            disabled={!question.trim()}
          >
            <Send size={17} />
            Send
          </button>
        </form>

        <p className="chat-disclaimer">
          Answers and source references will be displayed after backend
          integration.
        </p>
      </div>
    </div>
  );
}

export default Chatbot;