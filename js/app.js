// ===============================
// NUTRIKIDS APP.JS (FINAL CLEAN)
// ===============================

// -------- GLOBAL STATE --------
let chatHistory = [];
let chatOpen = false;

// -------- INIT --------
document.addEventListener("DOMContentLoaded", () => {
  initChatbot();
});

// -------- CHATBOT INIT --------
function initChatbot() {
  const toggle = document.getElementById('chatbot-toggle');
  const input = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('chatbot-send');
  const closeBtn = document.getElementById('chatbot-close');
  const clearBtn = document.getElementById('chatbot-clear');

  if (!toggle) return;

  toggle.addEventListener('click', () => toggleChat());
  if (closeBtn) closeBtn.addEventListener('click', () => toggleChat(false));
  if (clearBtn) clearBtn.addEventListener('click', clearChat);

  if (sendBtn) sendBtn.addEventListener('click', sendChatMessage);

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendChatMessage();
      }
    });

    input.addEventListener('input', () => {
      if (sendBtn) sendBtn.disabled = !input.value.trim();
    });
  }
}

// -------- TOGGLE CHAT --------
function toggleChat(force) {
  chatOpen = force !== undefined ? force : !chatOpen;
  const window_ = document.getElementById('chatbot-window');

  if (window_) {
    window_.classList.toggle('open', chatOpen);
  }
}

// -------- CLEAR CHAT --------
function clearChat() {
  chatHistory = [];
  const msgs = document.getElementById('chatbot-messages');
  if (msgs) msgs.innerHTML = '';
}

// -------- APPEND MESSAGE --------
function appendMessage(container, text, role) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role}`;

  if (role === 'bot') {
    div.innerHTML = `
      <div class="chat-msg-avatar">🌿</div>
      <div class="chat-bubble bot">${text.replace(/\n/g, '<br>')}</div>
    `;
  } else {
    div.innerHTML = `
      <div class="chat-bubble user">${text}</div>
    `;
  }

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

// -------- MAIN CHAT FUNCTION --------
async function sendChatMessage() {
  const input = document.getElementById('chatbot-input');
  const msgs = document.getElementById('chatbot-messages');
  const sendBtn = document.getElementById('chatbot-send');

  if (!input || !msgs) return;

  const text = input.value.trim();
  if (!text) return;

  appendMessage(msgs, text, 'user');
  input.value = '';
  if (sendBtn) sendBtn.disabled = true;

  const typingId = 'typing-' + Date.now();
  msgs.innerHTML += `
    <div class="chat-msg" id="${typingId}">
      <div class="chat-msg-avatar">🌿</div>
      <div class="chat-bubble bot">
        <div class="chat-typing"><span></span><span></span><span></span></div>
      </div>
    </div>`;

  msgs.scrollTop = msgs.scrollHeight;

  try {
    const res = await fetch("http://localhost:3000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });

    if (!res.ok) throw new Error("Server error");

    const data = await res.json();

    document.getElementById(typingId)?.remove();

    const reply = data.reply?.trim() || "No response from AI";

    appendMessage(msgs, reply, 'bot');

    // Save memory
    chatHistory.push({ role: 'user', content: text });
    chatHistory.push({ role: 'assistant', content: reply });

    if (chatHistory.length > 20) {
      chatHistory = chatHistory.slice(-20);
    }

    // Save to Supabase
    if (window.supabase) {
      try {
        await supabase.from("messages").insert([
          { role: "user", content: text },
          { role: "assistant", content: reply }
        ]);
      } catch (err) {
        console.warn("Supabase error", err);
      }
    }

    msgs.scrollTop = msgs.scrollHeight;

  } catch (err) {
    document.getElementById(typingId)?.remove();
    appendMessage(msgs, "⚠️ AI offline. Start Ollama + backend.", 'bot');
  }

  if (sendBtn) sendBtn.disabled = false;
}
window.addEventListener("scroll", () => {
  document.getElementById("navbar")
    .classList.toggle("scrolled", window.scrollY > 50);
});