
import React, { useState } from 'react';
import { getMonthName, getWeekdayNames } from '../utils/dateUtils';
import { AttendanceRecord, SemesterConfig } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface CalendarProps {
  onDateClick: (date: Date) => void;
  attendance: AttendanceRecord;
  semesterConfig: SemesterConfig;
}

const Calendar: React.FC<CalendarProps> = ({ onDateClick, attendance, semesterConfig }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const changeMonth = (offset: number) => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const weekdayNames = getWeekdayNames();

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
          <ChevronLeftIcon />
        </button>
        <div className="text-center">
            <h2 className="text-xl font-semibold text-cyan-300">
            {getMonthName(month)} {year}
            </h2>
        </div>
        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
          <ChevronRightIcon />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center font-medium text-gray-500 mb-2 uppercase text-xs tracking-wider">
        {weekdayNames.map(day => (
          <div key={day}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2 flex-1">
        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map(day => {
          const date = new Date(year, month, day);
          const dateString = date.toISOString().split('T')[0];
          const dayRecords = attendance[dateString] || {};
          const hasRecord = Object.keys(dayRecords).length > 0;
          
          // Determine if it's purely "No Class" or has actual attendance
          const hasActiveClasses = Object.values(dayRecords).some(s => s === 'present' || s === 'absent');
          const isToday = new Date().toDateString() === date.toDateString();
          
          const isWithinSemester = dateString >= semesterConfig.startDate && dateString <= semesterConfig.endDate;

          return (
            <div
              key={day}
              onClick={() => onDateClick(date)}
              className={`
                relative flex items-center justify-center p-2 rounded-lg cursor-pointer 
                transition-all duration-200 aspect-square text-sm sm:text-base group
                ${isToday ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-gray-800' : ''}
                ${isWithinSemester 
                    ? 'bg-gray-700 hover:bg-cyan-800 text-white border border-cyan-500/20 shadow-sm' 
                    : 'bg-gray-800/20 text-gray-700 border border-transparent opacity-40 cursor-not-allowed hover:bg-gray-800/20'}
              `}
            >
              <span className={isToday ? 'text-cyan-400 font-bold' : ''}>{day}</span>
              {hasRecord && (
                <div className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                  hasActiveClasses ? 'bg-green-400 shadow-[0_0_5px_rgba(74,222,128,0.5)]' : 'bg-blue-400'
                }`}></div>
              )}
              {isWithinSemester && !hasRecord && (
                <div className="absolute bottom-1 w-1 h-1 bg-gray-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-[9px] text-gray-500 uppercase tracking-widest">
        <div className="flex items-center space-x-1.5">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
            <span>Recorded</span>
        </div>
        <div className="flex items-center space-x-1.5">
            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
            <span>No Class marked</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
