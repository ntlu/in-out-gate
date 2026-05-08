'use client';

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import dayjs from 'dayjs';
import { vgPreApi } from '@/lib/api';
import { ArrowRight, Globe } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import Cookies from 'js-cookie';

export default function EntrancePage() {
  const [rfidCode, setRfidCode] = useState('');
  const [dataEntrance, setDataEntrance] = useState<any[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [reasonData, setReasonData] = useState<any[]>([]);
  const [selectedReason, setSelectedReason] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [checkGate, setCheckGate] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations();
  const locale = useLocale();

  const rfidInputRef = useRef<HTMLInputElement>(null);

  const fetchLogs = async () => {
    try {
      const res = await vgPreApi.getAllDataTblLogs();
      const logs = res.data.map((x: any) => ({
        ...x,
        reason: x.reason ? JSON.parse(x.reason) : null,
      }));

      const gate = new URLSearchParams(window.location.search).get('gate');
      const gateName = gate === '1' ? 'gate_1' : gate === '2' ? 'gate_2' : '';
      setCheckGate(gateName);

      if (gateName) {
        setDataEntrance(logs.filter((x: any) => x.gate === gateName));
      } else {
        setDataEntrance(logs);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const fetchReasons = async () => {
    try {
      const res = await axios.get('http://gmo021.cansportsvg.com/api/vg-pre/getAllReason');
      setReasonData(res.data.map((item: any) => JSON.parse(item.reason)));
    } catch (error) {
      console.error('Error fetching reasons:', error);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchReasons();
    const timer = setInterval(() => {
      setCurrentTime(dayjs().format('YYYY-MM-DD HH:mm:ss'));
    }, 1000);

    const focusTimer = setInterval(() => {
      if (rfidInputRef.current) rfidInputRef.current.focus();
    }, 500);

    return () => {
      clearInterval(timer);
      clearInterval(focusTimer);
    };
  }, []);

  const handleRfidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfidCode) return;

    try {
      const res = await axios.post('http://gmo021.cansportsvg.com/api/emp/getByCardNoHrm', {
        card_no: rfidCode,
        type: 'hrm',
        locCompany: 'vg'
      });

      setRfidCode('');

      if (res.data && res.data !== 'null') {
        const user = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
        const empno = user.empno.replace("'", '');

        const userLogs = dataEntrance.filter(entry => entry.empno === empno);
        if (userLogs.length > 0) {
          userLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          user.status = userLogs[0].status;
          user.lastTime = dayjs(userLogs[0].created_at).format('YYYY-MM-DD');
        }

        setUserData(user);
        setPhotoUrl(`http://gmo021.cansportsvg.com/api/pccRfid/publicPhotoByEmpno/${empno}/CSVN@741236`);
        setShowDialog(true);
      }
    } catch (error) {
      console.error('Error loading card data:', error);
    }
  };

  const handleSave = async () => {
    if (!selectedReason || !userData) return;
    if (!confirm('OK')) return;

    setIsLoading(true);
    const empno = userData.empno.replace("'", '');
    const currentDay = dayjs().format('YYYY-MM-DD');

    const requestData = {
      empno: empno,
      reason: JSON.stringify(selectedReason),
      status: currentDay !== userData.lastTime ? 'in' : (userData.status === 'out' ? 'in' : 'out'),
      gate: checkGate,
    };

    try {
      const res = await axios.post('http://gmo021.cansportsvg.com/api/vg-pre/saveData', requestData);
      if (res.status === 200) {
        setShowDialog(false);
        setUserData(null);
        setSelectedReason(null);
        fetchLogs();
      }
    } catch (error) {
      console.error('Error saving data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const changeLocale = (newLocale: string) => {
    Cookies.set('NEXT_LOCALE', newLocale, { expires: 365, path: '/' });
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-black text-white p-0 overflow-hidden select-none relative">
      {/* Language Selector */}
      <div className="absolute top-4 right-4 flex items-center space-x-3 bg-gray-900/50 p-2 rounded-lg border border-gray-800 z-50">
        <Globe className="w-4 h-4 text-gray-400" />
        <button onClick={() => changeLocale('vi')} className={`text-xs hover:text-indigo-400 ${locale === 'vi' ? 'text-indigo-400 font-bold underline' : ''}`}>VI</button>
        <button onClick={() => changeLocale('en')} className={`text-xs hover:text-indigo-400 ${locale === 'en' ? 'text-indigo-400 font-bold underline' : ''}`}>EN</button>
        <button onClick={() => changeLocale('cn')} className={`text-xs hover:text-indigo-400 ${locale === 'cn' ? 'text-indigo-400 font-bold underline' : ''}`}>CN</button>
      </div>

      <div className="flex flex-col items-center py-6">
        <h1 className="text-3xl font-bold">
          Welcome to PCC | {checkGate === 'gate_1' ? (locale === 'cn' ? '1號門' : (locale === 'en' ? 'Gate 1' : 'Cổng 1')) : checkGate === 'gate_2' ? (locale === 'cn' ? '2號門' : (locale === 'en' ? 'Gate 2' : 'Cổng 2')) : ''}
        </h1>
        <h2 className="text-4xl font-mono mt-4">{currentTime}</h2>
      </div>

      <form onSubmit={handleRfidSubmit}>
        <input
          ref={rfidInputRef}
          type="text"
          className="opacity-0 absolute pointer-events-none"
          value={rfidCode}
          onChange={(e) => setRfidCode(e.target.value)}
        />
      </form>

      <div className="flex flex-row p-4 space-x-6">
        <div className="w-1/3 flex justify-center items-start pt-20">
          <img src="/logo.png" alt="logo" className="w-64 h-64 object-contain animate-pulse" />
        </div>

        <div className="w-2/3">
          <div className="bg-gray-900 border border-white rounded overflow-hidden shadow-2xl">
            <table className="min-w-full text-sm">
              <thead className="bg-black border-b-2 border-white">
                <tr>
                  <th className="px-3 py-4 text-center">{t('id')}</th>
                  <th className="px-3 py-4 text-left">{t('name')}</th>
                  <th className="px-3 py-4 text-center">{t('dept')}</th>
                  <th className="px-3 py-4 text-center">{t('status')}</th>
                  <th className="px-3 py-4 text-center">Cổng</th>
                  <th className="px-3 py-4 text-left">{t('reason')}</th>
                  <th className="px-3 py-4 text-center">{t('created_at')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {dataEntrance.slice(0, 12).map((log, index) => (
                  <tr key={index} className="hover:bg-gray-800 transition-colors">
                    <td className="px-3 py-4 text-center border-b border-gray-700">{log.empno}</td>
                    <td className="px-3 py-4 border-b border-gray-700">{log.name}</td>
                    <td className="px-3 py-4 text-center border-b border-gray-700">{log.dept_code}</td>
                    <td className="px-3 py-4 text-center border-b border-gray-700">
                      <span className={`px-4 py-1.5 rounded font-bold uppercase text-xs ${log.status === 'in' ? 'bg-green-600' : 'bg-red-600'}`}>
                        {log.status === 'in' ? t('in') : t('out')}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center border-b border-gray-700">
                      {log.gate === 'gate_1' ? (locale === 'en' ? 'Gate 1' : 'Cổng 1') : (locale === 'en' ? 'Gate 2' : 'Cổng 2')}
                    </td>
                    <td className="px-3 py-4 border-b border-gray-700">
                      {log.reason?.[locale as 'vi' | 'en' | 'cn'] || log.reason?.vi}
                    </td>
                    <td className="px-3 py-4 text-center border-b border-gray-700">
                      {dayjs(log.created_at).format('HH:mm:ss')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Fullscreen Dialog */}
      {showDialog && userData && (
        <div className="fixed inset-0 bg-black z-[100] flex flex-col p-6 overflow-auto">
          <div className="flex flex-col items-center mb-10">
            <h1 className="text-4xl font-bold">
              Welcome to PCC | {checkGate === 'gate_1' ? 'Cổng 1 / 1號門' : checkGate === 'gate_2' ? 'Cổng 2 / 2號門' : ''}
            </h1>
            <h2 className="text-5xl font-mono mt-6">{currentTime}</h2>
          </div>

          <div className="flex flex-col lg:flex-row space-y-10 lg:space-y-0 lg:space-x-10 flex-1">
            <div className="flex flex-col items-center lg:w-1/2">
              <div className="w-80 h-96 bg-gray-800 rounded-xl overflow-hidden border-4 border-white shadow-2xl mb-6">
                <img
                  src={photoUrl}
                  alt="User"
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = '/logo.png')}
                />
              </div>
              <h2 className="text-3xl font-bold">{userData.empno}</h2>
              <h2 className="text-4xl font-bold mt-2">{userData.name}</h2>
              <h2 className="text-2xl text-gray-400 mt-2">{userData.dept_code} - {userData.dept_name}</h2>

              <button
                disabled={!selectedReason || isLoading}
                onClick={handleSave}
                className={`mt-10 px-20 py-8 rounded-2xl text-4xl font-bold flex items-center space-x-4 shadow-2xl transition-transform active:scale-95 disabled:opacity-50 ${dayjs().format('YYYY-MM-DD') !== userData.lastTime || userData.status === 'out'
                  ? 'bg-green-600 hover:bg-green-500'
                  : 'bg-red-600 hover:bg-red-500'
                  }`}
              >
                <span>{dayjs().format('YYYY-MM-DD') !== userData.lastTime || userData.status === 'out' ? t('in') : t('out')}</span>
                <ArrowRight className="w-12 h-12" />
              </button>
            </div>

            <div className="lg:w-1/2 bg-white rounded-3xl p-8 shadow-2xl">
              <h1 className="text-4xl font-bold text-black text-center mb-10">Chọn lý do / 選擇理由 / Select Reason:</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto max-h-[50vh]">
                {reasonData.map((reason, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedReason(reason)}
                    className={`p-6 rounded-2xl text-xl font-bold transition-all border-4 ${selectedReason === reason
                      ? 'bg-indigo-600 text-white border-indigo-400 scale-105'
                      : 'bg-green-500 text-white border-transparent hover:bg-green-400'
                      }`}
                  >
                    <div>{reason[locale as 'vi' | 'en' | 'cn'] || reason.vi}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-10">
            <button
              onClick={() => { setShowDialog(false); setUserData(null); setSelectedReason(null); }}
              className="text-7xl hover:scale-110 transition-transform"
            >
              ❌
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
