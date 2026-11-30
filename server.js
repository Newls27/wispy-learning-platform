require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const ai = new GoogleGenAI({

    apiKey: process.env.GEMINI_API_KEY
});

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
    origin: [
        "https://newls27.github.io",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());
const reviewerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10, // Maximum 10 requests per IP per window
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Too many AI Reviewer requests. Please wait 15 minutes before trying again."
    }
});


app.get("/", (req, res) => {
    res.send("WISPY AI Reviewer backend is running!");
});

app.post("/api/review", reviewerLimiter, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                error: "No learning text provided."
            });
        }
        
        const prompt = `
You are WISPY, an educational AI reviewer for Grade 10 students.

Create a study reviewer based ONLY on the learning material provided below.

Organize your response into these sections:

1. SUMMARY
A clear, student-friendly summary.

2. KEY CONCEPTS
Explain the important concepts.

3. FORMULA GUIDE
List the formulas and explain each variable.
Use clear mathematical notation.

4. WORKED EXAMPLES
Provide step-by-step examples based on the material.
- Show all given values.
- Show the formula used.
- Show the complete substitution of values into the formula.
- Show the calculation and final answer.
- Never leave a calculation blank or incomplete.
- Check that the mathematical answer is correct.
- Do not invent missing information.

5. FLASHCARDS
Create 5 question-and-answer flashcards.
- Keep answers complete and accurate.
- Preserve currency values correctly.
- Do not accidentally turn money into mathematical expressions.

6. PRACTICE QUIZ
Create 5 multiple-choice questions with four choices each.
Do NOT reveal the answers immediately after each question.

7. ANSWER KEY
Place all correct answers at the end with brief explanations.

FORMATTING RULES:
- Use clear formatting and language appropriate for Grade 10.
- Use Markdown headings and lists.
- Use ONLY \\( ... \\) for inline mathematics.
- Use ONLY \\[ ... \\] for display mathematics.
- Always wrap mathematical variables, expressions, percentages used in calculations, fractions, and equations in proper math delimiters.
- Never place mathematical expressions inside extra ordinary parentheses.
- NEVER use $ as a math delimiter. The $ symbol is reserved exclusively for currency.
- Keep currency outside math delimiters, formatted normally, such as $2,000, $42, or $2.50.
- Do not use square brackets [ ] as substitutes for math delimiters.
- Do not leave LaTeX commands such as \\frac, \\cdot, or \\text unformatted or exposed as raw text.
- Use \\text{...} inside math expressions for units or words when necessary.
- Do not output HTML entities such as &#x20;.
- Do not omit numbers, operators, formulas, or units from calculations.
- Ensure all examples, flashcards, and answer keys are complete and consistent.
- Follow these formatting examples exactly:

CORRECT:
The principal is \\(P = 2000\\).
The rate is \\(r = 0.075\\).
The time is \\(t = 4\\) years.
The formula is \\(I = P \\cdot r \\cdot t\\).
The fraction is \\(\\frac{6}{12} = 0.5\\).
Display equation:
\\[ I = P \\cdot r \\cdot t \\]

INCORRECT:
((P))
($t$)
(7.5%)
[ I = P \\cdot r \\cdot t ]
(\\frac{6}{12})
$ I = P \\cdot r \\cdot t $

- Never use the incorrect formats shown above.
- Prioritize correct mathematical formatting and complete, readable solutions.

LEARNING MATERIAL:
${text}
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt
        });

        res.json({
            reviewer: response.text
        });

    } catch (error) {
        console.error("AI Reviewer error:", error.message);

        res.status(500).json({
            error: "Failed to generate study reviewer. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`WISPY server running at http://localhost:${PORT}`);
});