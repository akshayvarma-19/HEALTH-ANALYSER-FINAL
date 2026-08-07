const API_BASE_URL = '/api';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    role: 'student' | 'counselor' | 'institution';
    name: string;
    email: string;
    username: string;
  };
}

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    const sessionStr = sessionStorage.getItem('mindbridge_auth');
    if (sessionStr) {
      try {
        const parsed = JSON.parse(sessionStr);
        this.accessToken = parsed.accessToken || null;
        this.refreshToken = parsed.refreshToken || null;
      } catch (e) {}
    }
  }

  public setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
  }

  public clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    sessionStorage.removeItem('mindbridge_auth');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    let response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && this.refreshToken) {
      const refreshed = await this.refreshTokens();
      if (refreshed) {
        headers['Authorization'] = `Bearer ${this.accessToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
        });
      }
    }

    let data;
    try {
      data = await response.json();
    } catch (e) {
      if (!response.ok) {
        throw new Error(`API Request Failed with status ${response.status}`);
      }
      return {} as T;
    }

    if (!response.ok || data.success === false) {
      throw new Error(data.message || 'API Request Failed');
    }
    return data as T;
  }

  private async refreshTokens(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
      const data = await res.json();
      if (res.ok && data.accessToken) {
        this.setTokens(data.accessToken, data.refreshToken || this.refreshToken);
        const sessionStr = sessionStorage.getItem('mindbridge_auth');
        if (sessionStr) {
          const parsed = JSON.parse(sessionStr);
          parsed.accessToken = data.accessToken;
          parsed.refreshToken = data.refreshToken || this.refreshToken;
          sessionStorage.setItem('mindbridge_auth', JSON.stringify(parsed));
        }
        return true;
      }
    } catch (e) {
      this.clearTokens();
    }
    return false;
  }

  // Auth Methods
  public async login(role: string, usernameInput: string, passwordInput: string): Promise<AuthSession> {
    const data = await this.request<AuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ role, username: usernameInput, password: passwordInput }),
    });
    this.setTokens(data.accessToken, data.refreshToken);
    sessionStorage.setItem('mindbridge_auth', JSON.stringify(data));
    return data;
  }

  public async registerStudent(payload: { name: string; username?: string; studentId: string; password: string; mobileNumber: string }): Promise<any> {
    return this.request('/auth/student/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async registerCounselor(payload: { counselorName: string; username?: string; counselorId: string; password: string; mobileNumber: string }): Promise<any> {
    return this.request('/auth/counselor/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async registerInstitution(payload: { username?: string; institutionId: string; password: string }): Promise<any> {
    return this.request('/auth/institution/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  public async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
    } catch (e) {}
    this.clearTokens();
  }

  // Student API
  public async submitAssessment(answers: Record<string, number>): Promise<any> {
    return this.request('/student/assessment', {
      method: 'POST',
      body: JSON.stringify(answers),
    });
  }

  public async getAssessmentHistory(): Promise<any> {
    return this.request('/student/assessments');
  }

  public async getAssessmentQuestions(): Promise<any> {
    return this.request('/student/assessment-questions');
  }

  public async bookAppointment(appointment: { counselorId?: string; date: string; timeSlot: string; mode?: string }): Promise<any> {
    return this.request('/student/appointments', {
      method: 'POST',
      body: JSON.stringify(appointment),
    });
  }

  public async addDailyLog(log: { mood: number; waterIntake: number; sleepHours: number; exerciseMins: number; habitsCompleted: string[] }): Promise<any> {
    return this.request('/student/daily-log', {
      method: 'POST',
      body: JSON.stringify(log),
    });
  }

  public async getDailyLogs(): Promise<any> {
    return this.request('/student/daily-logs');
  }

  public async getStudentCounselors(): Promise<any> {
    return this.request('/student/counselors');
  }

  public async getStudentAppointments(): Promise<any> {
    return this.request('/student/appointments');
  }

  public async getLiveKitToken(roomName: string): Promise<any> {
    return this.request(`/chat/livekit-token?room=${encodeURIComponent(roomName)}`);
  }

  // Counselor API
  public async getCounselorAppointments(): Promise<any> {
    return this.request('/counselor/appointments');
  }

  public async updateAppointmentStatus(appointmentId: string, status: string): Promise<any> {
    return this.request(`/counselor/appointments/${appointmentId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: status.toUpperCase() }),
    });
  }

  public async getCounselorCases(): Promise<any> {
    return this.request('/counselor/cases');
  }

  public async submitCounselorComplaint(category: string, subject: string, description: string): Promise<any> {
    return this.request('/counselor/complaints', {
      method: 'POST',
      body: JSON.stringify({ category, subject, description }),
    });
  }

  public async getCounselorComplaints(): Promise<any> {
    return this.request('/counselor/complaints');
  }

  public async getCounselorProfile(): Promise<any> {
    return this.request('/counselor/profile');
  }

  public async updateCounselorProfile(data: { status?: string; availability?: string }): Promise<any> {
    return this.request('/counselor/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Institution API
  public async getInstitutionAnalytics(): Promise<any> {
    return this.request('/institution/analytics');
  }

  public async getInstitutionCounselors(): Promise<any> {
    return this.request('/institution/counselors');
  }

  public async getInstitutionComplaints(): Promise<any> {
    return this.request('/institution/complaints');
  }

  public async resolveComplaint(complaintId: string, resolutionNote?: string): Promise<any> {
    return this.request(`/institution/complaints/${complaintId}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ resolutionNote }),
    });
  }

  // Gemini Chat API
  public async sendChatMessage(message: string): Promise<any> {
    return this.request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  public async getChatHistory(): Promise<any> {
    return this.request('/chat/history');
  }
}

export const apiClient = new ApiClient();
