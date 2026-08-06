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

  let botReply = '';

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are MindBridge AI, a supportive and empathetic mental health assistant for college students. Keep answers concise, grounding, and helpful. User message: "${userMessage}"`,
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
