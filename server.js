// server.js
import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post("/ask-ai", async (req, res) => {
  const { question } = req.body;

  try {
    // Call OpenAI with streaming enabled
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",   // or "gpt-3.5-turbo" if you prefer
        messages: [{ role: "user", content: question }],
        stream: true
      }),
    });

    // Stream chunks directly to frontend
    res.setHeader("Content-Type", "text/plain; charset=utf-8");

    response.body.on("data", (chunk) => {
      const lines = chunk.toString().split("\n").filter(line => line.trim());
      for (const line of lines) {
        if (line === "data: [DONE]") {
          res.end();
          return;
        }
        if (line.startsWith("data: ")) {
          const data = JSON.parse(line.replace("data: ", ""));
          const token = data.choices?.[0]?.delta?.content || "";
          if (token) {
            res.write(token);
          }
        }
      }
    });

    response.body.on("end", () => {
      res.end();
    });

  } catch (error) {
    console.error("AI request failed:", error);
    res.status(500).json({ error: "AI request failed" });
  }
});
if (!response.ok) {
  const errText = await response.text();
  console.error("❌ OpenAI API error:", errText);  // <--- see real reason here
  return res.status(500).json({ error: "OpenAI request failed", details: errText });
}

app.listen(3000, () => {
  console.log("✅ Streaming server running on http://localhost:3000");
});
