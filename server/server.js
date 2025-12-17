import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.get("/", (req, res) => {
  res.json({ message: "Gemini server running" });
});

app.post("/", async (req, res) => {
  try {
    const prompt = req.body.prompt;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.json({ bot: text });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ bot: "Gemini failed" });
  }
});

app.listen(5000, () => {
  console.log("Gemini server running on http://localhost:5000");
});
