require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const OpenAI = require("openai");


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoUri =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern_openai_chatbot";

mongoose
  .connect(mongoUri, {
    // options can be extended as needed
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// Chat message schema
const chatMessageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

const ChatMessage = mongoose.model("ChatMessage", chatMessageSchema);

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});




app.get("/", (req, res) => {
  res.send("MERN OpenAI Chatbot backend is running ✅");
});


// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res
        .status(400)
        .json({ error: "Message is required and must be a string." });
    }

    // Build messages array for OpenAI from history + new user message
    const messages = [];

    if (Array.isArray(history)) {
      history.forEach((msg) => {
        if (msg && msg.role && msg.content) {
          messages.push({
            role: msg.role === "assistant" ? "assistant" : "user",
            content: msg.content,
          });
        }
      });
    }

    messages.push({ role: "user", content: message });

    // Save user message in DB
    await ChatMessage.create({ role: "user", content: message });

    // Call OpenAI Chat Completion
    // const completion = await openai.chat.completions.create({
    //   model: 'gpt-4.1-mini',
    //   messages
    // });

    // const reply =
    //   completion?.choices?.[0]?.message?.content?.trim() ||
    //   "I'm sorry, I couldn't generate a response.";

    // Save assistant message in DB
    //await ChatMessage.create({ role: 'assistant', content: reply });

    //return res.json({ reply });
    // Simple rule-based / echo bot to keep project running
    let reply = "";

    if (/hello|hi|hey/i.test(message)) {
      reply =
        "Hi! I am a demo chatbot. The real AI is currently unavailable because the OpenAI API quota is exhausted.";
    } else if (/help/i.test(message)) {
      reply =
        "I can respond with simple demo answers right now. To enable real AI, please fix the OpenAI API billing/quota.";
    } else {
      reply = `You said: "${message}". Right now I’m running in demo mode because the OpenAI API quota is exhausted.`;
    }

    // Save assistant message in DB as usual
    await ChatMessage.create({ role: "assistant", content: reply });

    return res.json({ reply });
  } catch (error) {
    console.error("❌ Error in /api/chat:", error);
    return res.status(500).json({
      error: "Something went wrong while generating a reply.",
      details: error?.message || "Unknown error",
    });
  }
});



// Optional: endpoint to get recent chat history
app.get("/api/history", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit || "20", 10);
    const messages = await ChatMessage.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    // Return in chronological order
    messages.reverse();
    res.json({ messages });
  } catch (error) {
    console.error("❌ Error in /api/history:", error);
    res.status(500).json({ error: "Failed to fetch history." });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
