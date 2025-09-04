// ====================
// ChatwickAI Chatbot
// ====================

// Conversation state
let messages = [
  { sender: "bot", text: "Hi! I can answer FAQs or help you book an interview." }
];

// Create chat container
const chatContainer = document.createElement("div");
chatContainer.style.position = "fixed";
chatContainer.style.bottom = "20px";
chatContainer.style.right = "20px";
chatContainer.style.width = "300px";
chatContainer.style.maxHeight = "400px";
chatContainer.style.border = "1px solid #ccc";
chatContainer.style.borderRadius = "10px";
chatContainer.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)";
chatContainer.style.background = "#fff";
chatContainer.style.display = "flex";
chatContainer.style.flexDirection = "column";
chatContainer.style.fontFamily = "Arial, sans-serif";
chatContainer.style.zIndex = "9999";

// Chat header
const header = document.createElement("div");
header.innerText = "Chatbot";
header.style.background = "#007BFF";
header.style.color = "white";
header.style.padding = "10px";
header.style.borderTopLeftRadius = "10px";
header.style.borderTopRightRadius = "10px";
header.style.fontWeight = "bold";
chatContainer.appendChild(header);

// Messages area
const messagesDiv = document.createElement("div");
messagesDiv.style.flex = "1";
messagesDiv.style.padding = "10px";
messagesDiv.style.overflowY = "auto";
messagesDiv.style.fontSize = "14px";
chatContainer.appendChild(messagesDiv);

// Input area
const inputDiv = document.createElement("div");
inputDiv.style.display = "flex";
inputDiv.style.borderTop = "1px solid #ccc";

const inputBox = document.createElement("input");
inputBox.type = "text";
inputBox.placeholder = "Type a message...";
inputBox.style.flex = "1";
inputBox.style.padding = "10px";
inputBox.style.border = "none";
inputBox.style.outline = "none";

const sendBtn = document.createElement("button");
sendBtn.innerText = "Send";
sendBtn.style.background = "#007BFF";
sendBtn.style.color = "white";
sendBtn.style.border = "none";
sendBtn.style.padding = "10px";
sendBtn.style.cursor = "pointer";

// Append input elements
inputDiv.appendChild(inputBox);
inputDiv.appendChild(sendBtn);
chatContainer.appendChild(inputDiv);

// Add chat to page
document.body.appendChild(chatContainer);

// Function to render messages
function renderMessages() {
  messagesDiv.innerHTML = "";
  messages.forEach(m => {
    const msgDiv = document.createElement("div");
    msgDiv.innerText = m.text;
    msgDiv.style.marginBottom = "5px";
    if (m.sender === "bot") {
      msgDiv.style.color = "#007BFF";
      msgDiv.style.textAlign = "left";
    } else {
      msgDiv.style.color = "#333";
      msgDiv.style.textAlign = "right";
    }
    messagesDiv.appendChild(msgDiv);
  });
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Function to send message to backend
async function sendMessage() {
  const text = inputBox.value.trim();
  if (!text) return;
  
  // Add user message to conversation
  messages.push({ sender: "user", text });
  renderMessages();
  inputBox.value = "";

  try {
    // Send message to FAQ endpoint
    const res = await fetch("http://localhost:3000/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    messages.push({ sender: "bot", text: data.reply });
    renderMessages();
  } catch (err) {
    messages.push({ sender: "bot", text: "Sorry, there was an error connecting to the server." });
    renderMessages();
    console.error(err);
  }
}

// Event listeners
sendBtn.addEventListener("click", sendMessage);
inputBox.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

// Initial render
renderMessages();
