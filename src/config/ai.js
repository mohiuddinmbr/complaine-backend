/**
 * AI Service for Generating Officer Situational Briefings
 * Supports Google Gemini, Anthropic Claude, and an Intelligent Heuristic Briefing Engine as a bulletproof fallback.
 */

/**
 * Generate AI briefing using Gemini API
 */
async function generateGeminiSummary(stats, prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `${prompt}\n\nHere is the current real-time complaint data in JSON format:\n${JSON.stringify(stats, null, 2)}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 250,
        },
      }),
    });

    if (!response.ok) {
      console.warn(`[AI Service] Gemini API returned status ${response.status}`);
      return null;
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidate ? candidate.trim() : null;
  } catch (err) {
    console.warn(`[AI Service] Gemini generation error: ${err.message}`);
    return null;
  }
}

/**
 * Generate AI briefing using Anthropic Claude API
 */
async function generateClaudeSummary(stats, prompt) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 300,
        system: prompt,
        messages: [
          {
            role: 'user',
            content: `Summarize the current municipal complaint situation for the morning briefing based on these stats:\n${JSON.stringify(stats, null, 2)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      console.warn(`[AI Service] Claude API returned status ${response.status}`);
      return null;
    }

    const data = await response.json();
    return data?.content?.[0]?.text?.trim() || null;
  } catch (err) {
    console.warn(`[AI Service] Claude generation error: ${err.message}`);
    return null;
  }
}

/**
 * High-quality Intelligent Heuristic Briefing Generator
 * Generates clear, professional, multi-sentence executive briefing when API keys are not provided.
 */
function generateHeuristicSummary(stats) {
  const {
    total = 0,
    pending = 0,
    inProgress = 0,
    resolved = 0,
    overdue = 0,
    newToday = 0,
    critical = 0,
    high = 0,
    categoryCounts = {},
    topAreas = [],
    satisfaction = { averageRating: 0 },
  } = stats;

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
  const topCategoryStr = topCategory ? `${topCategory[0]} (${topCategory[1]} reports)` : 'General Civic issues';
  const topHotspot = topAreas.length > 0 ? topAreas[0].area : 'Central Sector';
  const hotspotVotes = topAreas.length > 0 ? topAreas[0].upvotes : 0;

  const sentences = [];

  // Sentence 1: General volume & incoming activity
  sentences.push(
    `Today's civic overview: ${total} total complaints in the system, with ${newToday} newly reported today and ${pending} currently awaiting initial assignment.`
  );

  // Sentence 2: Critical priorities & overdue alerts
  if (critical > 0 || overdue > 0) {
    sentences.push(
      `Priority Alert: ${critical} complaint(s) have reached Critical priority and ${overdue} pending issue(s) are overdue past the 3-day SLA threshold requiring immediate deployment.`
    );
  } else if (high > 0) {
    sentences.push(
      `Attention: ${high} complaint(s) are classified as High priority and should be triaged before end of shift.`
    );
  } else {
    sentences.push(
      `All pending issues are within normal operational response windows.`
    );
  }

  // Sentence 3: Category & Hotspot focus
  sentences.push(
    `The primary category demand is ${topCategoryStr}, with ${topHotspot} emerging as the highest-density hotspot accumulating ${hotspotVotes} citizen upvotes.`
  );

  // Sentence 4: Resolution progress & Satisfaction rating
  const satScore = satisfaction.averageRating > 0 ? `${satisfaction.averageRating}/5.0` : 'pending reviews';
  sentences.push(
    `Operations have successfully resolved ${resolved} complaints to date (${inProgress} currently in-progress), maintaining an average citizen satisfaction score of ${satScore}.`
  );

  return sentences.join(' ');
}

/**
 * Main dispatcher for AI Summary
 */
async function generateOfficerBriefing(stats) {
  const systemPrompt =
    'You are a concise municipal operations assistant for city officers. Summarize these complaint stats into 3 to 5 clear, actionable, professional sentences. Highlight critical issues, overdue complaints, hot spots, and satisfaction trends.';

  // 1. Try Gemini
  if (process.env.GEMINI_API_KEY) {
    const geminiResult = await generateGeminiSummary(stats, systemPrompt);
    if (geminiResult) return { summary: geminiResult, provider: 'gemini' };
  }

  // 2. Try Claude
  if (process.env.ANTHROPIC_API_KEY) {
    const claudeResult = await generateClaudeSummary(stats, systemPrompt);
    if (claudeResult) return { summary: claudeResult, provider: 'claude' };
  }

  // 3. Fallback to Heuristic Engine
  return {
    summary: generateHeuristicSummary(stats),
    provider: 'heuristic-engine',
  };
}

module.exports = {
  generateOfficerBriefing,
};
