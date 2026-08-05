import React from 'react';
import { useMindBridge } from '../../context/MindBridgeContext';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

export const ConsentBanner: React.FC = () => {
  const { consentAccepted, setConsentAccepted } = useMindBridge();

  if (consentAccepted) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-2xl p-6 animate-in slide-in-from-bottom duration-350">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex gap-4 items-start">
          <div className="p-2.5 bg-gov-blue-50 rounded-lg text-gov-blue-600 flex-shrink-0 mt-0.5">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-1">
              Data Privacy & Security Consent (MindBridge Portal)
            </h4>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              MindBridge is a secure mental health platform. Self-assessments and check-in inputs are encrypted and protected under national data protection frameworks. Individual counselor queue items are anonymized (unless requested otherwise). Campus-wide dashboards shown to administrators display only aggregated metrics and enforce a safety filter requiring a minimum of 10 responses per cohort to prevent tracking of individual profiles.
            </p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button
            variant="primary"
            className="w-full md:w-auto text-xs gap-1 py-2 px-4"
            onClick={() => setConsentAccepted(true)}
          >
            <span>Accept & Proceed</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
export default ConsentBanner;
