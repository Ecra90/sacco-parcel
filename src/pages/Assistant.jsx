import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";

const API = "http://localhost:5000/api";

function Assistant() {
const [messages, setMessages] = useState([
{
role: "assistant",
text: "Hello! I'm your SACCO Assistant. I can help you with parcels, vehicles, customers, branches and payments. How can I help you today?"
}
]);

const [input, setInput] = useState("");
const [loading, setLoading] = useState(false);
const messagesEndRef = useRef(null);

useEffect(() => {
messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages]);

const sendMessage = async (e) => {
e.preventDefault();

if (!input.trim() || loading) return;

const userMessage = input.trim();

setMessages(prev => [
  ...prev,
  { role: "user", text: userMessage }
]);

setInput("");
setLoading(true);

try {
  const response = await fetch(`${API}/assistant/chat`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: userMessage
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to contact the assistant.");
  }

  setMessages(prev => [
    ...prev,
    {
      role: "assistant",
      text: data.reply
    }
  ]);
} catch (error) {
  setMessages(prev => [
    ...prev,
    {
      role: "assistant",
      text: error.message || "Something went wrong. Please try again."
    }
  ]);
} finally {
  setLoading(false);
}

};

return (
<div className="assistant-page">
<div className="assistant-header">
<div className="assistant-heading-icon">
<Bot size={28} />
</div>

    <div>
      <h1>SACCO AI Assistant</h1>
      <p>
        <span className="assistant-online-dot"></span>
        Your intelligent management assistant
      </p>
    </div>

    <Sparkles className="assistant-sparkle" size={25} />
  </div>

  <div className="assistant-chat-container">
    <div className="assistant-messages">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`assistant-message-row ${message.role}`}
        >
          <div className="assistant-avatar">
            {message.role === "assistant" ? (
              <Bot size={19} />
            ) : (
              <User size={19} />
            )}
          </div>

          <div className="assistant-message-bubble">
            {message.text}
          </div>
        </div>
      ))}

      {loading && (
        <div className="assistant-message-row assistant">
          <div className="assistant-avatar">
            <Bot size={19} />
          </div>

          <div className="assistant-message-bubble assistant-typing">
            Assistant is thinking...
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>

    <form className="assistant-input-area" onSubmit={sendMessage}>
      <input
        type="text"
        placeholder="Ask me about parcels, vehicles, payments..."
        value={input}
        onChange={e => setInput(e.target.value)}
        disabled={loading}
      />

      <button type="submit" disabled={loading || !input.trim()}>
        <Send size={19} />
        Send
      </button>
    </form>
  </div>
</div>

);
}

export default Assistant;