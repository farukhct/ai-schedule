import React, { useState, useEffect } from 'react';
import {
  LogOut,
  Printer,
  Database,
  Download,
  Clock
} from 'lucide-react';
import { User, AppSettings } from '../types';
import { GovtEmblem } from './GovtEmblem';

interface HeaderProps {
  user: User;
  settings: AppSettings;
  onLogout: () => void;
  onOpenPrint: () => void;
  onOpenBackup: () => void;
  onOpenProfile: () => void;
  onOpenInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  settings,
  onLogout,
  onOpenPrint,
  onOpenBackup,
  onOpenProfile,
  onOpenInstall
}) => {
  const [lang, setLang] = useState<'EN' | 'BN'>('EN');
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleDateString(lang === 'BN' ? 'bn-BD' : 'en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }) +
          ' · ' +
          now.toLocaleTimeString(lang === 'BN' ? 'bn-BD' : 'en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 15000);
    return () => clearInterval(interval);
  }, [lang]);

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-[#DCE3DF]">
      <div className="portal-top-stripe w-full" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <GovtEmblem size={36} className="shrink-0" />
          <div className="min-w-0">
            <span className="block text-base sm:text-lg font-bold tracking-tight text-[#006A4E] font-display whitespace-nowrap truncate">
              {settings.applicationName || 'Justice Schedule'}
            </span>
          </div>
        </div>

        {/* Utility Actions & User */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-mono tabular-nums mr-1 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-[#006A4E]" />
            <span>{timeStr}</span>
          </div>

          <div className="hidden sm:flex items-center p-0.5 bg-[#EFF3F1] rounded-md border border-[#DCE3DF]">
            <button
              type="button"
              onClick={() => setLang('EN')}
              className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'EN' ? 'bg-white text-[#006A4E] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('BN')}
              className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'BN' ? 'bg-white text-[#006A4E] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            onClick={onOpenInstall}
            title="Download Windows Console (.msc) & Desktop Installer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md btn-portal-secondary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install .MSC</span>
          </button>

          <button
            onClick={onOpenPrint}
            title="Print Schedule Report (Ctrl+P)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-[#F3F6F4] rounded-md border border-[#DCE3DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#006A4E]" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            onClick={onOpenBackup}
            title="Database Backup & System Settings"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-[#F3F6F4] rounded-md border border-[#DCE3DF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[#006A4E]" />
            <span>Backup</span>
          </button>

          <div className="h-6 w-px bg-[#DCE3DF] hidden sm:block" />

          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 px-1.5 py-1 rounded-md hover:bg-[#F3F6F4] transition-colors text-left cursor-pointer shrink-0"
            title="View profile"
          >
            <div className="w-8 h-8 rounded-full bg-[#006A4E] text-white flex items-center justify-center font-semibold text-xs">
              {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-semibold text-slate-900 whitespace-nowrap max-w-[140px] truncate">
                {user.fullName}
              </div>
              <div className="text-[11px] text-slate-500 whitespace-nowrap">
                {user.role}
              </div>
            </div>
          </button>

          <button
            onClick={onLogout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#B42318] hover:text-white bg-white hover:bg-[#B42318] rounded-md border border-rose-200 hover:border-[#B42318] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
