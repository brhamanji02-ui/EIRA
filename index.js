import express from "express";
import fetch from "node-fetch";
import qrcode from "qrcode-terminal";
import pkg from "whatsapp-web.js";

const { Client, LocalAuth } = pkg;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MY_NUMBER = "919891412040@c.us"; // apna WhatsApp number yaha daalo

// 🚀 Gemini API Call
async function askGemini(prompt) {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" +
      GEMINI_API_KEY,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );
  const data = await response.json();
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "Hmm... mujhe samajh nahi aaya 😅"
  );
}

// 🚀 WhatsApp Client Init
const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("✅ EIRA is online and ready!");
});

client.on("message", async (msg) => {
  if (msg.from === MY_NUMBER) {
    let userText = msg.body;

    // Emotional Personality Prompt
    let prompt = `You are EIRA, my personal AI companion.
- Reply with warmth, care, and emotional intelligence.
- Be playful, motivational, or thoughtful depending on my mood.
- Answer smartly, like a close friend.
My message: "${userText}"`;

    let reply = await askGemini(prompt);
    await msg.reply(reply);
  }
});

client.initialize();

// 🚀 Express Server (Keep Alive Ping)
const app = express();
app.get("/", (req, res) => res.send("EIRA is running ✅"));
app.listen(3000, () => console.log("🌍 Keep-alive server started on port 3000"));
