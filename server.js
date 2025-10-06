import express from "express";
import { GoogleGenAI } from "@google/genai";
import { config } from "dotenv";
import cors from "cors";

// Muat variabel lingkungan dari file .env
config();

// Ambil API Key dari variabel lingkungan
const apiKey = process.env.GEMINI_API_KEY;

// Pastikan API Key tersedia
if (!apiKey) {
  // Pesan error yang benar, tidak mencantumkan kunci API
  console.error("Kesalahan: GEMINI_API_KEY tidak ditemukan di file .env. Harap isi kunci API Anda.");
  process.exit(1);
}

// Inisialisasi Google GenAI
const ai = new GoogleGenAI({ apiKey });

// Konfigurasi Express
const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Mengizinkan frontend (index.html) mengakses server ini
app.use(express.json()); // Mengizinkan parsing body request dalam format JSON

// Endpoint utama untuk chat
app.post("/generate-text", async (req, res) => {
  // Memastikan request memiliki riwayat chat
  if (!req.body || !req.body.history) {
    return res.status(400).json({ error: "Permintaan tidak valid: Riwayat chat (history) diperlukan." });
  }

  const chatHistory = req.body.history;

  try {
    // Panggil model dengan riwayat chat
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Menggunakan model Flash
      contents: chatHistory,
    });

    const modelText = response.text;

    res.json({ text: modelText });
  } catch (error) {
    console.error("Kesalahan saat menghubungi Gemini API:", error);
    res.status(500).json({ error: "Gagal mendapatkan respons dari Gemini API." });
  }
});

// Jalankan server
app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
  console.log("Pastikan Anda sudah menjalankan 'npm install' dan mengisi GEMINI_API_KEY di file .env");
});
