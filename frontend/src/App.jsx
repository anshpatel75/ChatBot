
import React from 'react';
import Chat from './components/Chat';

function App() {
  return (
    <div className="app-container">
      <div className="chat-wrapper">
        <header className="chat-header">
          <h1>MERN OpenAI Chatbot</h1>
          <p>Ask anything and get AI-powered responses.</p>
        </header>
        <Chat />
      </div>
    </div>
  );
}

export default App;
