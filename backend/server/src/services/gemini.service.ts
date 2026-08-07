import { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import { prisma } from '../config/db';
import { logger } from '../config/logger';

import Groq from 'groq-sdk';

const apiKey = process.env.GEMINI_API_KEY;
const groqApiKey = process.env.GROQ_API_KEY;

let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiClient = new GoogleGenAI({ apiKey });
  } catch (err) {
    logger.warn('Failed to initialize GoogleGenAI client with key');
  }
}

let groqClient: Groq | null = null;
if (groqApiKey) {
  try {
    groqClient = new Groq({ apiKey: groqApiKey });
  } catch (err) {
    logger.warn('Failed to initialize Groq client with key');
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

  // Query the student's latest assessment to provide context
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

  if (groqClient) {
    try {
      const response = await groqClient.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `You are MindBridge AI, a supportive and empathetic mental health assistant for college students. Keep answers concise, grounding, and helpful. Use the context provided to personalize your responses.${contextString}`
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        model: 'llama-3.1-8b-instant',
      });
      botReply = response.choices[0]?.message?.content || 'I am here to support you. How can I assist you further?';
    } catch (error: any) {
      logger.error(`Groq API Error: ${error.message}`);
      botReply = generateFallbackResponse(userMessage);
    }
  } else {
    logger.warn('Groq client not initialized, using fallback response');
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

export async function generateFollowUpQuestions(studentName: string, previousContext: string): Promise<string[]> {
  if (!groqClient) {
    // Fallback to default GAD-7 questions if Groq is not configured
    return [
      "Feeling nervous, anxious or on edge over the last 2 weeks?",
      "Not being able to stop or control worrying?",
      "Worrying too much about different things?",
      "Trouble relaxing?",
      "Being so restless that it is hard to sit still?",
      "Becoming easily annoyed or irritable?",
      "Feeling afraid as if something awful might happen?"
    ];
  }

  const prompt = `You are MindBridge AI, a clinical assistant.
The student ${studentName} is returning for a new assessment. 
Here is their previous assessment context:
${previousContext}

Generate exactly 7 new psychological assessment questions to check their current status. 
Focus on follow-ups to their previous issues, while keeping the questions broadly applicable to stress, anxiety, or mood.
The questions must be answerable on a scale of 0 to 3 (0=Not at all, 1=Several days, 2=More than half the days, 3=Nearly every day).
Return ONLY a raw JSON array of 7 strings (the questions). Do not include any other text or markdown formatting.`;

  try {
    const response = await groqClient.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.1-8b-instant',
    });

    if (response.choices[0]?.message?.content) {
      const cleaned = response.choices[0].message.content.replace(/```json/gi, '').replace(/```/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length === 7) {
        return parsed.map(String);
      }
    }
  } catch (error: any) {
    logger.error(`Groq Question Gen Error: ${error.message}`);
  }

  // Fallback if AI fails
  return [
    "Feeling nervous, anxious or on edge recently?",
    "How often have you been unable to stop worrying?",
    "Worrying too much about different things?",
    "Have you had trouble relaxing?",
    "Being so restless that it is hard to sit still?",
    "Becoming easily annoyed or irritable?",
    "Feeling afraid as if something awful might happen?"
  ];
}

export async function evaluateAssessment(
  questionsAndAnswers: { question: string, answer: number }[], 
  dailyMood: number | null, 
  studentName: string, 
  studentIdCode: string
): Promise<{ 
  gad7Score: number;
  wellnessScore: number;
  stressLevel: 'LOW' | 'MODERATE' | 'HIGH';
  anxietySeverity: 'Minimal' | 'Mild' | 'Moderate' | 'Severe';
  riskPriority: 'LOW' | 'MEDIUM' | 'HIGH';
  isCrisis: boolean;
  aiSummary: string; 
  suggestedActivities: string[]; 
  whyThisScore: string 
} | null> {
  if (!groqClient) return null;
  
  try {
    const prompt = `
You are a clinical AI assistant for "MindBridge", a college mental health platform.
A student named ${studentName} (${studentIdCode}) has just completed a psychological assessment.
Their questions and answers (0=Not at all, 1=Several days, 2=More than half the days, 3=Nearly every day):
${JSON.stringify(questionsAndAnswers, null, 2)}

Their self-reported daily mood today is: ${dailyMood !== null ? `${dailyMood} out of 5 (1=Sad, 5=Happy)` : 'Unknown'}.

Please act as a clinical scoring algorithm and analyze this data. Calculate their GAD-7 style score by summing the answer values (0 to 21 total).
Then, return a JSON object with EXACTLY these keys and types:
1. "gad7Score": (Number) The sum of the 7 answers, from 0 to 21.
2. "wellnessScore": (Number) A general wellness score from 0 to 100 (where 100 is perfect health).
3. "stressLevel": (String) Must be exactly one of: "LOW", "MODERATE", "HIGH". Calculate this carefully based on the gad7Score (e.g., LOW for 0-4, MODERATE for 5-9, HIGH for 10+).
4. "anxietySeverity": (String) Must be exactly one of: "Minimal", "Mild", "Moderate", "Severe".
5. "riskPriority": (String) Must be exactly one of: "LOW", "MEDIUM", "HIGH".
6. "isCrisis": (Boolean) true if gad7Score >= 15 or if the student is in immediate danger.
7. "aiSummary": (String) A 2-3 sentence summary of their current mental state, mentioning their name and ID.
8. "suggestedActivities": (Array of Strings) 2-3 short, actionable strings (e.g., "5-Minute Box Breathing").
9. "whyThisScore": (String) A brief explanation of how their specific answers and mood contributed to their anxiety indicators.

Return ONLY the raw JSON object, without any markdown formatting, backticks, or extra text.
`;

    // TERMINAL LOGGING - Inputs
    console.log('================ GROQ AI ASSESSMENT ================');
    console.log('[INPUT] Student:', studentName, '(', studentIdCode, ')');
    console.log('[INPUT] Daily Mood:', dailyMood);
    console.log('[INPUT] Answers:', JSON.stringify(questionsAndAnswers));
    console.log('[INPUT] Sending Prompt to Groq API...');

    const response = await groqClient.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      model: 'llama-3.1-8b-instant',
    });

    if (response.choices[0]?.message?.content) {
      let cleanedJson = response.choices[0].message.content.replace(/```json/gi, '').replace(/```/gi, '').trim();
      
      // TERMINAL LOGGING - Outputs
      console.log('[OUTPUT] Received raw text from Groq API:');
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
    logger.error(`Groq Assessment Eval Error: ${error.message}`);
    console.log('======================================================');
  }
  return null;
}
