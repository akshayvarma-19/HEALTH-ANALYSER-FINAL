import React, { useState } from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { FileEdit, CheckCircle, Calendar, Tag } from 'lucide-react';

export const CounselorNotes: React.FC = () => {
  const { assessments, addCounselorNote } = useMindBridge();
  
  const [selectedStudent, setSelectedStudent] = useState(
    assessments[0]?.studentId || 'STU-4912'
  );
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [noteSaved, setNoteSaved] = useState(false);

  const tagsList = ['Anxiety', 'Depression', 'Academic Pressure', 'Homesickness', 'Sleep Disruption', 'Loneliness'];

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !noteText.trim()) {
      alert('Please fill out student and note text fields.');
      return;
    }

    addCounselorNote(
      selectedStudent,
      noteText,
      selectedTags,
      followUpDate || undefined
    );

    setNoteSaved(true);
    setTimeout(() => {
      setNoteSaved(false);
      setNoteText('');
      setSelectedTags([]);
      setFollowUpDate('');
    }, 2500);
  };

  // Unique list of students
  const studentIdsList = Array.from(new Set(assessments.map(a => a.studentId)));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FileEdit className="h-6 w-6 text-gov-blue-600" />
          <span>Clinical Session Logger</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Record session notes, label primary symptoms, and configure follow-up alarms.</p>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card className="bg-white border border-slate-200">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
            New Consultation Note
          </h3>

          <form onSubmit={handleSaveNote} className="space-y-4 text-xs">
            {/* Student ID Dropdown */}
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">Select Student Case File</label>
              <select
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500"
              >
                {studentIdsList.map(id => (
                  <option key={id} value={id}>
                    {id === 'STU-CURRENT' ? 'STU-CURRENT (Active)' : id}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags Checkbox Grid */}
            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700 flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                <span>Diagnostic Category Tags</span>
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {tagsList.map(tag => {
                  const isChecked = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleToggleTag(tag)}
                      className={`px-3 py-1.5 border rounded-full font-semibold transition-all focus:outline-none ${
                        isChecked
                          ? 'bg-gov-teal-600 border-gov-teal-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-gov-teal-500'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note text */}
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700">Clinical Session Logs</label>
              <textarea
                placeholder="Write counselor clinical descriptions here. Recommended to note primary symptoms, grounding suggestions, and adjustments..."
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                rows={5}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gov-blue-500 text-xs leading-relaxed"
              />
            </div>

            {/* Follow-up Alarm Date */}
            <div className="space-y-1">
              <label className="block font-semibold text-slate-700 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Schedule Follow-Up Alert</span>
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={followUpDate}
                onChange={e => setFollowUpDate(e.target.value)}
                className="w-full max-w-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
              />
            </div>

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              {noteSaved ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                  <CheckCircle className="h-4 w-4" />
                  <span>Clinical note saved to case timeline.</span>
                </div>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  className="py-2 px-5 font-semibold"
                  disabled={!noteText.trim()}
                >
                  Save Case Note
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
export default CounselorNotes;
