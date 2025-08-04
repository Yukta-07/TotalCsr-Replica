const { GoogleGenAI } = require("@google/genai");
const fs = require("fs").promises;
const path = require("path");
require("dotenv").config();

const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function extractJsonFromPDF(pdfPath) {
  const fileData = await fs.readFile(pdfPath);

  const response = await genAI.models.generateContent({
    model: "gemini-2.5-pro",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: fileData.toString("base64"),
            },
          },
          {
  text: `Extract all structured data from  PDF and return it as clean JSON. 
   if there is a choice field if the value is ticked yes then it should be 
   'yes' if the value is no then it should be 'no' if no value is ticked return
    'null' Do not infer or guess values.`,
}
        ],
      },
    ],
  });

  const raw = response.text.replace(/```json|```/g, "").trim();
  console.log("raw",raw )
  return JSON.parse(raw);
 
}

module.exports = { extractJsonFromPDF };

