
import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

function Chat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am your AI assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];

    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_BASE_URL}/api/chat`, {
        message: userMessage.content,
        history: newMessages
      });

      const replyText = res?.data?.reply || "Sorry, I couldn't generate a response.";
      const assistantMessage = { role: 'assistant', content: replyText };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message-row ${msg.role === 'user' ? 'user' : 'assistant'}`}
          >
            <div className="message-bubble">
              <span className="sender-label">
                {msg.role === 'user' ? 'You' : 'Bot'}
              </span>
              <p>{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message-row assistant">
            <div className="message-bubble typing-indicator">
              <span className="sender-label">Bot</span>
              <span className="dots">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form className="input-row" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Type your message here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default Chat;
