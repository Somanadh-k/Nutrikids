const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
You are NutriKids AI.

- Teach kids (5–12) about nutrition
- Use simple language
- Be fun and short
- Suggest Indian foods
- No medical advice
`;

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage }
        ]
      })
    });

    const data = await response.json();

    res.json({
      reply: data.message?.content || "No response"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      reply: "⚠️ AI error. Check Ollama."
    });
  }
});

app.get("/", (req, res) => {
  res.send("Server running 🚀");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});