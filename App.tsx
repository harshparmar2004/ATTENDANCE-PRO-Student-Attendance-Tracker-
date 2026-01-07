
import React, { useState, useCallback, useEffect } from 'react';
import { Subject, AttendanceRecord, AttendanceStatus, Session, SemesterConfig } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import Calendar from './components/Calendar';
import DailyAttendanceSheet from './components/DailyAttendanceSheet';
import AttendanceSummary from './components/AttendanceSummary';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { SettingsIcon } from './components/icons/SettingsIcon';
import { LogoutIcon } from './components/icons/LogoutIcon';
import { supabase } from './lib/supabaseClient';

const App: React.FC = () => {
  const [subjects, setSubjects] = useLocalStorage<Subject[]>('subjects', [
    { id: '1', name: 'Engineering Mathematics' },
    { id: '2', name: 'Data Structures' },
    { id: '3', name: 'Digital Circuits' },
    { id: '4', name: 'Signals & Systems' },
    { id: '5', name: 'Physics' },
  ]);
  const [attendance, setAttendance] = useLocalStorage<AttendanceRecord>('attendance', {});
  const [semesterConfig, setSemesterConfig] = useLocalStorage<SemesterConfig>('semesterConfig', {
    startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    endDate: new Date(new Date().getFullYear(), 5, 30).toISOString().split('T')[0],
  });
  
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [session, setSession] = useState<Session | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<'enabled' | 'local'>('enabled');

  const handleSchemaError = useCallback((error: any) => {
    if (!error) return false;
    const msg = error.message?.toLowerCase() || '';
    const code = error.code || '';
    
    const isMissing = code === '42P01' || 
                      code === 'PGRST116' || 
                      msg.includes('not found') || 
                      msg.includes('schema cache');
                      
    if (isMissing) {
      setSyncStatus('local');
      return true;
    }
    return false;
  }, []);

  const fetchData = useCallback(async (user: any) => {
    setLoadingData(true);
    try {
      const { data: subjectsData, error: subjectsError } = await supabase
        .from('subjects')
        .select('subject_id, name')
        .eq('user_id', user.id);
        
      if (subjectsError) {
        if (handleSchemaError(subjectsError)) {
          setLoadingData(false);
          return;
        }
        throw subjectsError;
      }

      setSyncStatus('enabled');

      const [attendanceRes, settingsRes] = await Promise.all([
        supabase.from('attendance').select('date, subject_id, status').eq('user_id', user.id),
        supabase.from('user_settings').select('semester_start, semester_end').eq('user_id', user.id).maybeSingle()
      ]);

      if (subjectsData && subjectsData.length > 0) {
        setSubjects(subjectsData.map(s => ({ id: s.subject_id, name: s.name })));
      }
      
      if (attendanceRes.data && attendanceRes.data.length > 0) {
        const fetchedAttendance: AttendanceRecord = {};
        attendanceRes.data.forEach(record => {
          if (!fetchedAttendance[record.date]) fetchedAttendance[record.date] = {};
          fetchedAttendance[record.date][record.subject_id] = record.status as AttendanceStatus;
        });
        setAttendance(fetchedAttendance);
      }

      if (settingsRes.data) {
        setSemesterConfig({
          startDate: settingsRes.data.semester_start,
          endDate: settingsRes.data.semester_end
        });
      }
    } catch (err: any) {
      setSyncStatus('local');
    } finally {
      setLoadingData(false);
    }
  }, [setSubjects, setAttendance, setSemesterConfig, handleSchemaError]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchData(session.user);
      else setLoadingData(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchData(session.user);
    });

    return () => subscription.unsubscribe();
  }, [fetchData]);

  const uploadData = useCallback(async (user: any) => {
    if (syncStatus !== 'enabled') return;
    try {
      const subjectsToUpload = subjects.map(s => ({ user_id: user.id, subject_id: s.id, name: s.name }));
      if (subjectsToUpload.length > 0) {
        await supabase.from('subjects').upsert(subjectsToUpload, { onConflict: 'user_id,subject_id' });
      }

      const attendanceToUpload = Object.entries(attendance).flatMap(([date, day]) => 
        Object.entries(day).map(([subject_id, status]) => ({ user_id: user.id, date, subject_id, status }))
      );

      if (attendanceToUpload.length > 0) {
        await supabase.from('attendance').upsert(attendanceToUpload, { onConflict: 'user_id,date,subject_id' });
      }

      await supabase.from('user_settings').upsert({
        user_id: user.id,
        semester_start: semesterConfig.startDate,
        semester_end: semesterConfig.endDate
      }, { onConflict: 'user_id' });
    } catch (e) {}
  }, [subjects, attendance, semesterConfig, syncStatus]);

  const handleUpdateAttendance = useCallback(async (date: Date, subjectId: string, status: AttendanceStatus) => {
    const dateString = date.toISOString().split('T')[0];
    if (dateString < semesterConfig.startDate || dateString > semesterConfig.endDate) return;

    setAttendance(prev => {
      const newAttendance = { ...prev };
      if (!newAttendance[dateString]) newAttendance[dateString] = {};
      newAttendance[dateString][subjectId] = status;
      return newAttendance;
    });

    if (session && syncStatus === 'enabled') {
      try {
        await supabase.from('attendance').upsert({
          user_id: session.user.id,
          date: dateString,
          subject_id: subjectId,
          status: status
        }, { onConflict: 'user_id,date,subject_id' });
      } catch (e) {}
    }
  }, [setAttendance, session, semesterConfig, syncStatus]);

  const handleSaveSettings = async (newSubjects: Subject[], newSemesterConfig: SemesterConfig) => {
    setSubjects(newSubjects);
    setSemesterConfig(newSemesterConfig);
    setIsSettingsOpen(false);
    if (session && syncStatus === 'enabled') {
      await uploadData(session.user);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto flex flex-col min-h-[90vh]">
        <header className="flex justify-between items-center mb-6 pb-4 border-b border-gray-800">
          <div className="flex flex-col">
            <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-tight">
              ATTENDANCE PRO
            </h1>
            <div className="flex items-center mt-0.5 space-x-2">
              <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">
                Student Attendance Dashboard
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {session && (
              <button
                onClick={() => supabase.auth.signOut()}
                className="p-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-all border border-gray-700/50"
              >
                <LogoutIcon />
              </button>
            )}
            <button
              onClick={() => session ? setIsSettingsOpen(true) : setIsAuthOpen(true)}
              className="p-2.5 rounded-xl bg-gray-800 hover:bg-cyan-900/30 text-gray-400 hover:text-cyan-400 transition-all border border-gray-700/50"
            >
              <SettingsIcon />
            </button>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-gray-800/50 p-6 rounded-3xl border border-gray-700/50 shadow-xl backdrop-blur-sm">
            <Calendar 
                onDateClick={(date) => setSelectedDate(date)} 
                attendance={attendance} 
                semesterConfig={semesterConfig} 
            />
          </div>
          <div className="lg:col-span-1 bg-gray-800/50 p-6 rounded-3xl border border-gray-700/50 shadow-xl backdrop-blur-sm">
            <AttendanceSummary 
                subjects={subjects} 
                attendance={attendance} 
                semesterConfig={semesterConfig}
            />
          </div>
        </main>

        <footer className="mt-auto pt-8 pb-4 border-t border-gray-800 flex flex-col items-center space-y-8">
          {/* Centered System Legend */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">System Legend:</div>
            <div className="flex items-center space-x-4 sm:space-x-6">
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 flex items-center justify-center bg-green-500 text-white text-[10px] font-black rounded-md">P</span>
                <span className="text-[11px] text-gray-400 font-medium">Present</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 flex items-center justify-center bg-red-500 text-white text-[10px] font-black rounded-md">A</span>
                <span className="text-[11px] text-gray-400 font-medium">Absent</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 flex items-center justify-center bg-blue-600 text-white text-[10px] font-black rounded-md">N</span>
                <span className="text-[11px] text-gray-400 font-medium">No Class</span>
              </div>
            </div>
          </div>

          {/* Login Call to Action */}
          {!session && (
            <div className="w-full flex justify-center">
              <div className="bg-cyan-900/10 border border-cyan-500/20 p-4 rounded-2xl flex flex-col sm:flex-row items-center sm:space-x-6 space-y-4 sm:space-y-0 max-w-2xl w-full">
                <div className="hidden sm:block w-1.5 h-10 bg-cyan-500 rounded-full"></div>
                <div className="text-center sm:text-left flex-grow">
                  <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-tight">Unlock Cloud Storage</h4>
                  <p className="text-[10px] text-gray-500 leading-relaxed max-w-md">Sign in to sync your attendance across all your devices and never lose your data.</p>
                </div>
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-black px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-cyan-900/20 active:scale-95 whitespace-nowrap"
                >
                  LOGIN NOW
                </button>
              </div>
            </div>
          )}
        </footer>
      </div>

      {selectedDate && (
        <DailyAttendanceSheet
          date={selectedDate}
          subjects={subjects}
          attendanceForDay={attendance[selectedDate.toISOString().split('T')[0]] || {}}
          semesterConfig={semesterConfig}
          onUpdateAttendance={handleUpdateAttendance}
          onClose={() => setSelectedDate(null)}
        />
      )}

      {isSettingsOpen && (
        <Settings
          subjects={subjects}
          semesterConfig={semesterConfig}
          onSave={handleSaveSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {isAuthOpen && (
        <Auth 
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={(s) => { fetchData(s.user); setIsAuthOpen(false); }}
        />
      )}
    </div>
  );
};

export default App;
