import { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import { prisma } from '../config/db';
import { logger } from '../config/logger';

const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiClient = new GoogleGenAI({ apiKey });
  } catch (err) {
    logger.warn('Failed to initialize GoogleGenAI client with key');
  }
}

export async function handleChatMessage(studentId: string, userMessage: string): Promise<string> {
  // Store user message in MySQL ChatHistory
  await prisma.chatHistory.create({
    data: {
      studentId,
      sender: 'user',
      message: userMessage,
    },
  });

  // Query the student's latest assessment to provide context to Gemini
  const latestAssessment = await prisma.assessment.findFirst({
    where: { studentId },
    orderBy: { createdAt: 'desc' },
  });

  let contextString = '';
  if (latestAssessment) {
    contextString = `\n\nRecent context: The user recently completed a GAD-7 assessment scoring ${latestAssessment.gad7Score}/21. 
Assessment AI Summary: ${latestAssessment.aiSummary}`;
  }

  let botReply = '';

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are MindBridge AI, a supportive and empathetic mental health assistant for college students. Keep answers concise, grounding, and helpful. Use the context provided to personalize your responses.${contextString}\n\nUser message: "${userMessage}"`,
              },
            ],
          },
        ],
      });
      botReply = response.text || 'I am here to support you. How can I assist you further?';
    } catch (error: any) {
      logger.error(`Gemini API Error: ${error.message}`);
      botReply = generateFallbackResponse(userMessage);
    }
  } else {
    botReply = generateFallbackResponse(userMessage);
  }

  // Store bot response in MySQL ChatHistory
  await prisma.chatHistory.create({
    data: {
      studentId,
      sender: 'bot',
      message: botReply,
    },
  });

  return botReply;
}

function generateFallbackResponse(text: string): string {
  const query = text.toLowerCase();
  if (query.includes('breath') || query.includes('exercise')) {
    return "Let's try a simple 4-4-4 breathing technique: \n1. Inhale slowly through your nose for 4 seconds.\n2. Hold your breath gently for 4 seconds.\n3. Exhale fully through your mouth for 4 seconds.\nRepeat this 3 times. Try to focus on your breathing.";
  } else if (query.includes('stress') || query.includes('placement') || query.includes('exam')) {
    return "Exam and placement stress is common. Break your syllabus down into smaller manageable chunks, take 10-minute study breaks, and reach out to our campus counselor for guidance.";
  } else if (query.includes('sleep') || query.includes('night')) {
    return "Sleep disruption is heavily tied to stress. Avoid caffeine after 3 PM, turn off screens 45 minutes before lying down, and maintain a consistent sleep schedule.";
  } else {
    return "I hear you, and it is understandable to feel this way. Remember to take breaks and log your daily habits. You can also book a session with a certified counselor via your student portal.";
  }
}

export async function evaluateAssessment(
  gad7Answers: any, 
  dailyMood: number | null, 
  studentName: string, 
  studentIdCode: string
): Promise<{ 
  gad7Score: number;
  wellnessScore: number;
  stressLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  anxietySeverity: 'Minimal' | 'Mild' | 'Moderate' | 'Severe';
  riskPriority: 'LOW' | 'MEDIUM' | 'HIGH';
  isCrisis: boolean;
  aiSummary: string; 
  suggestedActivities: string[]; 
  whyThisScore: string 
} | null> {
  if (!aiClient) return null;
  
  try {
    const prompt = `
You are a clinical AI assistant for "MindBridge", a college mental health platform.
A student named ${studentName} (${studentIdCode}) has just completed a GAD-7 anxiety assessment.
Their raw answers (0=Not at all, 1=Several days, 2=More than half the days, 3=Nearly every day):
${JSON.stringify(gad7Answers)}

Their self-reported daily mood today is: ${dailyMood !== null ? `${dailyMood} out of 5 (1=Sad, 5=Happy)` : 'Unknown'}.

Please act as a clinical scoring algorithm and analyze this data. Calculate their GAD-7 score based on the answers (sum of q1 to q7).
Then, return a JSON object with EXACTLY these keys and types:
1. "gad7Score": (Number) The sum of the 7 answers, from 0 to 21.
2. "wellnessScore": (Number) A general wellness score from 0 to 100 (where 100 is perfect health).
3. "stressLevel": (String) Must be exactly one of: "LOW", "MODERATE", "HIGH", "SEVERE".
4. "anxietySeverity": (String) Must be exactly one of: "Minimal", "Mild", "Moderate", "Severe".
5. "riskPriority": (String) Must be exactly one of: "LOW", "MEDIUM", "HIGH".
6. "isCrisis": (Boolean) true if gad7Score >= 15 or if the student is in immediate danger.
7. "aiSummary": (String) A 2-3 sentence summary of their current mental state, mentioning their name and ID.
8. "suggestedActivities": (Array of Strings) 2-3 short, actionable strings (e.g., "5-Minute Box Breathing").
9. "whyThisScore": (String) A brief explanation of how their specific answers and mood contributed to their anxiety indicators.

Return ONLY the raw JSON object, without any markdown formatting, backticks, or extra text.
`;

    // TERMINAL LOGGING - Inputs
    console.log('================ GEMINI AI ASSESSMENT ================');
    console.log('[INPUT] Student:', studentName, '(', studentIdCode, ')');
    console.log('[INPUT] Daily Mood:', dailyMood);
    console.log('[INPUT] GAD-7 Answers:', JSON.stringify(gad7Answers));
    console.log('[INPUT] Sending Prompt to Gemini API...');

    const response = await aiClient.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
    });

    if (response.text) {
      let cleanedJson = response.text.replace(/```json/gi, '').replace(/```/gi, '').trim();
      
      // TERMINAL LOGGING - Outputs
      console.log('[OUTPUT] Received raw text from Gemini API:');
      console.log(cleanedJson);
      
      const parsed = JSON.parse(cleanedJson);
      
      console.log('[OUTPUT] Parsed AI Evaluation Result:');
      console.log(JSON.stringify(parsed, null, 2));
      console.log('======================================================');

      return {
        gad7Score: Number(parsed.gad7Score) || 0,
        wellnessScore: Number(parsed.wellnessScore) || 50,
        stressLevel: parsed.stressLevel || 'LOW',
        anxietySeverity: parsed.anxietySeverity || 'Minimal',
        riskPriority: parsed.riskPriority || 'LOW',
        isCrisis: Boolean(parsed.isCrisis),
        aiSummary: parsed.aiSummary || '',
        suggestedActivities: Array.isArray(parsed.suggestedActivities) ? parsed.suggestedActivities : [],
        whyThisScore: parsed.whyThisScore || ''
      };
    }
  } catch (error: any) {
    logger.error(`Gemini Assessment Eval Error: ${error.message}`);
    console.log('======================================================');
  }
  return null;
}
