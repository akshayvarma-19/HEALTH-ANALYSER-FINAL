import React, { useState, useEffect, useRef } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import {
  MessageSquare,
  AlertOctagon,
  Send,
  Sparkles,
  PhoneCall,
  Info,
  Heart
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: Date;
}

export const AIChat: React.FC = () => {
  const { setCrisisModeActive, addNotification } = useMindBridge();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'bot',
      text: "Hello! I am your MindBridge AI companion. I'm here to offer helpful grounding techniques, advice on stress management, and general coping guidelines. How are you feeling today?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [panicModalOpen, setPanicModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const presets = [
    "I'm feeling highly stressed about placements.",
    "Can you guide me through a breathing exercise?",
    "I haven't slept well in three days.",
    "How do I deal with exam pressure?"
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response after 1.2s
    setTimeout(() => {
      let replyText = "I hear you, and it's completely understandable to feel this way. Let's work on this together. ";
      
      const query = text.toLowerCase();
      if (query.includes('breath') || query.includes('exercise')) {
        replyText = "Let's try a simple 4-4-4 breathing technique: \n1. Inhale slowly through your nose for 4 seconds.\n2. Hold your breath gently for 4 seconds.\n3. Exhale fully through your mouth for 4 seconds.\nRepeat this 3 times. Try to focus entirely on the feeling of your chest rising and falling.";
      } else if (query.includes('stress') || query.includes('placement') || query.includes('exam')) {
        replyText = "Exam and placement anxiety is very common. Here are a few quick steps:\n1. Break your syllabus down into smaller chunks.\n2. Study for 45 minutes, then take a strict 10-minute walk.\n3. Avoid comparison with classmates. Your path is unique.\nWould you like to schedule a session with a counselor to talk about this?";
      } else if (query.includes('sleep') || query.includes('night')) {
        replyText = "Sleep disruption is heavily tied to stress. Let's look at sleep hygiene:\n1. Avoid caffeine after 3 PM.\n2. Turn off screens at least 45 minutes before lying down.\n3. Keep your sleeping space cool and dark.\nTry logging this in your Daily Wellness tab to track habits!";
      } else {
        replyText += "Remember that taking breaks, talking to friends, and keeping up basic habits like drinking water make a huge difference. You can also book a 1-on-1 counselor slot via the portal.";
      }

      const botMsg: Message = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: replyText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const triggerPanicButton = () => {
    setPanicModalOpen(true);
  };

  const handleConfirmCrisis = () => {
    setCrisisModeActive(true);
    setPanicModalOpen(false);
    addNotification('CRISIS MODE', 'Emergency helpline information displayed. Counselor queue alerted.', 'alert');
    
    // Add crisis message to chat
    setMessages(prev => [
      ...prev,
      {
        id: `crisis-${Date.now()}`,
        sender: 'bot',
        text: "ALERT: Crisis support has been activated. Please review the emergency numbers at the top of your dashboard. Our on-duty counselor has been notified.",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gov-blue-50 text-gov-blue-600 rounded-xl">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <span>MindBridge AI Assistant</span>
              <Sparkles className="h-4.5 w-4.5 text-gov-teal-600" />
            </h2>
            <p className="text-xs text-slate-500 font-medium">Chatbot companion for de-escalation tips and exercises.</p>
          </div>
        </div>
        
        {/* Panic Button */}
        <button
          onClick={triggerPanicButton}
          className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold rounded-xl transition-all shadow-md focus:outline-none"
        >
          <AlertOctagon className="h-4.5 w-4.5 animate-pulse" />
          <span>Emergency Assistance</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat box Pane */}
        <div className="lg:col-span-3 flex flex-col h-[520px] border border-slate-200 bg-white rounded-2xl shadow-soft overflow-hidden">
          {/* Scrollable messages area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map(msg => {
              const isBot = msg.sender === 'bot';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isBot ? 'justify-start' : 'justify-end'} animate-in fade-in duration-200`}
                >
                  <div className={`max-w-md rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    isBot
                      ? msg.id.startsWith('crisis')
                        ? 'bg-red-50 text-red-800 border border-red-200 font-medium'
                        : 'bg-slate-100 text-slate-800'
                      : 'bg-gov-blue-600 text-white shadow-sm'
                  }`}>
                    {msg.text.split('\n').map((line, idx) => (
                      <p key={idx} className={idx > 0 ? 'mt-1' : ''}>{line}</p>
                    ))}
                    <span className={`block text-[9px] mt-1.5 text-right ${isBot ? 'text-slate-400' : 'text-gov-blue-100'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-2xl px-5 py-3.5 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form / Input area */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-3">
            {/* Preset chips */}
            <div className="flex flex-wrap gap-1.5 max-w-full overflow-x-auto no-scrollbar">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(preset)}
                  className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-semibold text-slate-600 hover:border-gov-blue-500 hover:text-gov-blue-600 transition-colors focus:outline-none whitespace-nowrap"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about coping mechanisms, breathing logs..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend(inputText)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
              />
              <Button
                variant="primary"
                onClick={() => handleSend(inputText)}
                className="rounded-xl px-4 flex items-center justify-center"
              >
                <Send className="h-4.5 w-4.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Right Info Box */}
        <div className="space-y-4">
          <Card className="bg-white border border-slate-200 text-xs space-y-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-1">
              <Info className="h-4.5 w-4.5 text-gov-blue-600" />
              <span>How to use AI Chat</span>
            </h3>
            <p className="text-slate-500 leading-normal">
              MindBridge AI is an automated agent built to teach relaxation methods, help track basic habits, and log schedules.
            </p>
            <div className="h-px bg-slate-100"></div>
            <p className="text-slate-500 leading-normal font-medium">
              It is not a replacement for clinical psychiatric counseling. For urgent distress, please tap <span className="text-red-600 font-bold">Emergency Assistance</span> to reach certified medical staff immediately.
            </p>
          </Card>
          
          <Card className="bg-gov-blue-50/20 border border-gov-blue-100 text-xs space-y-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-1">
              <Heart className="h-4.5 w-4.5 text-gov-teal-600" />
              <span>Coping Tips</span>
            </h3>
            <ul className="list-disc pl-4 space-y-2 text-slate-600 leading-normal">
              <li>Log water and sleep metrics daily.</li>
              <li>Practice diaphragmatic breathing for 3 minutes before exams.</li>
              <li>Contact on-duty counselors for anonymous 1-on-1 chats.</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Panic Modal Warning */}
      <Modal
        isOpen={panicModalOpen}
        onClose={() => setPanicModalOpen(false)}
        title="Immediate Emergency Assistance"
        footer={
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              className="flex-1 text-xs"
              onClick={() => setPanicModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1 text-xs font-bold"
              onClick={handleConfirmCrisis}
            >
              Activate Crisis Support
            </Button>
          </div>
        }
      >
        <div className="space-y-4 text-xs">
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg font-medium">
            You are about to alert the on-duty campus counseling team. Your profile will be flagged at the top of the queue for immediate session setup.
          </div>
          
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800">Toll-Free National Helplines:</h4>
            <div className="divide-y divide-slate-100 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <div className="font-bold text-slate-800">Tele-MANAS Helpline</div>
                  <div className="text-[10px] text-slate-400">Available 24x7 | Toll-Free</div>
                </div>
                <a href="tel:14416" className="text-gov-blue-600 font-bold flex items-center gap-0.5 hover:underline">
                  <PhoneCall className="h-3 w-3" />
                  <span>14416</span>
                </a>
              </div>
              <div className="flex justify-between items-center text-xs pt-2">
                <div>
                  <div className="font-bold text-slate-800">KIRAN Rehabilitation</div>
                  <div className="text-[10px] text-slate-400">MoSJE Mental Health support</div>
                </div>
                <a href="tel:18005990019" className="text-gov-blue-600 font-bold flex items-center gap-0.5 hover:underline">
                  <PhoneCall className="h-3 w-3" />
                  <span>1800-599-0019</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AIChat;
