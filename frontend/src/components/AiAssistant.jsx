import { useState } from 'react';
import { marked } from 'marked';
import { apiRequest } from '../api';

export default function AiAssistant({ user, onDataChanged }) {
  const isAdmin = user.role === 'admin';
  const [sessionId] = useState(() => `session_${Date.now()}`);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: isAdmin
        ? 'Hello! Ask me to **search, filter, summarize**, or **add, update, and remove** employee records.'
        : 'Hello! Ask me to **search, filter, or summarize** employee records.',
      data_modified: false,
    },
  ]);

  const samplePrompts = isAdmin
    ? [
        'List all employees in Engineering',
        'Show total headcount and average salary by department',
        'Add employee Priya Nair (priya.nair@company.com) in Product as Senior PM with salary 112000 and 6 years experience',
        'Update Alex Mercer salary to 102000',
      ]
    : [
        'List all employees in Engineering',
        'Who earns more than 90000?',
        'Show employees with experience greater than 6 years',
        'Show total headcount by department',
      ];

  async function sendQuestion(questionText) {
    const question = questionText.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: question }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/chat/', {
        method: 'POST',
        body: JSON.stringify({ question, session_id: sessionId }),
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.answer,
          data_modified: res.data_modified,
        },
      ]);

      if (res.data_modified) {
        onDataChanged();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: `Error: ${err.message}`, data_modified: false },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendQuestion(input);
  }

  return (
    <div className="row g-4">
      <div className="col-lg-4">
        <div className="modern-card p-4 h-100">
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-lightbulb-fill text-warning"></i>
            <h6 className="fw-bold mb-0">Suggested Requests</h6>
          </div>
          <p className="text-muted small mb-3">
            {isAdmin
              ? 'You can query insights or automate employee updates.'
              : 'You can search, filter, and analyze employee records.'}
          </p>
          <div className="d-flex flex-column gap-2">
            {samplePrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="prompt-chip"
                onClick={() => sendQuestion(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="col-lg-8">
        <div className="modern-card overflow-hidden">
          <div className="px-4 py-3 bg-white border-bottom d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2">
              <div className="brand-badge" style={{ width: '34px', height: '34px', borderRadius: '10px' }}>
                <i className="bi bi-stars"></i>
              </div>
              <div>
                <div className="fw-bold lh-sm">Employee AI Assistant</div>
                <small className="text-muted">Ask questions in plain English</small>
              </div>
            </div>
            <span className="badge bg-light text-muted border rounded-pill px-3 py-2">
              {isAdmin ? 'Manage & Query' : 'Search & Filter'}
            </span>
          </div>

          <div className="chat-box p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
              >
                <div
                  className={`p-3 ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}`}
                  style={{ maxWidth: '84%' }}
                >
                  {msg.sender === 'user' ? (
                    <div>{msg.text}</div>
                  ) : (
                    <div>
                      <div
                        className="markdown-body"
                        dangerouslySetInnerHTML={{ __html: marked.parse(msg.text || '') }}
                      />
                      {msg.data_modified && (
                        <div className="mt-2 pt-2 border-top">
                          <span className="badge bg-success-subtle text-success rounded-pill">
                            <i className="bi bi-check-circle me-1"></i> Directory & Dashboard updated
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="text-muted small">Assistant is working...</div>}
          </div>

          <div className="p-3 bg-white border-top">
            <form onSubmit={handleSubmit} className="d-flex gap-2">
              <input
                type="text"
                className="form-control rounded-3"
                placeholder={
                  isAdmin
                    ? 'Ask about employees or add/update a record...'
                    : 'Ask to filter or search employees...'
                }
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
              />
              <button type="submit" className="btn btn-brand px-4" disabled={loading}>
                <i className="bi bi-send-fill"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
