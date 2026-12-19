import React from 'react';
import { Calendar, CalendarCheck2, Clock, CalendarDays, Eye, Printer, PlusCircle, BellRing } from 'lucide-react';
import { DashboardStats, Schedule } from '../types';
import { formatDisplayDate } from '../utils/dateUtils';

interface DashboardCardsProps {
  stats: DashboardStats;
  onViewSchedule: (schedule: Schedule) => void;
  onPrintSchedule: (schedule: Schedule) => void;
  onNewSchedule: () => void;
  onViewAllToday: () => void;
  onPrintToday?: () => void;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({
  stats,
  onViewSchedule,
  onPrintSchedule,
  onNewSchedule,
  onViewAllToday,
  onPrintToday
}) => {
  return (
    <div className="space-y-6">
      {/* Daily Bulletin Strip */}
      <div className="bg-[#ECF6F1] border border-[#B7DFCB] rounded-lg px-4 py-2.5 flex items-center gap-3 text-xs text-[#064E3B]">
        <div className="flex items-center gap-1.5 font-semibold text-[#006A4E] shrink-0">
          <BellRing className="w-4 h-4" />
          <span>Court Notice:</span>
        </div>
        <div className="truncate">
          আজকের সকল বেঞ্চ এবং আদালতের দৈনন্দিন কার্যতালিকা ও কজ লিস্ট প্রস্তুত রয়েছে। যেকোনো মামলার তথ্য দ্রুত অনুসন্ধান করুন।
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#DCE3DF] rounded-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Schedules</p>
            <h3 className="text-3xl font-bold text-[#006A4E] mt-1 tabular-nums">{stats.totalSchedules}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">All registered matters</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#ECF6F1] flex items-center justify-center text-[#006A4E] shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#DCE3DF] rounded-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Today's Schedule</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">{stats.todaySchedules}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Matters listed for today</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#ECF6F1] flex items-center justify-center text-[#006A4E] shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#DCE3DF] rounded-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Upcoming Schedule</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">{stats.upcomingSchedules}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Future court proceedings</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#F3F6F4] flex items-center justify-center text-slate-600 shrink-0">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#DCE3DF] rounded-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">This Month</p>
            <h3 className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">{stats.thisMonthSchedules}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Monthly cause list count</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-[#F3F6F4] flex items-center justify-center text-slate-600 shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Today's & Upcoming Schedule Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Today's Schedule */}
        <div className="bg-white border border-[#DCE3DF] rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-[#006A4E] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Clock className="w-4 h-4 text-emerald-100 shrink-0" />
              <h4 className="text-sm font-semibold truncate">Today's Cause List</h4>
            </div>
            {stats.todaySchedules > 0 && (
              <div className="flex items-center gap-2.5 shrink-0">
                {onPrintToday && (
                  <button
                    onClick={onPrintToday}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#006A4E] bg-white hover:bg-[#ECF6F1] rounded transition-colors cursor-pointer whitespace-nowrap"
                    title="Print Today's Cause List"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print List</span>
                  </button>
                )}
                <button
                  onClick={onViewAllToday}
                  className="text-xs font-medium text-emerald-50 hover:text-white underline cursor-pointer whitespace-nowrap"
                >
                  View All ({stats.todaySchedules})
                </button>
              </div>
            )}
          </div>

          <div className="p-4 flex-1 bg-[#FAFBFB]">
            {stats.todayList && stats.todayList.length > 0 ? (
              <div className="divide-y divide-[#E5EAE7] bg-white rounded-md border border-[#DCE3DF] overflow-hidden">
                {stats.todayList.map((item) => (
                  <div
                    key={item.scheduleId}
                    className="p-3.5 hover:bg-[#F3F8F5] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="font-mono font-semibold text-[#006A4E] tabular-nums">
                          {item.scheduleTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900 truncate">{item.venue}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-400 tabular-nums">SL #{item.serialNo}</span>
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      {item.remarks && (
                        <p className="text-[11px] text-slate-500 italic line-clamp-1">
                          Remarks: {item.remarks}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onViewSchedule(item)}
                        className="p-1.5 text-slate-500 hover:text-[#006A4E] hover:bg-[#ECF6F1] rounded transition-colors cursor-pointer"
                        title="View Schedule"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onPrintSchedule(item)}
                        className="p-1.5 text-slate-500 hover:text-[#006A4E] hover:bg-[#ECF6F1] rounded transition-colors cursor-pointer"
                        title="Print Hearing Slip"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center flex flex-col items-center justify-center text-slate-500">
                <Clock className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No schedule listed for today.</p>
                <p className="text-xs text-slate-400 mt-1">Select an upcoming date or add a new proceeding matter.</p>
                <button
                  onClick={onNewSchedule}
                  className="mt-3.5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md btn-portal-primary cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Schedule Matter</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Schedule */}
        <div className="bg-white border border-[#DCE3DF] rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-[#064E3B] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarCheck2 className="w-4 h-4 text-emerald-100 shrink-0" />
              <h4 className="text-sm font-semibold truncate">Upcoming Docket</h4>
            </div>
            <span className="text-xs text-emerald-100 whitespace-nowrap">Chronological</span>
          </div>

          <div className="p-4 flex-1 bg-[#FAFBFB]">
            {stats.upcomingList && stats.upcomingList.length > 0 ? (
              <div className="divide-y divide-[#E5EAE7] bg-white rounded-md border border-[#DCE3DF] overflow-hidden">
                {stats.upcomingList.map((item) => (
                  <div
                    key={item.scheduleId}
                    className="p-3.5 hover:bg-[#F3F8F5] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatDisplayDate(item.scheduleDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-[#006A4E] tabular-nums">
                          {item.scheduleTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700 truncate">{item.venue}</span>
                      </div>
                      <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      {item.remarks && (
                        <p className="text-[11px] text-slate-500 italic line-clamp-1">
                          Remarks: {item.remarks}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onViewSchedule(item)}
                        className="p-1.5 text-slate-500 hover:text-[#006A4E] hover:bg-[#ECF6F1] rounded transition-colors cursor-pointer"
                        title="View Schedule"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onPrintSchedule(item)}
                        className="p-1.5 text-slate-500 hover:text-[#006A4E] hover:bg-[#ECF6F1] rounded transition-colors cursor-pointer"
                        title="Print Hearing Slip"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 text-center flex flex-col items-center justify-center text-slate-500">
                <CalendarDays className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No upcoming schedules found.</p>
                <p className="text-xs text-slate-400 mt-1">All matters are current or no proceedings scheduled.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
