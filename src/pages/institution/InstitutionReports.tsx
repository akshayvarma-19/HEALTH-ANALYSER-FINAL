import React, { useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeletons';
import { FileText, Download, CheckCircle, Clock, Calendar } from 'lucide-react';

export const InstitutionReports: React.FC = () => {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('July 2026');

  const reportPreview = {
    month: selectedMonth,
    totalSurveys: 1142,
    peakStressPeriod: 'July 15 - July 20 (Placement Mock Tests)',
    counselorUtilization: '82%',
    keyRecommendation: 'Host aggregate stress-relief groups in boys Hostel Block A. Restructure counselor availability slots to offer more evening lines.'
  };

  const handleDownload = () => {
    setDownloading(true);
    setDownloadSuccess(false);

    // Simulate PDF compile and compile download
    setTimeout(() => {
      setDownloading(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2000);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <FileText className="h-6 w-6 text-gov-blue-600" />
          <span>Well-being Reports Desk</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium">Generate and download official PDF wellness audits compiled from aggregate campus pulse logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Select Month */}
        <div className="space-y-4">
          <Card className="bg-white border border-slate-200">
            <h3 className="text-xs font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">
              Select Reporting Period
            </h3>

            <div className="space-y-2 text-xs">
              {['July 2026', 'June 2026', 'May 2026', 'April 2026'].map(month => {
                const isSelected = selectedMonth === month;
                return (
                  <button
                    key={month}
                    onClick={() => {
                      setSelectedMonth(month);
                      setDownloadSuccess(false);
                    }}
                    className={`w-full py-3 px-4 border rounded-xl text-left font-bold transition-all focus:outline-none flex justify-between items-center ${
                      isSelected
                        ? 'border-gov-blue-500 bg-gov-blue-50/15 text-gov-blue-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{month} Summary Report</span>
                    <ChevronRight isSelected={isSelected} />
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Side: Report Compile Preview */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-white border border-slate-200 p-6 flex flex-col justify-between min-h-[350px]">
            {downloading ? (
              <div className="space-y-4 flex-1">
                <Skeleton className="h-6 w-1/3 mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6 mb-4" />
                <div className="space-y-3 pt-4">
                  <Skeleton className="h-10 w-full rounded-xl" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                  <Skeleton className="h-10 w-full rounded-xl" />
                </div>
              </div>
            ) : (
              <div className="space-y-5 text-xs text-slate-600 animate-in fade-in duration-200">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Report Preview: {reportPreview.month}
                    </h3>
                    <span className="text-[10px] text-slate-400 font-semibold block">Status: Compiled & Ready</span>
                  </div>
                  <Badge variant="success">Finalized</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Total Surveys Logged</span>
                    <span className="font-semibold text-slate-800 block mt-0.5">{reportPreview.totalSurveys} Completed</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Counselor Usage Rate</span>
                    <span className="font-semibold text-slate-800 block mt-0.5">{reportPreview.counselorUtilization} Capacity</span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-200/50">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Recorded Peak Stress Week</span>
                    <span className="font-semibold text-slate-800 block mt-0.5 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{reportPreview.peakStressPeriod}</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="font-bold text-slate-700">Official Recommendation Summary:</span>
                  <p className="leading-relaxed text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                    {reportPreview.keyRecommendation}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-slate-100 flex justify-end">
              {downloadSuccess ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 animate-in fade-in">
                  <CheckCircle className="h-4 w-4" />
                  <span>PDF Downloaded successfully!</span>
                </div>
              ) : (
                <Button
                  variant="primary"
                  className="py-2.5 px-5 font-semibold gap-1.5 text-xs"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF Wellness Audit</span>
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const ChevronRight: React.FC<{ isSelected: boolean }> = ({ isSelected }) => (
  <span className={`text-slate-400 transition-transform ${isSelected ? 'translate-x-1' : ''}`}>
    →
  </span>
);

export default InstitutionReports;
