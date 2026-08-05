import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Settings, CheckCircle, ShieldAlert, AlertTriangle } from 'lucide-react';

export const InstitutionSettings: React.FC = () => {
  const [configs, setConfigs] = useState({
    minCohortCount: 10,
    autoEscalateStress: 8,
    crisisSafetyTrigger: true,
    weeklyDigestNotification: true
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="h-6 w-6 text-gov-blue-600" />
          <span>Institutional Settings</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Configure global platform thresholds, escalation rules, and report triggers.</p>
      </div>

      <div className="max-w-2xl mx-auto">
        <Card className="bg-white border border-slate-200">
          <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5 text-gov-blue-600">
            <ShieldAlert className="h-4.5 w-4.5" />
            <span>Privacy & Escalation Policies</span>
          </h3>

          <form onSubmit={handleSave} className="space-y-5 text-xs">
            {/* Masking Threshold */}
            <div className="space-y-1.5 pb-3.5 border-b border-slate-100">
              <label className="block font-semibold text-slate-700">Minimum Group Aggregation Size</label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={configs.minCohortCount}
                  onChange={e => setConfigs(c => ({ ...c, minCohortCount: parseInt(e.target.value) || 10 }))}
                  className="w-24 px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-800 font-bold focus:outline-none"
                />
                <span className="text-[10px] text-slate-500 leading-normal">
                  Sets the cutoff point. Cohorts (e.g. Chemical Engineering) with responses below this count will mask diagnostics in aggregate dashboard charts.
                </span>
              </div>
            </div>

            {/* Escalation Stress cutoff */}
            <div className="space-y-1.5 pb-3.5 border-b border-slate-100">
              <label className="block font-semibold text-slate-700">Stress Automatic Queue Escalation Trigger</label>
              <div className="flex items-center gap-4">
                <select
                  value={configs.autoEscalateStress}
                  onChange={e => setConfigs(c => ({ ...c, autoEscalateStress: parseInt(e.target.value) || 8 }))}
                  className="w-24 px-2 py-1.5 border border-slate-300 rounded-lg text-slate-800 font-bold focus:outline-none"
                >
                  <option value="7">7 / 10</option>
                  <option value="8">8 / 10</option>
                  <option value="9">9 / 10</option>
                  <option value="10">10 / 10</option>
                </select>
                <span className="text-[10px] text-slate-500 leading-normal">
                  Students rating their stress level equal or above this during consultation will be automatically inserted into the counselor waiting queue.
                </span>
              </div>
            </div>

            {/* Safety issue alert */}
            <div className="space-y-1.5 pb-3.5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <span className="font-semibold text-slate-700 block">Immediate Safety Trigger Routing</span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Any safety concern (thoughts of self-harm) bypasses normal filters and triggers high priority escalation flags automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfigs(c => ({ ...c, crisisSafetyTrigger: !c.crisisSafetyTrigger }))}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none ${
                  configs.crisisSafetyTrigger ? 'bg-gov-blue-600' : 'bg-slate-300'
                }`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  configs.crisisSafetyTrigger ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {/* Weekly digests email toggle */}
            <div className="space-y-1.5 pb-3.5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <span className="font-semibold text-slate-700 block">Weekly Digest Email alerts</span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Sends weekly aggregate pulse statistics files to verified campus administration emails.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfigs(c => ({ ...c, weeklyDigestNotification: !c.weeklyDigestNotification }))}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none ${
                  configs.weeklyDigestNotification ? 'bg-gov-blue-600' : 'bg-slate-300'
                }`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  configs.weeklyDigestNotification ? 'translate-x-5' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              {saved ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                  <CheckCircle className="h-4 w-4" />
                  <span>Platform settings saved.</span>
                </div>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  className="py-2 px-5 font-semibold"
                >
                  Save Configurations
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};
export default InstitutionSettings;
