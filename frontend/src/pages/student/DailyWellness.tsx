import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import {
  Activity,
  Zap,
  Droplet,
  Moon,
  Flame,
  Award,
  Plus,
  Minus,
  CheckCircle2,
  Calendar,
  Lock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const DailyWellness: React.FC = () => {
  const { dailyLogs, badges, addDailyLog, addNotification } = useMindBridge();

  const [water, setWater] = useState(1500); // in ml
  const [sleep, setSleep] = useState(7); // hours
  const [exercise, setExercise] = useState(30); // minutes
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [checkInDone, setCheckInDone] = useState(false);

  const habits = [
    { id: 'meditation', label: '🧘 10m Meditation' },
    { id: 'reading', label: '📖 Read a book' },
    { id: 'stretching', label: '🤸 Light stretching' },
    { id: 'gratefulness', label: '🙏 Log 3 grateful things' }
  ];

  const handleToggleHabit = (habitId: string) => {
    setSelectedHabits(prev =>
      prev.includes(habitId) ? prev.filter(h => h !== habitId) : [...prev, habitId]
    );
  };

  const handleWaterChange = (amount: number) => {
    setWater(prev => Math.max(0, prev + amount));
  };

  const handleSubmitCheckIn = () => {
    addDailyLog({
      mood: 4, // default safe mood
      waterIntake: water,
      sleepHours: sleep,
      exerciseMins: exercise,
      habitsCompleted: selectedHabits
    });
    setCheckInDone(true);
    setTimeout(() => {
      setCheckInDone(false);
      setSelectedHabits([]);
    }, 3000);
  };

  // Chart data: sleep hours per day
  const sleepChartData = [...dailyLogs]
    .reverse()
    .map(log => ({
      date: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
      Hours: log.sleepHours
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Activity className="h-6 w-6 text-gov-blue-600" />
            <span>Daily Wellness Desk</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Log habits, count hydration intake, and track wellness achievements.</p>
        </div>
        <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-semibold">
          <Zap className="h-4.5 w-4.5 text-amber-500 fill-amber-400" />
          <span>Active Streak: {dailyLogs.length} Days</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Grid: Check-in Panel */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="space-y-6 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Daily Check-in</h3>

            <div className="space-y-5">
              {/* Hydration Tracker */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <div className="flex gap-3">
                  <div className="p-2.5 bg-gov-blue-50 text-gov-blue-600 rounded-lg flex-shrink-0">
                    <Droplet className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Hydration Logger</h4>
                    <p className="text-[10px] text-slate-500">Track water intake. Goal: 2,500ml</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleWaterChange(-250)}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 hover:border-gov-blue-400 flex items-center justify-center text-slate-600 font-bold focus:outline-none"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-black text-slate-800 min-w-[70px] text-center">
                    {water} ml
                  </span>
                  <button
                    onClick={() => handleWaterChange(250)}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 hover:border-gov-blue-400 flex items-center justify-center text-slate-600 font-bold focus:outline-none"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Sleep Duration */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <div className="flex gap-3">
                  <div className="p-2.5 bg-gov-teal-50 text-gov-teal-600 rounded-lg flex-shrink-0">
                    <Moon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Sleep Duration</h4>
                    <p className="text-[10px] text-slate-500">Track sleeping patterns. Goal: 7-8 hrs</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <input
                    type="range"
                    min="3"
                    max="12"
                    step="0.5"
                    value={sleep}
                    onChange={e => setSleep(parseFloat(e.target.value))}
                    className="w-full sm:w-32 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-gov-blue-600"
                  />
                  <span className="text-xs font-black text-slate-800 min-w-[50px] text-right">
                    {sleep} hrs
                  </span>
                </div>
              </div>

              {/* Exercise duration */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                <div className="flex gap-3">
                  <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg flex-shrink-0">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Physical Activity</h4>
                    <p className="text-[10px] text-slate-500">Track active minutes. Goal: 30 mins</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
                  <input
                    type="number"
                    min="0"
                    max="180"
                    value={exercise}
                    onChange={e => setExercise(parseInt(e.target.value) || 0)}
                    className="w-20 px-2 py-1 text-xs border border-slate-300 rounded-lg text-center font-bold text-slate-800"
                  />
                  <span className="text-xs font-semibold text-slate-500">minutes</span>
                </div>
              </div>

              {/* Habits Checkboxes */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700">Select Completed Habits:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {habits.map(h => {
                    const isChecked = selectedHabits.includes(h.id);
                    return (
                      <button
                        key={h.id}
                        onClick={() => handleToggleHabit(h.id)}
                        className={`py-3 px-4 border text-xs font-bold rounded-xl text-left flex items-center gap-3 transition-all focus:outline-none ${
                          isChecked
                            ? 'bg-gov-blue-600 text-white border-gov-blue-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`h-4 w-4 rounded border flex items-center justify-center text-[10px] ${
                          isChecked ? 'bg-white border-white text-gov-blue-600' : 'bg-white border-slate-300'
                        }`}>
                          {isChecked && '✓'}
                        </span>
                        <span>{h.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              {checkInDone ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Check-in submitted! Streak extended.</span>
                </div>
              ) : (
                <Button
                  variant="primary"
                  className="text-xs py-2 px-5 font-semibold"
                  onClick={handleSubmitCheckIn}
                >
                  Submit Check-in Log
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Right Grid: Badges Showcase & Chart */}
        <div className="space-y-4">
          {/* Badge Display */}
          <Card className="space-y-4 bg-white border border-slate-200">
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Award className="h-5 w-5 text-gov-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">My Badges</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {badges.map(b => {
                const isUnlocked = !!b.unlockedAt;
                return (
                  <div
                    key={b.id}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                      isUnlocked
                        ? 'bg-gov-teal-50/20 border-gov-teal-200 text-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                    }`}
                    title={b.description}
                  >
                    <div className={`p-2 rounded-lg mb-2 relative ${
                      isUnlocked ? 'bg-gov-teal-100 text-gov-teal-700' : 'bg-slate-200 text-slate-400'
                    }`}>
                      {/* Check category icon matches name */}
                      <Activity className="h-5 w-5" />
                      {!isUnlocked && (
                        <div className="absolute -top-1 -right-1 bg-slate-400 text-white rounded-full p-0.5">
                          <Lock className="h-2 w-2" />
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] font-bold leading-tight block">{b.name}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Sleep Analytics Chart */}
          <Card className="bg-white border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 mb-4">Sleep Log (Last 7 checks)</h3>
            <div className="h-40 w-full text-[10px]">
              {sleepChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sleepChartData} margin={{ top: 5, right: 5, left: -30, bottom: 0 }}>
                    <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} />
                    <YAxis stroke="#94a3b8" tickLine={false} domain={[0, 12]} />
                    <Tooltip />
                    <Bar dataKey="Hours" fill="#0d9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                  No sleep patterns logged yet.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default DailyWellness;
