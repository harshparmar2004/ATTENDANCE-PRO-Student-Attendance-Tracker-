
import React from 'react';
import { Subject, AttendanceStatus, AttendanceDay, SemesterConfig } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { WarningIcon } from './icons/WarningIcon';

interface DailyAttendanceSheetProps {
  date: Date;
  subjects: Subject[];
  attendanceForDay: AttendanceDay;
  semesterConfig: SemesterConfig;
  onUpdateAttendance: (date: Date, subjectId: string, status: AttendanceStatus) => void;
  onClose: () => void;
}

const DailyAttendanceSheet: React.FC<DailyAttendanceSheetProps> = ({
  date,
  subjects,
  attendanceForDay,
  semesterConfig,
  onUpdateAttendance,
  onClose,
}) => {
  const dateString = date.toISOString().split('T')[0];
  const isWithinSemester = dateString >= semesterConfig.startDate && dateString <= semesterConfig.endDate;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 ease-out border border-gray-700">
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-cyan-400">Daily Attendance</h3>
            <p className="text-gray-400 text-sm font-mono">{date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition-colors text-gray-400">
            <CloseIcon />
          </button>
        </div>
        
        {!isWithinSemester && (
            <div className="mx-6 mt-4 p-3 bg-red-900/20 border border-red-700/50 rounded-lg flex items-center space-x-3">
                <div className="flex-shrink-0"><WarningIcon /></div>
                <p className="text-xs text-red-200">Recording disabled. Date outside range.</p>
            </div>
        )}

        <div className="p-6 max-h-[50vh] overflow-y-auto space-y-3">
          {subjects.map(subject => (
            <div key={subject.id} className="flex justify-between items-center bg-gray-700/50 p-4 rounded-xl border border-gray-600/30">
              <span className={`font-medium truncate pr-4 text-sm sm:text-base ${isWithinSemester ? 'text-gray-200' : 'text-gray-500'}`}>
                {subject.name}
              </span>
              <div className="flex space-x-1.5 sm:space-x-2">
                <button
                  disabled={!isWithinSemester}
                  onClick={() => onUpdateAttendance(date, subject.id, 'present')}
                  className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-xs sm:text-sm font-black rounded-xl transition-all ${
                    attendanceForDay[subject.id] === 'present'
                      ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                      : isWithinSemester 
                        ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' 
                        : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                  aria-label="Present"
                >
                  P
                </button>
                <button
                  disabled={!isWithinSemester}
                  onClick={() => onUpdateAttendance(date, subject.id, 'absent')}
                  className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-xs sm:text-sm font-black rounded-xl transition-all ${
                    attendanceForDay[subject.id] === 'absent'
                      ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                      : isWithinSemester 
                        ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' 
                        : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                  aria-label="Absent"
                >
                  A
                </button>
                <button
                  disabled={!isWithinSemester}
                  onClick={() => onUpdateAttendance(date, subject.id, 'no-class')}
                  className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-xs sm:text-sm font-black rounded-xl transition-all ${
                    attendanceForDay[subject.id] === 'no-class'
                      ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                      : isWithinSemester 
                        ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' 
                        : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                  aria-label="No Class"
                >
                  N
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 bg-gray-900/30 rounded-b-2xl flex justify-end">
            <button
            onClick={onClose}
            className="px-8 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-cyan-500/20 active:scale-95"
            >
            Done
            </button>
        </div>
      </div>
    </div>
  );
};

export default DailyAttendanceSheet;
