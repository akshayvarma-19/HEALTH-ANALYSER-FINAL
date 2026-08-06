import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'mindbridge_secret_key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'mindbridge_refresh_secret_key';

export interface TokenPayload {
  userId: string;
  username: string;
  role: 'STUDENT' | 'COUNSELOR' | 'INSTITUTION';
  studentId?: string;
  counselorId?: string;
  institutionId?: string;
}

export function generateTokens(payload: TokenPayload) {
  const accessToken = jwt.sign({ ...payload, rnd: Math.random() }, JWT_SECRET, { expiresIn: '1d' });
  const refreshToken = jwt.sign({ ...payload, rnd: Math.random() }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
}
