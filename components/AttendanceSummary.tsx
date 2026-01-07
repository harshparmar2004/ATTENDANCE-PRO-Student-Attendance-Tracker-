
import React from 'react';
import { Subject, AttendanceRecord, SemesterConfig } from '../types';
import { WarningIcon } from './icons/WarningIcon';

interface AttendanceSummaryProps {
  subjects: Subject[];
  attendance: AttendanceRecord;
  semesterConfig: SemesterConfig;
}

const AttendanceSummary: React.FC<AttendanceSummaryProps> = ({ subjects, attendance, semesterConfig }) => {
  const now = new Date();
  const startDate = new Date(semesterConfig.startDate);
  const endDate = new Date(semesterConfig.endDate);

  const calculateSemesterProgress = () => {
    const total = endDate.getTime() - startDate.getTime();
    if (total <= 0) return 0;
    
    const elapsed = now.getTime() - startDate.getTime();
    const progress = Math.min(100, Math.max(0, (elapsed / total) * 100));
    return progress;
  };

  /**
   * Logic: (Total Present Days / (Present + Absent Days)) * 100
   * "No Class" entries are excluded from both numerator and denominator.
   */
  const calculateStats = (subjectId: string) => {
    let presentCount = 0;
    let countedDays = 0; // Only Present or Absent
    
    Object.entries(attendance).forEach(([date, dayRecord]) => {
      const isWithinSemester = date >= semesterConfig.startDate && date <= semesterConfig.endDate;
      
      if (isWithinSemester && dayRecord[subjectId]) {
        const status = dayRecord[subjectId];
        if (status === 'present') {
          presentCount++;
          countedDays++;
        } else if (status === 'absent') {
          countedDays++;
        }
        // 'no-class' is ignored
      }
    });

    const percentage = countedDays > 0 ? (presentCount / countedDays) * 100 : 100;
    return { percentage, presentCount, countedDays };
  };

  const semesterProgress = calculateSemesterProgress();

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-bold text-cyan-400 mb-4 pb-2 border-b border-gray-700 flex justify-between items-center">
        <span>Analytics</span>
        <span className="text-[10px] font-bold uppercase bg-cyan-900/60 text-cyan-300 border border-cyan-500/30 px-2 py-1 rounded-md tracking-wider">
          Stats
        </span>
      </h2>
      
      <div className="mb-6 p-4 bg-gray-900/60 rounded-xl border border-gray-700/50">
        <div className="flex justify-between items-end mb-2">
            <div className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Semester Progress</div>
            <div className="text-sm font-mono text-cyan-400 font-bold">{semesterProgress.toFixed(0)}%</div>
        </div>
        <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div 
                className="h-full bg-cyan-500 transition-all duration-1000 ease-out" 
                style={{ width: `${semesterProgress}%` }}
            ></div>
        </div>
        <div className="flex justify-between mt-2 text-[9px] font-mono text-gray-500">
            <span>{semesterConfig.startDate}</span>
            <span>{semesterConfig.endDate}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar space-y-4">
        {subjects.map(subject => {
          const { percentage, presentCount, countedDays } = calculateStats(subject.id);
          const isSafe = percentage >= 75;
          
          return (
            <div key={subject.id} className="bg-gray-800/40 p-4 rounded-xl border border-gray-700/50 hover:border-cyan-500/30 transition-all">
              <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col">
                  <span className="font-semibold text-gray-200 truncate max-w-[150px]">{subject.name}</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                      isSafe ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'
                    }`}>
                      {isSafe ? 'SAFE' : 'NOT SAFE'}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {presentCount}/{countedDays} Active Days
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5">
                    {!isSafe && <WarningIcon />}
                    <span className={`font-bold text-xl font-mono ${isSafe ? 'text-green-400' : 'text-red-400'}`}>
                      {percentage.toFixed(0)}%
                    </span>
                </div>
              </div>
              <div className="w-full bg-gray-900 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${isSafe ? 'bg-green-500' : 'bg-red-500'}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AttendanceSummary;
