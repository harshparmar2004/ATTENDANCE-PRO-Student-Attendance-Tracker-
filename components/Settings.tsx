
import React, { useState, useEffect } from 'react';
import { Subject, SemesterConfig } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface SettingsProps {
  subjects: Subject[];
  semesterConfig: SemesterConfig;
  onSave: (newSubjects: Subject[], newSemesterConfig: SemesterConfig) => void;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ subjects, semesterConfig, onSave, onClose }) => {
  const [localSubjects, setLocalSubjects] = useState<Subject[]>(subjects);
  const [localSemester, setLocalSemester] = useState<SemesterConfig>(semesterConfig);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (new Date(localSemester.endDate) < new Date(localSemester.startDate)) {
      setDateError("End date cannot be earlier than start date.");
    } else {
      setDateError(null);
    }
  }, [localSemester.startDate, localSemester.endDate]);

  const handleSubjectNameChange = (id: string, newName: string) => {
    setLocalSubjects(
      localSubjects.map(s => (s.id === id ? { ...s, name: newName } : s))
    );
  };

  const handleAddSubject = () => {
    if (newSubjectName.trim() && localSubjects.length < 10) {
      const newSubject: Subject = {
        id: new Date().getTime().toString(),
        name: newSubjectName.trim(),
      };
      setLocalSubjects([...localSubjects, newSubject]);
      setNewSubjectName('');
    }
  };
  
  const handleRemoveSubject = (id: string) => {
    if (localSubjects.length > 5) {
      setLocalSubjects(localSubjects.filter(s => s.id !== id));
    }
  };

  const handleSave = () => {
    if (!dateError) {
      onSave(localSubjects, localSemester);
    }
  };

  return (
     <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 ease-out border border-gray-700">
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold text-cyan-400">Settings</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition-colors">
            <CloseIcon />
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
          
          <section className="bg-gray-900/40 p-4 rounded-xl border border-gray-700">
            <h4 className="text-gray-200 font-semibold mb-4 flex items-center">
              <span className="w-1.5 h-6 bg-cyan-500 rounded-full mr-2"></span>
              Semester Schedule
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-widest mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={localSemester.startDate}
                  onChange={(e) => setLocalSemester(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 uppercase tracking-widest mb-1.5">End Date</label>
                <input
                  type="date"
                  value={localSemester.endDate}
                  onChange={(e) => setLocalSemester(prev => ({ ...prev, endDate: e.target.value }))}
                  className={`w-full bg-gray-800 border text-white rounded-lg px-3 py-2.5 focus:ring-2 outline-none transition-all ${
                    dateError ? 'border-red-500 focus:ring-red-500/50' : 'border-gray-600 focus:ring-cyan-500/50 focus:border-cyan-500'
                  }`}
                />
              </div>
            </div>
            {dateError && (
              <p className="mt-2 text-xs text-red-400 font-medium">{dateError}</p>
            )}
            <p className="mt-3 text-[10px] text-gray-500 italic">
              * Calculations like attendance percentage and progress will only consider this date range.
            </p>
          </section>

          <section>
            <h4 className="text-gray-200 font-semibold mb-4 flex items-center">
              <span className="w-1.5 h-6 bg-cyan-500 rounded-full mr-2"></span>
              Subject Management
            </h4>
            <div className="space-y-3">
              {localSubjects.map(subject => (
                <div key={subject.id} className="flex items-center space-x-2 group">
                  <input
                    type="text"
                    value={subject.name}
                    onChange={(e) => handleSubjectNameChange(subject.id, e.target.value)}
                    className="flex-grow bg-gray-700/50 border border-gray-600 text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all"
                  />
                  <button
                    onClick={() => handleRemoveSubject(subject.id)}
                    disabled={localSubjects.length <= 5}
                    className="p-2 rounded-lg bg-red-900/20 hover:bg-red-700/40 text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <TrashIcon />
                  </button>
                </div>
              ))}
              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="Add new subject..."
                  className="flex-grow bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-cyan-500/50 outline-none"
                  disabled={localSubjects.length >= 10}
                />
                <button
                  onClick={handleAddSubject}
                  disabled={localSubjects.length >= 10 || !newSubjectName.trim()}
                  className="p-2.5 rounded-lg bg-cyan-900/30 hover:bg-cyan-600 text-cyan-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <PlusIcon />
                </button>
              </div>
            </div>
          </section>
        </div>
        <div className="p-6 bg-gray-900/50 rounded-b-2xl flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-5 py-2 text-gray-400 hover:text-white font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!!dateError}
              className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-cyan-500/20"
            >
              Apply Settings
            </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
