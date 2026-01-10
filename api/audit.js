/**
 * Vercel Serverless Function Proxy with Rate Limiting
 * Protects your GEMINI_API_KEY from quota exhaustion.
 */

// In-memory store for rate limiting (Note: This resets on cold starts, 
// but is effective for preventing rapid-fire clicks from the same instance)
let lastRequestTime = 0;
const MIN_INTERVAL = 4000; // 4 seconds minimum between any AI request

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured.' });
  }

  // --- Rate Limit Check ---
  const now = Date.now();
  if (now - lastRequestTime < MIN_INTERVAL) {
    const waitTime = Math.ceil((MIN_INTERVAL - (now - lastRequestTime)) / 1000);
    return res.status(429).json({ 
      error: `Quota Protection: Please wait ${waitTime} more seconds before clicking again.` 
    });
  }
  lastRequestTime = now;

  try {
    const googleResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req.body),
      }
    );

    const data = await googleResponse.json();
    
    // Check if Google itself is rate-limiting you
    if (googleResponse.status === 429) {
      return res.status(429).json({ error: "Google's free tier limit reached. Try again in a minute." });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to connect to AI backend.' });
  }
}
