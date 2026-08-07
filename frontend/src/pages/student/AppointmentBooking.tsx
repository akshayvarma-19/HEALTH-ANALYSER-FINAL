import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Table } from '../../components/ui/Table';
import {
  CalendarDays,
  User,
  Search,
  Clock,
  Video,
  Mic,
  Home,
  CheckCircle,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const AppointmentBooking: React.FC = () => {
  const { counselors, appointments, bookAppointment, activeUser } = useMindBridge();
  
  const [selectedCounselorId, setSelectedCounselorId] = useState(counselors[0]?.id || 'CNS-201');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0] // tomorrow default
  );
  const [sessionMode, setSessionMode] = useState<'Video' | 'Audio' | 'In-Person'>('Video');
  const [bookingReason, setBookingReason] = useState('');
  const [bookingLogged, setBookingLogged] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter counselors
  const filteredCounselors = counselors.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeCounselor = counselors.find(c => c.id === selectedCounselorId);

  const handleBookSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCounselorId || !selectedSlot || !selectedDate) {
      alert('Please complete all selection steps.');
      return;
    }

    bookAppointment({
      studentId: activeUser.id || 'STU-101',
      studentName: `${activeUser.name} (${activeUser.id || 'STU-101'})`,
      counselorId: selectedCounselorId,
      date: selectedDate,
      timeSlot: selectedSlot,
      mode: sessionMode,
      notes: bookingReason
    });

    setBookingLogged(true);
    setTimeout(() => {
      setBookingLogged(false);
      setSelectedSlot('');
      setBookingReason('');
    }, 3000);
  };

  // Get student's appointments
  const studentAppointments = appointments.filter(
    ap => ap.studentId === activeUser.id || ap.studentId === 'STU-101' || ap.studentId === 'STU-102'
  );

  const upcomingList = studentAppointments.filter(
    ap => ['PENDING', 'APPROVED'].includes(ap.status.toUpperCase())
  );

  const historyList = studentAppointments.filter(
    ap => ['COMPLETED', 'CANCELLED'].includes(ap.status.toUpperCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <CalendarDays className="h-6 w-6 text-gov-blue-600" />
          <span>Appointment Scheduler</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Book a 1-on-1 counseling slot with our certified professionals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Grid: Counselor Browser */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800">1. Select a Campus Counselor</h3>
            
            {/* Search */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search specialty (e.g. stress, exam, sleep)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
              />
            </div>

            {/* List */}
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {filteredCounselors.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">No counselors found matching criteria.</p>
              ) : (
                filteredCounselors.map(c => {
                  const isSelected = selectedCounselorId === c.id;
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        setSelectedCounselorId(c.id);
                        setSelectedSlot('');
                      }}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${
                        isSelected
                          ? 'border-gov-blue-500 bg-gov-blue-50/15'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/20'
                      }`}
                    >
                      <div className="flex gap-3">
                        <img
                          src={c.image || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200'}
                          alt={c.name}
                          className="h-11 w-11 rounded-full object-cover border border-slate-200 flex-shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900">{c.name}</h4>
                            <Badge variant={(c.status || 'Available') === 'Available' ? 'success' : 'warning'} className="text-[9px]">
                              {c.status || 'Available'}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {(c.specialties || []).map((s, i) => (
                              <span key={i} className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-semibold border border-slate-200">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto text-xs">
                        <span className="font-bold text-slate-800">★ {c.rating || 4.8}</span>
                        <span className="text-[10px] text-slate-400">Lang: {c.languages ? c.languages[0] : 'English'}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        {/* Right Grid: Date, Slot & Form Panel */}
        <div className="space-y-4">
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800">2. Select Slot & Mode</h3>
            
            {activeCounselor ? (
              <form onSubmit={handleBookSession} className="space-y-4 text-xs">
                {/* Date Input */}
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Select Date</label>
                  <input
                    type="date"
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} // tomorrow onwards
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
                  />
                </div>

                {/* Scrollable Time Picker */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Select Time Slot (Scrollable)</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-slate-200">
                    {['09:00 - 10:00', '10:00 - 11:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'].map((slot, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`flex-shrink-0 px-4 py-2.5 border rounded-xl text-center text-xs font-bold transition-all ${
                          selectedSlot === slot
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400 hover:bg-slate-50'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mode Selector */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-slate-700">Session Mode</label>
                  <div className="flex gap-2">
                    {[
                      { val: 'Video', label: 'Video Call', icon: Video },
                      { val: 'Audio', label: 'Audio Call', icon: Mic },
                      { val: 'In-Person', label: 'In Office', icon: Home }
                    ].map(opt => {
                      const isSelected = sessionMode === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setSessionMode(opt.val as any)}
                          className={`flex-1 py-2 px-2 border rounded-lg text-center flex flex-col items-center justify-center gap-1 font-medium transition-all ${
                            isSelected
                              ? 'bg-gov-blue-600 border-gov-blue-600 text-white shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-gov-blue-400'
                          }`}
                        >
                          <opt.icon className="h-4 w-4" />
                          <span className="text-[10px]">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Booking Reason */}
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Brief Description (Optional)</label>
                  <textarea
                    placeholder="Describe what you want to address (e.g. Exam tension, sleeping logs)..."
                    value={bookingReason}
                    onChange={e => setBookingReason(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
                  />
                </div>

                {bookingLogged ? (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-center font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    <span>Booking requested successfully!</span>
                  </div>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full text-xs font-semibold py-2.5"
                    disabled={!selectedSlot}
                  >
                    Request Booking Slot
                  </Button>
                )}
              </form>
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">Select a counselor from the left to view active slot calendars.</p>
            )}
          </Card>
        </div>
      </div>

      {/* Bottom Pane: Scheduled Sessions / Past History */}
      <Card className="bg-white border border-slate-200">
        <div className="flex border-b border-slate-200 mb-4">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-4 py-2.5 font-bold text-xs border-b-2 focus:outline-none transition-all ${
              activeTab === 'upcoming'
                ? 'border-gov-blue-600 text-gov-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Requested & Upcoming Sessions
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2.5 font-bold text-xs border-b-2 focus:outline-none transition-all ${
              activeTab === 'history'
                ? 'border-gov-blue-600 text-gov-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Past Session History
          </button>
        </div>

        {activeTab === 'upcoming' ? (
          upcomingList.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <Calendar className="h-8 w-8 text-slate-300" />
              <span>No scheduled sessions. Book a slot above.</span>
            </div>
          ) : (
            <Table headers={['Counselor', 'Date', 'Time Slot', 'Mode', 'Status', 'Action']}>
              {upcomingList.map(ap => {
                const counselor = counselors.find(c => c.id === ap.counselorId);
                return (
                  <tr key={ap.id}>
                    <td className="px-6 py-4 font-bold text-slate-900">{counselor?.name || 'On Duty Counselor'}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{ap.date}</td>
                    <td className="px-6 py-4">{ap.timeSlot}</td>
                    <td className="px-6 py-4">
                      <Badge variant="primary" className="uppercase">{ap.mode}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={ap.status.toUpperCase() === 'APPROVED' ? 'success' : 'warning'}>
                        {ap.status.toUpperCase() === 'APPROVED' ? 'Confirmed' : 'Pending Approval'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {(ap.status.toLowerCase() === 'approved' || ap.status.toLowerCase() === 'pending') && ap.mode.toLowerCase() === 'video' ? (
                        <button
                          onClick={() => window.open(`/student/session/${ap.id}`, '_blank')}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1.5 rounded-lg font-medium transition-colors shadow-sm"
                        >
                          Join Session
                        </button>
                      ) : (
                        <span className="text-slate-400 text-xs italic">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </Table>
          )
        ) : (
          historyList.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No past sessions found.
            </div>
          ) : (
            <Table headers={['Counselor', 'Date', 'Time Slot', 'Mode', 'Status']}>
              {historyList.map(ap => {
                const counselor = counselors.find(c => c.id === ap.counselorId);
                return (
                  <tr key={ap.id}>
                    <td className="px-6 py-4 font-bold text-slate-900">{counselor?.name || 'Counselor'}</td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{ap.date}</td>
                    <td className="px-6 py-4">{ap.timeSlot}</td>
                    <td className="px-6 py-4">
                      <Badge variant="primary" className="uppercase">{ap.mode}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={ap.status.toUpperCase() === 'COMPLETED' ? 'success' : 'danger'}>
                        {ap.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </Table>
          )
        )}
      </Card>
    </div>
  );
};
export default AppointmentBooking;
