import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle, Clock, Search, User } from 'lucide-react';
import { apiClient } from '../../api/client';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

type AvailableCounselor = {
  id: string;
  name: string;
  availabilityStatus: string;
  availableTimeSlots: string[];
  nextAvailableSlot: string | null;
  specialties: string[];
};

export const AppointmentBooking: React.FC = () => {
  const { bookAppointment } = useMindBridge();
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [counselors, setCounselors] = useState<AvailableCounselor[]>([]);
  const [selectedCounselorId, setSelectedCounselorId] = useState('');
  const [slot, setSlot] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadAvailability = async () => {
    setLoading(true);
    try {
      const result = await apiClient.getCounselorAvailability(date);
      setCounselors(result.counselors || []);
      setSelectedCounselorId(current => result.counselors?.some((c: AvailableCounselor) => c.id === current) ? current : result.counselors?.[0]?.id || '');
      setSlot('');
    } catch (error: any) {
      setMessage(error?.message || 'Could not load live counselor availability.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadAvailability(); }, [date]);
  useEffect(() => {
    const interval = window.setInterval(() => { void loadAvailability(); }, 15000);
    return () => window.clearInterval(interval);
  }, [date]);

  const visibleCounselors = useMemo(() => counselors.filter(c =>
    `${c.name} ${c.id} ${c.specialties.join(' ')}`.toLowerCase().includes(search.toLowerCase())
  ), [counselors, search]);
  const selected = counselors.find(c => c.id === selectedCounselorId);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !slot) return;
    setMessage('');
    await bookAppointment({ studentId: '', counselorId: selected.id, date, timeSlot: slot, mode: 'Video' });
    setMessage('Appointment request submitted. Availability has been refreshed.');
    await loadAvailability();
  };

  return <div className="space-y-6">
    <div><h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2"><CalendarDays className="h-6 w-6 text-indigo-600" />Appointment Scheduler</h2><p className="text-xs text-slate-500 font-medium">Live counselor availability and appointment booking.</p></div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 bg-white border border-slate-200 space-y-4">
        <div className="flex flex-wrap gap-3 justify-between items-center"><h3 className="text-sm font-bold">Available Counselors ({counselors.length})</h3><input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={e => setDate(e.target.value)} className="border rounded-lg px-3 py-2 text-xs" /></div>
        <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search a counselor or specialty" className="w-full border rounded-lg pl-9 pr-3 py-2 text-xs" /></div>
        {loading ? <p className="text-xs text-slate-500 py-6 text-center">Refreshing live availability…</p> : visibleCounselors.length === 0 ? <p className="text-xs text-slate-500 py-6 text-center">No counselors have an open slot for this date.</p> : <div className="space-y-3">{visibleCounselors.map(c => <button type="button" key={c.id} onClick={() => { setSelectedCounselorId(c.id); setSlot(''); }} className={`w-full text-left p-4 rounded-xl border ${selectedCounselorId === c.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}><div className="flex justify-between gap-3"><div><p className="font-bold text-sm text-slate-900"><User className="inline h-4 w-4 mr-1 text-indigo-500" />{c.name}</p><p className="text-[10px] text-slate-400 mt-1">{c.id} · {c.specialties.join(', ')}</p></div><Badge variant="success">{c.availabilityStatus}</Badge></div><p className="text-xs mt-3 text-slate-600"><Clock className="inline h-3.5 w-3.5 mr-1" />Next available: {c.nextAvailableSlot}</p></button>)}</div>}
      </Card>
      <Card className="bg-white border border-slate-200"><h3 className="text-sm font-bold mb-4">Book a live slot</h3>{selected ? <form className="space-y-4" onSubmit={submit}><p className="text-xs font-semibold">{selected.name} ({selected.id})</p><div className="flex flex-wrap gap-2">{selected.availableTimeSlots.map(value => <button key={value} type="button" onClick={() => setSlot(value)} className={`px-3 py-2 text-xs rounded-lg border ${slot === value ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200'}`}>{value}</button>)}</div><Button type="submit" className="w-full" disabled={!slot}>Request selected slot</Button></form> : <p className="text-xs text-slate-500">Choose an available counselor.</p>}{message && <p className="mt-4 text-xs text-emerald-700 flex gap-1"><CheckCircle className="h-4 w-4" />{message}</p>}</Card>
    </div>
  </div>;
};
export default AppointmentBooking;