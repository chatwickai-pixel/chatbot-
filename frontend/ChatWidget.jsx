import React, { useState } from "react";

export default function ChatWidget() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hi! I can answer FAQs or help you book an interview." },
  ]);
  const [input, setInput] = useState("");

  async function sendMessage() {
    if (!input.trim()) return;
    const newMessage = { sender: "user", text: input };
    setMessages([...messages, newMessage]);

    // Send to backend
    const res = await fetch("http://localhost:3000/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    });
    const data = await res.json();

    setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
    setInput("");
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 border rounded-lg shadow-lg bg-white">
      <div className="p-2 border-b font-bold bg-blue-500 text-white">Chatbot</div>
      <div className="p-2 h-64 overflow-y-auto text-sm">
        {messages.map((m, i) => (
          <div key={i} className={m.sender === "bot" ? "text-blue-700 mb-1" : "text-gray-800 mb-1 text-right"}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="flex border-t">
        <input
          className="flex-grow p-2 text-sm"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage} className="bg-blue-500 text-white px-3">
          Send
        </button>
      </div>
    </div>
  );
}
