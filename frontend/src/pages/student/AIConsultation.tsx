import React, { useState, useEffect } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { PrivacyNotice } from '../../components/shared/PrivacyNotice';
import {
  Brain,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  Calendar,
  ThumbsUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Question {
  id: string;
  category: string;
  question: string;
  type: 'select' | 'slider' | 'multi-select' | 'yes-no' | 'number';
  options?: { val: any; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

export const AIConsultation: React.FC = () => {
  const navigate = useNavigate();
  const { submitAssessment, counselors, bookAppointment } = useMindBridge();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<any>({});

  const [results, setResults] = useState<any>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const gad7Options = [
    { val: 0, label: 'Not at all (0)' },
    { val: 1, label: 'Several days (1)' },
    { val: 2, label: 'More than half the days (2)' },
    { val: 3, label: 'Nearly every day (3)' }
  ];

  useEffect(() => {
    import('../../api/client').then(({ apiClient }) => {
      apiClient.getAssessmentQuestions().then(res => {
        if (res && res.success && res.questions && res.questions.length > 0) {
          const dynamicQuestions: Question[] = res.questions.map((qText: string, index: number) => ({
            id: `q${index + 1}`,
            category: `Assessment (${index + 1}/7)`,
            question: qText,
            type: 'select',
            options: gad7Options
          }));
          setQuestions(dynamicQuestions);
          
          const initialAnswers: any = {};
          dynamicQuestions.forEach(q => { initialAnswers[q.id] = 0; });
          setAnswers(initialAnswers);
        } else {
          // Fallback to default
          const defaultQuestions: Question[] = [
            { id: 'q1', category: 'Assessment (1/7)', question: 'Feeling nervous, anxious or on edge over the last 2 weeks:', type: 'select', options: gad7Options },
            { id: 'q2', category: 'Assessment (2/7)', question: 'Not being able to stop or control worrying:', type: 'select', options: gad7Options },
            { id: 'q3', category: 'Assessment (3/7)', question: 'Worrying too much about different things:', type: 'select', options: gad7Options },
            { id: 'q4', category: 'Assessment (4/7)', question: 'Trouble relaxing:', type: 'select', options: gad7Options },
            { id: 'q5', category: 'Assessment (5/7)', question: 'Being so restless that it is hard to sit still:', type: 'select', options: gad7Options },
            { id: 'q6', category: 'Assessment (6/7)', question: 'Becoming easily annoyed or irritable:', type: 'select', options: gad7Options },
            { id: 'q7', category: 'Assessment (7/7)', question: 'Feeling afraid as if something awful might happen:', type: 'select', options: gad7Options }
          ];
          setQuestions(defaultQuestions);
          
          const initialAnswers: any = {};
          defaultQuestions.forEach(q => { initialAnswers[q.id] = 0; });
          setAnswers(initialAnswers);
        }
        setIsLoading(false);
      }).catch(err => {
        console.error("Failed to load questions", err);
        setIsLoading(false);
      });
    });
  }, []);

  if (isLoading || questions.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-slate-500">Generating your personalized assessment...</p>
        </div>
      </div>
    );
  }

  const activeQuestion = questions[currentStep];

  const handleSelectAnswer = (value: any) => {
    setAnswers((prev: any) => ({ ...prev, [activeQuestion.id]: value }));
  };

  const handleToggleAnxiety = (value: string) => {
    setAnswers((prev: any) => {
      const currentList = prev.anxiety || [];
      const updatedList = currentList.includes(value)
        ? currentList.filter((item: string) => item !== value)
        : [...currentList, value];
      return { ...prev, anxiety: updatedList };
    });
  };

  const handleNext = async () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Calculate and save assessment via Context / API
      const formattedAnswers = questions.map(q => ({
        questionText: q.question,
        value: answers[q.id]
      }));
      const res = await submitAssessment({ answers: formattedAnswers });
      setResults(res);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Instantly book session with recommended counselor
  const handleQuickBook = (counselorId: string) => {
    const counselor = counselors.find(c => c.id === counselorId);
    if (!counselor) return;

    bookAppointment({
      studentId: 'STU-CURRENT',
      studentName: 'Amit R. (Anonymous ID: STU-CURRENT)',
      counselorId,
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
      timeSlot: counselor.availability[0] || '09:00 - 10:00',
      mode: 'Video'
    });

    setBookingSuccess(true);
  };

  const progressPercent = Math.round(((currentStep + 1) / questions.length) * 100);
  const recommendedCounselor = counselors.find(c => c.id === results?.recommendedCounselorId);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Brain className="h-6 w-6 text-gov-blue-600" />
            <span>AI Wellness Consultation</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">Anonymous, data-encrypted diagnostic checklist wizard.</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
          <ShieldCheck className="h-4.5 w-4.5 text-gov-teal-600" />
          <span>Confidential Session</span>
        </div>
      </div>

      {!results ? (
        <div className="max-w-xl mx-auto space-y-6 pt-4">
          {/* Progress Indicator */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Section: {activeQuestion.category}</span>
              <span>Step {currentStep + 1} of {questions.length}</span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-gov-blue-600 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <Card className="min-h-[250px] flex flex-col justify-between p-8 border-slate-300/80 shadow-md">
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                {activeQuestion.category}
              </h3>
              <p className="text-base font-bold text-slate-900 leading-snug">
                {activeQuestion.question}
              </p>

              {/* Answer Input Renderers */}
              <div className="pt-2">
                {/* SELECT (Mood, Stress, Pressure, Loneliness) */}
                {activeQuestion.type === 'select' && activeQuestion.options && (
                  <div className={`grid ${activeQuestion.id === 'stress' || activeQuestion.id === 'academic' ? 'grid-cols-5 md:grid-cols-10' : 'grid-cols-1 md:grid-cols-2'} gap-3`}>
                    {activeQuestion.options.map(opt => {
                      const isSelected = answers[activeQuestion.id] === opt.val;
                      return (
                        <button
                          key={opt.val}
                          onClick={() => handleSelectAnswer(opt.val)}
                          className={`py-3 px-4 text-xs font-semibold rounded-lg border text-center transition-all focus:outline-none ${
                            isSelected
                              ? 'bg-gov-blue-600 text-white border-gov-blue-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-gov-blue-400 hover:bg-slate-50/50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* SLIDER (Sleep Hours) */}
                {activeQuestion.type === 'slider' && (
                  <div className="space-y-4 px-2">
                    <input
                      type="range"
                      min={activeQuestion.min}
                      max={activeQuestion.max}
                      step={activeQuestion.step}
                      value={answers.sleep}
                      onChange={e => handleSelectAnswer(parseFloat(e.target.value))}
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-gov-blue-600"
                    />
                    <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
                      <span>0 hrs</span>
                      <span className="text-sm font-bold text-gov-blue-600 bg-gov-blue-50 border border-gov-blue-200 px-3 py-1 rounded-lg">
                        {answers.sleep} Hours Sleep
                      </span>
                      <span>12 hrs</span>
                    </div>
                  </div>
                )}

                {/* MULTI-SELECT (Anxiety symptoms) */}
                {activeQuestion.type === 'multi-select' && activeQuestion.options && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeQuestion.options.map(opt => {
                      const isChecked = (answers.anxiety || []).includes(opt.val);
                      return (
                        <button
                          key={opt.val}
                          onClick={() => handleToggleAnxiety(opt.val)}
                          className={`py-3 px-4 text-xs font-semibold rounded-lg border text-left flex items-center gap-3 transition-all focus:outline-none ${
                            isChecked
                              ? 'bg-gov-blue-600 text-white border-gov-blue-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className={`h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 text-[10px] ${
                            isChecked ? 'bg-white border-white text-gov-blue-600' : 'bg-white border-slate-300'
                          }`}>
                            {isChecked && '✓'}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* YES-NO BUTTONS (Safety, Appetite) */}
                {activeQuestion.type === 'yes-no' && (
                  <div className="flex gap-4">
                    {[
                      { val: 'Yes', label: 'Yes, I am experiencing this' },
                      { val: 'No', label: 'No, this does not apply' }
                    ].map(opt => {
                      const isSelected = answers[activeQuestion.id] === opt.val;
                      return (
                        <button
                          key={opt.val}
                          onClick={() => handleSelectAnswer(opt.val)}
                          className={`flex-1 py-4 px-6 text-xs font-bold rounded-xl border text-center transition-all focus:outline-none ${
                            isSelected
                              ? opt.val === 'Yes' && activeQuestion.id === 'safety'
                                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                                : 'bg-gov-blue-600 text-white border-gov-blue-600 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-gov-blue-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* NUMBER INPUT (Exercise) */}
                {activeQuestion.type === 'number' && (
                  <div className="max-w-xs space-y-2">
                    <input
                      type="number"
                      min={activeQuestion.min}
                      max={activeQuestion.max}
                      value={answers.exercise}
                      onChange={e => handleSelectAnswer(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-gov-blue-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400 font-medium">Minutes spent on physical activities.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Navigation Footer */}
            <div className="flex justify-between items-center mt-8 border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                className="gap-1.5 text-xs py-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <Button
                variant="primary"
                onClick={handleNext}
                className="gap-1.5 text-xs py-2"
              >
                <span>{currentStep === questions.length - 1 ? 'Calculate Score' : 'Next'}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>

          <PrivacyNotice />
        </div>
      ) : (
        /* Results Section */
        <div className="max-w-4xl mx-auto space-y-6 pt-4 animate-in fade-in duration-300">
          
          {/* Crisis Banner in case of Safety issue */}
          {results.isCrisis && (
            <div className="bg-red-50 border-2 border-red-500 rounded-2xl p-6 space-y-4">
              <div className="flex gap-4 items-start">
                <div className="p-3 bg-red-100 text-red-600 rounded-xl flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-red-900">
                    High Priority Safety Flags Raised
                  </h3>
                  <p className="text-xs text-red-800 mt-1 leading-relaxed">
                    Based on your answers, we have activated Crisis Mode. You have been placed at the top of the counselor waitlist with maximum priority. A counselor will make contact shortly. In the meantime, please utilize the toll-free services below.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a 
                  href="tel:14416"
                  className="bg-red-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm hover:bg-red-700 transition-colors"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Call Tele-MANAS (14416)</span>
                </a>
                <a 
                  href="tel:18005990019"
                  className="bg-white text-red-700 border border-red-300 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 hover:bg-red-50 transition-colors"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>KIRAN Mental Health (1800-599-0019)</span>
                </a>
              </div>
            </div>
          )}

          {/* Results Summary Box */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Score Card */}
            <Card className="flex flex-col items-center justify-center text-center p-8 bg-white border border-slate-200">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-2">Overall Wellness Score</span>
              
              <div className="relative h-32 w-32 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-100"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={`${results.isCrisis ? 'text-red-500' : 'text-gov-teal-600'}`}
                    strokeDasharray={`${results.wellnessScore}, 100`}
                    strokeWidth="3"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-slate-900">{results.wellnessScore}</span>
                  <span className="text-[10px] text-slate-400 font-bold">out of 100</span>
                </div>
              </div>

              <div className="space-y-1">
                <Badge variant={results.isCrisis ? 'danger' : results.wellnessScore >= 70 ? 'success' : 'warning'}>
                  Wellness: {results.wellnessScore >= 70 ? 'Good' : results.wellnessScore >= 50 ? 'Moderate' : 'Crisis Alert'}
                </Badge>
                <p className="text-[10px] text-slate-400 font-medium">Confidence Interval: {results.confidence}%</p>
              </div>
            </Card>

            {/* Metrics Breakdown Card */}
            <Card className="md:col-span-2 space-y-4 bg-white border border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Wellness Profile Analysis</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Stress level</span>
                  <div className={`text-sm font-semibold ${results.stressLevel?.toUpperCase() === 'HIGH' || results.stressLevel?.toUpperCase() === 'SEVERE' ? 'text-red-600' : 'text-slate-800'}`}>{results.stressLevel}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Sleep Quality</span>
                  <div className="text-sm font-semibold text-slate-800">{results.sleepQuality}</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Academic Pressure</span>
                  <div className="text-sm font-semibold text-slate-800">{answers.academic} / 10</div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Physical Exercise</span>
                  <div className="text-sm font-semibold text-slate-800">{answers.exercise} mins/day</div>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                <span className="font-bold text-slate-700">Diagnosis Details ("Why this score")</span>
                <p className="text-slate-600 leading-normal">{results.whyThisScore}</p>
                {results.escalationReason && (
                  <p className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded mt-1.5">
                    Escalation Trigger: {results.escalationReason}
                  </p>
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Suggested activities */}
            <Card className="md:col-span-2 space-y-4 bg-white border border-slate-200">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <Sparkles className="h-4.5 w-4.5 text-gov-teal-600" />
                <h3 className="text-sm font-bold text-slate-800">Suggested Wellness Plan</h3>
              </div>
              <p className="text-xs text-slate-500">Practice these exercises to help stabilize symptoms.</p>
              <ul className="space-y-2.5 text-xs text-slate-600">
                {results.suggestedActivities.map((act: string, idx: number) => (
                  <li key={idx} className="flex gap-2 items-start bg-slate-50 p-2.5 rounded-lg border border-slate-200/65">
                    <span className="h-5 w-5 bg-gov-teal-50 text-gov-teal-600 font-bold rounded-full flex items-center justify-center flex-shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{act}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Counselor recommendation */}
            <Card className="space-y-4 flex flex-col justify-between bg-white border border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Recommended Counselor</h3>
                
                {recommendedCounselor ? (
                  <div className="pt-3 space-y-3">
                    <div className="flex items-center gap-3">
                      <img 
                        src={recommendedCounselor.image} 
                        alt={recommendedCounselor.name} 
                        className="h-10 w-10 rounded-full object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-900">{recommendedCounselor.name}</h4>
                        <p className="text-[10px] text-slate-400">Specialist: {recommendedCounselor.specialties[0]}</p>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      Matches your assessment category of {results.isCrisis ? 'Crisis Management' : 'Academic & stress resolution'}.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 pt-3">Loading recommendation profile...</p>
                )}
              </div>

              {bookingSuccess ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-center text-[10px] font-semibold flex items-center justify-center gap-1">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>Session requested for tomorrow!</span>
                </div>
              ) : (
                recommendedCounselor && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full text-xs gap-1.5"
                    onClick={() => handleQuickBook(recommendedCounselor.id)}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Quick-Book Slot</span>
                  </Button>
                )
              )}
            </Card>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              className="text-xs gap-1.5"
              onClick={() => navigate('/student/chat')}
            >
              <Brain className="h-4 w-4" />
              Discuss Results with AI Chat
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => {
                setResults(null);
                setCurrentStep(0);
                setAnswers({
                  mood: 3,
                  sleep: 7,
                  stress: 5,
                  anxiety: [],
                  safety: '',
                  academic: 5,
                  loneliness: 3,
                  appetite: 'No',
                  exercise: 30
                });
                setBookingSuccess(false);
              }}
            >
              Take Assessment Again
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
export default AIConsultation;
