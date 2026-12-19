import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Search,
  Printer,
  Users,
  KeyRound,
  Database,
  Info,
  LogOut,
  Download
} from 'lucide-react';
import { User } from '../types';

export type ActiveNavTab = 'dashboard' | 'schedule' | 'search' | 'print' | 'install' | 'users' | 'backup' | 'password' | 'profile';

interface SidebarProps {
  activeTab: ActiveNavTab;
  onSelectTab: (tab: ActiveNavTab) => void;
  user: User;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  user,
  onLogout
}) => {
  const navItems = [
    { id: 'dashboard' as ActiveNavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule' as ActiveNavTab, label: 'Cause List & Schedules', icon: CalendarDays },
    { id: 'search' as ActiveNavTab, label: 'Search Records', icon: Search },
    { id: 'print' as ActiveNavTab, label: 'Print Reports', icon: Printer },
    { id: 'install' as ActiveNavTab, label: 'Windows .MSC Console', icon: Download },
  ];

  if (user.role === 'Administrator') {
    navItems.push({ id: 'users' as ActiveNavTab, label: 'User Management', icon: Users });
  }

  navItems.push(
    { id: 'backup' as ActiveNavTab, label: 'Backup & Settings', icon: Database },
    { id: 'password' as ActiveNavTab, label: 'Change Password', icon: KeyRound },
    { id: 'profile' as ActiveNavTab, label: 'Account Profile', icon: Info }
  );

  return (
    <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-[#DCE3DF] flex flex-col justify-between shrink-0 no-print">
      <div className="py-5 px-3">
        <div className="px-3 mb-2 text-xs font-semibold text-slate-400">
          Portal Menu
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-colors text-left cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#ECF6F1] text-[#006A4E] font-semibold'
                    : 'text-slate-700 hover:bg-[#F3F6F4] hover:text-slate-900 font-medium'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#006A4E]' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Shortcuts & Sign Out */}
      <div className="hidden md:block p-4 border-t border-[#E5EAE7] space-y-3 text-xs text-slate-600">
        <div className="bg-[#F8FBF9] rounded-md p-3 space-y-1.5 border border-[#DCE3DF]">
          <div className="font-semibold text-slate-800 text-xs">
            Keyboard Shortcuts
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">New Schedule</span>
            <kbd className="font-mono text-[11px] text-slate-700">Ctrl+N</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Quick Search</span>
            <kbd className="font-mono text-[11px] text-slate-700">Ctrl+F</kbd>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Print Preview</span>
            <kbd className="font-mono text-[11px] text-slate-700">Ctrl+P</kbd>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 bg-white hover:bg-rose-50 text-[#B42318] rounded-md border border-[#DCE3DF] hover:border-rose-200 text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
