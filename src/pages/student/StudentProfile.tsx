import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useMindBridge } from '../../context/MindBridgeContext';
import {
  UserCog,
  Shield,
  Download,
  EyeOff,
  UserCheck,
  CheckCircle,
  FileDown
} from 'lucide-react';

export const StudentProfile: React.FC = () => {
  const { dailyLogs, assessments, appointments } = useMindBridge();
  const [profile, setProfile] = useState({
    name: 'Amit Rajan',
    email: 'amit.rajan@campus.edu.in',
    studentId: 'STU-4912',
    year: '3rd Year',
    department: 'Computer Science & Engineering',
    livingStatus: 'Hostel Block A'
  });

  const [privacyToggles, setPrivacyToggles] = useState({
    shareWithCounselor: true,
    aggregateResearch: true,
    anonymousAssessment: true
  });

  const [profileSaved, setProfileSaved] = useState(false);

  const handleToggle = (key: keyof typeof privacyToggles) => {
    setPrivacyToggles(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  // JSON export of student data
  const handleExportData = () => {
    const dataObj = {
      profile,
      assessments,
      appointments: appointments.filter(a => a.studentId === 'STU-CURRENT' || a.studentId === 'STU-4912'),
      dailyLogs
    };

    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mindbridge_student_export_${profile.studentId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UserCog className="h-6 w-6 text-gov-blue-600" />
          <span>My Portal Profile</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Manage student parameters, security options, and log downloads.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Grid: Details Form */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
              Student Parameters
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Full Name (Confidential)</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Official Student Email</label>
                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Student ID / Roll Number</label>
                  <input
                    type="text"
                    value={profile.studentId}
                    disabled
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Living Arrangement</label>
                  <select
                    value={profile.livingStatus}
                    onChange={e => setProfile(p => ({ ...p, livingStatus: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
                  >
                    <option value="Hostel Block A">Hostel Block A (Boys)</option>
                    <option value="Hostel Block B">Hostel Block B (Boys)</option>
                    <option value="Hostel Block C">Hostel Block C (Girls)</option>
                    <option value="Day Scholar">Day Scholar (Off Campus)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Academic Year</label>
                  <select
                    value={profile.year}
                    onChange={e => setProfile(p => ({ ...p, year: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Department</label>
                  <select
                    value={profile.department}
                    onChange={e => setProfile(p => ({ ...p, department: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                    <option value="Electronics & Communication">Electronics & Communication</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                {profileSaved ? (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle className="h-4 w-4" />
                    <span>Parameters updated securely.</span>
                  </div>
                ) : (
                  <Button
                    type="submit"
                    variant="primary"
                    className="py-2 px-5 font-semibold"
                  >
                    Save Changes
                  </Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        {/* Right Grid: Privacy Controls & Export */}
        <div className="space-y-4 text-xs">
          {/* Privacy Box */}
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1">
              <Shield className="h-4.5 w-4.5 text-gov-blue-600" />
              <span>Data Protection Toggles</span>
            </h3>

            <div className="space-y-3">
              {[
                {
                  key: 'shareWithCounselor' as const,
                  label: 'Share check-in logs with Counselor',
                  desc: 'Allows on-duty campus counselors to inspect your daily log dashboard to understand mood trends.'
                },
                {
                  key: 'aggregateResearch' as const,
                  label: 'Allow aggregated research metrics',
                  desc: 'Includes your assessment scores in the institutional pulse averages. Zero identifying detail is shared.'
                },
                {
                  key: 'anonymousAssessment' as const,
                  label: 'Maintain assessment anonymity',
                  desc: 'Hides your name and displays assessment reports in queue using your anonymous Student ID code.'
                }
              ].map(item => (
                <div key={item.key} className="space-y-1.5 pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{item.label}</span>
                    <button
                      type="button"
                      onClick={() => handleToggle(item.key)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                        privacyToggles[item.key] ? 'bg-gov-blue-600' : 'bg-slate-300'
                      }`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                        privacyToggles[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">{item.desc}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Export Box */}
          <Card className="space-y-4 bg-white border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1">
              <Download className="h-4.5 w-4.5 text-gov-blue-600" />
              <span>Data Portability</span>
            </h3>
            <p className="text-slate-500 leading-relaxed">
              Export all logs associated with your profile, including assessments, habits check-ins, and scheduled counseling sessions.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs font-semibold gap-1.5"
              onClick={handleExportData}
            >
              <FileDown className="h-4 w-4 text-slate-500" />
              <span>Download JSON Log file</span>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default StudentProfile;
