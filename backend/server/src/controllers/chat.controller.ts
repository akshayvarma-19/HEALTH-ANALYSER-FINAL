import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { handleChatMessage } from '../services/gemini.service';
import { prisma } from '../config/db';

export async function chatController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Message string is required' });
    }

    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const reply = await handleChatMessage(student.id, message);

    return res.status(200).json({
      success: true,
      reply,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Chat service error' });
  }
}

export async function getChatHistoryController(req: AuthenticatedRequest, res: Response) {
  try {
    const studentUserId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId: studentUserId } });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const history = await prisma.chatHistory.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });

    return res.status(200).json({
      success: true,
      history: history.map(h => ({
        id: h.id,
        sender: h.sender,
        text: h.message,
        timestamp: h.createdAt,
      })),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to retrieve chat history' });
  }
}
