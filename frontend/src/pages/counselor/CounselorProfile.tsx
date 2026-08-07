import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CheckCircle, User, ShieldAlert, Clock } from 'lucide-react';
import { apiClient } from '../../api/client';

export const CounselorProfile: React.FC = () => {
  const [profile, setProfile] = useState({
    name: 'Loading...',
    email: 'Loading...',
    employeeId: 'Loading...',
    specialties: ['Loading...'],
    status: 'Available'
  });

  const [timings, setTimings] = useState({
    start: '09:00',
    end: '17:00'
  });

  const [profileSaved, setProfileSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiClient.getCounselorProfile();
        if (data.success && data.profile) {
          setProfile({
            name: data.profile.name,
            email: data.profile.email,
            employeeId: data.profile.employeeId,
            specialties: data.profile.specialties,
            status: data.profile.status
          });
          const timeParts = data.profile.availability.split(',');
          if (timeParts.length >= 2) {
            setTimings({
              start: timeParts[0].trim().split(' - ')[0] || '09:00',
              end: timeParts[timeParts.length - 1].trim().split(' - ')[1] || '17:00'
            });
          }
        }
      } catch (error) {
        console.error('Failed to fetch profile', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const availabilityStr = `${timings.start} - 12:00, 13:00 - ${timings.end}`;
      await apiClient.updateCounselorProfile({
        status: profile.status,
        availability: availabilityStr
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (error) {
      console.error('Failed to update profile', error);
      alert('Failed to save profile');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <User className="h-6 w-6 text-gov-blue-600" />
          <span>Work Profile Settings</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Manage shifts timings, specialty logs, and profile active parameters.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Counselor Parameters
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Full Name</label>
                  <input
                    type="text"
                    disabled
                    value={profile.name}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-slate-50 text-slate-500 cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Official Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Employee ID Code</label>
                  <input
                    type="text"
                    value={profile.employeeId}
                    disabled
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Active Status</label>
                  <select
                    value={profile.status}
                    onChange={e => setProfile(p => ({ ...p, status: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="Available">Available (On Shift)</option>
                    <option value="Busy">Busy (In Session)</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                {profileSaved ? (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 animate-in fade-in text-xs">
                    <CheckCircle className="h-4 w-4" />
                    <span>Shift parameters saved successfully.</span>
                  </div>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="py-2 px-5 font-semibold"
                  >
                    Save Profile
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        {/* Right Column: Timings & Specialties list */}
        <div className="space-y-4 text-xs">
          {/* Shift hours */}
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1">
              <Clock className="h-4.5 w-4.5 text-gov-blue-600" />
              <span>Shift Timing Scheduler</span>
            </h3>
            
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <span className="font-semibold text-slate-600">Start Time</span>
                <input
                  type="time"
                  value={timings.start}
                  onChange={e => setTimings(t => ({ ...t, start: e.target.value }))}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-600">End Time</span>
                <input
                  type="time"
                  value={timings.end}
                  onChange={e => setTimings(t => ({ ...t, end: e.target.value }))}
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Students will only be able to request direct appointments or join active consultation lines during these hours.
            </p>
          </Card>

          {/* Specialty tag lists */}
          <Card className="space-y-3 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1">
              <ShieldAlert className="h-4.5 w-4.5 text-gov-blue-600" />
              <span>My Specialization Tags</span>
            </h3>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.specialties.map(spec => (
                <span 
                  key={spec}
                  className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-semibold"
                >
                  {spec}
                </span>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">Specialty tags are assigned by clinical administrative heads only.</p>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CounselorProfile;
