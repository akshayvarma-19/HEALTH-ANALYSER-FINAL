import React from 'react';
import { EyeOff } from 'lucide-react';

export const PrivacyNotice: React.FC = () => {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex gap-3 items-start text-xs text-slate-600" role="status">
      <EyeOff className="h-5 w-5 text-slate-400 flex-shrink-0 mt-0.5" />
      <div>
        <span className="font-semibold text-slate-800">Secure Infrastructure Notice:</span>{' '}
        All data is managed in compliance with mental health confidentiality standards. Deans and campus administrators can only view aggregated metrics and never individual files. Counseling notes are visible only to certified counselors.
      </div>
    </div>
  );
};
export default PrivacyNotice;
