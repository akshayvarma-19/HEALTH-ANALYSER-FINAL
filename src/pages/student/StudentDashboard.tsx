import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  BrainCircuit,
  CalendarDays,
  MessageSquareMore,
  Activity,
  Heart,
  TrendingUp,
  Calendar,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    appointments, 
    assessments, 
    dailyLogs, 
    addDailyLog,
    addNotification
  } = useMindBridge();

  const [activeMood, setActiveMood] = useState<number | null>(null);
  const [moodLogged, setMoodLogged] = useState(false);

  // Get latest assessment
  const latestAssessment = assessments[0];
  
  // Calculate consecutive streak (mock simple count of logs)
  const streak = dailyLogs.length;

  // Get upcoming appointment
  const upcomingAppointment = appointments.find(ap => ap.status === 'Approved' || ap.status === 'Pending');

  // Chart data: transform daily logs
  const chartData = [...dailyLogs]
    .reverse()
    .map(log => ({
      date: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
      Mood: log.mood,
      Sleep: log.sleepHours,
      Water: log.waterIntake / 500 // scale down water for chart readability
    }));

  const handleMoodSubmit = (moodValue: number) => {
    setActiveMood(moodValue);
    setMoodLogged(true);
    // Add to context logs
    addDailyLog({
      mood: moodValue,
      waterIntake: 1500,
      sleepHours: 7,
      exerciseMins: 20,
      habitsCompleted: ['meditation']
    });
    addNotification('Mood Logged', `You rated your mood as ${moodValue}/5 today. Keep it up!`, 'success');
  };

  const getWellnessScoreLabel = (score: number) => {
    if (score >= 80) return { label: 'Optimal', color: 'success' };
    if (score >= 60) return { label: 'Good', color: 'primary' };
    if (score >= 40) return { label: 'Moderate', color: 'warning' };
    return { label: 'Risk Alert', color: 'danger' };
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-soft">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>Welcome back, Student</span>
            <Sparkles className="h-5 w-5 text-gov-teal-500 animate-pulse" />
          </h2>
          <p className="text-xs text-slate-500 font-medium">How are you feeling today? Take a second to check in.</p>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs text-slate-600 font-semibold max-w-sm">
          <Heart className="h-4.5 w-4.5 text-red-500 flex-shrink-0" />
          <span>"Your mental health is a priority, not an option. Take one breath at a time."</span>
        </div>
      </div>

      {/* Primary Analytics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Mood Log Card */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Daily Mood Tracker</h3>
            <p className="text-xs text-slate-500 mb-4">Log your mood to track trends over time.</p>
            
            {moodLogged ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center gap-2 text-center text-xs text-slate-600 font-medium">
                <CheckCircle2 className="h-8 w-8 text-gov-teal-600" />
                <span>Thanks for logging your mood today!</span>
                <span className="text-[10px] text-slate-400">Score of {activeMood}/5 has been saved.</span>
              </div>
            ) : (
              <div className="flex justify-between items-center gap-2 pt-2">
                {[
                  { val: 1, label: '😢' },
                  { val: 2, label: '🙁' },
                  { val: 3, label: '😐' },
                  { val: 4, label: '🙂' },
                  { val: 5, label: '😀' }
                ].map(m => (
                  <button
                    key={m.val}
                    onClick={() => handleMoodSubmit(m.val)}
                    className="h-12 w-12 rounded-xl border border-slate-200 hover:border-gov-blue-500 hover:bg-gov-blue-50/20 text-xl transition-all focus:outline-none flex items-center justify-center"
                    title={`Rate mood ${m.val}/5`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-4 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Anonymized tracking enabled</span>
            <span>Last checked: Today</span>
          </div>
        </Card>

        {/* Wellness Score Card */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Your Wellness Level</h3>
            <p className="text-xs text-slate-500 mb-4">Calculated from your latest AI Consultation.</p>
            
            {latestAssessment ? (
              <div className="flex items-center gap-5 pt-1">
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-100"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-gov-teal-600 animate-draw"
                      strokeDasharray={`${latestAssessment.wellnessScore}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-lg font-extrabold text-slate-900">
                    {latestAssessment.wellnessScore}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-700">Status:</span>
                    <Badge variant={getWellnessScoreLabel(latestAssessment.wellnessScore).color as any}>
                      {getWellnessScoreLabel(latestAssessment.wellnessScore).label}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Stress rating: <span className="font-semibold text-slate-700">{latestAssessment.stressLevel}</span>. Sleep is {latestAssessment.sleepQuality.toLowerCase()}.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center text-xs text-slate-500">
                No assessments taken yet. Take an AI consultation to calculate your score.
              </div>
            )}
          </div>
          <div className="mt-4 border-t border-slate-100 pt-2 flex items-center justify-between">
            <button 
              onClick={() => navigate('/student/assessment')}
              className="text-xs text-gov-blue-600 hover:text-gov-blue-800 font-bold focus:outline-none"
            >
              Analyze Wellbeing →
            </button>
            <span className="text-[10px] text-slate-400">Confidence: {latestAssessment?.confidence || 90}%</span>
          </div>
        </Card>

        {/* Streak & Badges Card */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Check-in Progress</h3>
            <p className="text-xs text-slate-500 mb-4">Maintain your daily wellness streak!</p>
            
            <div className="flex items-center gap-4 pt-1">
              <div className="h-16 w-16 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center flex-shrink-0 border border-amber-200">
                <Zap className="h-10 w-10 fill-amber-400 text-amber-500" />
              </div>
              <div className="space-y-1">
                <div className="text-xl font-black text-slate-900">{streak} Days</div>
                <div className="text-xs font-semibold text-slate-600">Consecutive log streak</div>
                <p className="text-[9px] text-slate-400">Unlock custom badges by checking in daily.</p>
              </div>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-2 flex items-center justify-between">
            <button 
              onClick={() => navigate('/student/wellness')}
              className="text-xs text-gov-blue-600 hover:text-gov-blue-800 font-bold focus:outline-none"
            >
              Check Habits Log →
            </button>
            <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-semibold">Active</span>
          </div>
        </Card>
      </div>

      {/* Chart & Upcoming Appointment Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend Chart */}
        <div className="lg:col-span-2 border border-slate-200 rounded-xl bg-white p-6 shadow-soft flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Weekly Wellbeing Analytics</h3>
              <p className="text-xs text-slate-500">Aggregate daily mood ratings, water tracker, and sleep index.</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gov-blue-600"></span>
                <span className="text-slate-600">Mood (1-5)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gov-teal-600"></span>
                <span className="text-slate-600">Sleep (hrs)</span>
              </div>
            </div>
          </div>

          <div className="h-60 w-full text-xs">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} domain={[0, 10]} />
                  <Tooltip />
                  <Area type="monotone" dataKey="Mood" stroke="#1d75c7" strokeWidth={2} fill="#e1edf8" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="Sleep" stroke="#0d9488" strokeWidth={2} fill="#ccfbf1" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                Log habits for a few days to generate your trends.
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Appointment */}
        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">Appointment Desk</h3>
            <p className="text-xs text-slate-500 mb-4">Log of active, scheduled counseling slots.</p>
            
            {upcomingAppointment ? (
              <div className="space-y-4 pt-1">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={upcomingAppointment.status === 'Approved' ? 'success' : 'warning'}>
                      {upcomingAppointment.status === 'Approved' ? 'Confirmed' : 'Pending Approval'}
                    </Badge>
                    <Badge variant="primary" className="uppercase font-semibold">
                      {upcomingAppointment.mode}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="font-semibold text-slate-700">{upcomingAppointment.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>Time: {upcomingAppointment.timeSlot}</span>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 italic">
                  Note: A secure meeting link or room detail will be sent upon confirmation.
                </p>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-2">
                <CalendarDays className="h-8 w-8 text-slate-300" />
                <span>No upcoming appointments.</span>
                <span className="text-[10px] text-slate-400">Book a session with a campus counselor.</span>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => navigate('/student/appointments')}
            >
              Manage Appointments
            </Button>
          </div>
        </Card>
      </div>

      {/* Quick Actions Portal */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 mb-3">Wellness Resource Center</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div
            onClick={() => navigate('/student/assessment')}
            className="bg-white border border-slate-200 rounded-xl p-4 text-left cursor-pointer hover:border-gov-blue-500 hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200 mb-3">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-800">AI Consultation</h4>
            <p className="text-[10px] text-slate-500 mt-1">Multi-step wellbeing check</p>
          </div>

          <div
            onClick={() => navigate('/student/wellness')}
            className="bg-white border border-slate-200 rounded-xl p-4 text-left cursor-pointer hover:border-gov-blue-500 hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200 mb-3">
              <Activity className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-800">Daily Wellness</h4>
            <p className="text-[10px] text-slate-500 mt-1">Hydration & habit logging</p>
          </div>

          <div
            onClick={() => navigate('/student/chat')}
            className="bg-white border border-slate-200 rounded-xl p-4 text-left cursor-pointer hover:border-gov-blue-500 hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200 mb-3">
              <MessageSquareMore className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-800">AI Chat Assist</h4>
            <p className="text-[10px] text-slate-500 mt-1">Chatbot coping support</p>
          </div>

          <div
            onClick={() => navigate('/student/appointments')}
            className="bg-white border border-slate-200 rounded-xl p-4 text-left cursor-pointer hover:border-gov-blue-500 hover:shadow-soft hover:-translate-y-0.5 transition-all duration-200 group"
          >
            <div className="p-2 bg-gov-blue-50 text-gov-blue-600 rounded-lg w-fit group-hover:bg-gov-blue-600 group-hover:text-white transition-colors duration-200 mb-3">
              <CalendarDays className="h-5 w-5" />
            </div>
            <h4 className="text-xs font-bold text-slate-800">Book Session</h4>
            <p className="text-[10px] text-slate-500 mt-1">Schedule counselor hours</p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default StudentDashboard;
