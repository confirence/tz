import { useState, useCallback } from "react";
import { metrics, type Metric } from "./data/metrics";
import { MetricChart } from "./components/MetricChart";
import { cn } from "./utils/cn";

/* ── Форматирование ── */

function fmt(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function fmtPct(pct: number): string {
  if (pct === 0) return "0%";
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

/* ── Цвета ячейки «Вчера + %» (фон всей ячейки) ── */

function yesterdayBg(pct: number): string {
  if (pct > 0) return "bg-green-100/60";
  if (pct < 0) return "bg-red-100/60";
  return "bg-gray-100/60";
}

function yesterdayNumColor(pct: number): string {
  if (pct > 0) return "text-green-800";
  if (pct < 0) return "text-red-800";
  return "text-gray-700";
}

/* 0% → зелёный текст; + → зелёный; – → красный */
function pctColor(pct: number): string {
  if (pct >= 0) return "text-green-600";
  return "text-red-600";
}

/* ── Цвета ячейки «Этот день недели»: current vs weekday_total ── */

function weekdayBg(current: number, weekday: number): string {
  if (current > weekday) return "bg-green-100/60";
  if (current < weekday) return "bg-red-100/60";
  return "bg-gray-100/60";
}

function weekdayText(current: number, weekday: number): string {
  if (current > weekday) return "text-green-800";
  if (current < weekday) return "text-red-800";
  return "text-gray-700";
}

/* ── Компонент ── */

const SPLIT = 1; // после 1-й строки вставляем график

export function App() {
  const [activeId, setActiveId] = useState(metrics[0].id);
  const active = metrics.find((m) => m.id === activeId) ?? metrics[0];

  const pick = useCallback((id: string) => setActiveId(id), []);

  /* Рендер одной строки таблицы */
  const row = (m: Metric) => {
    const isActive = m.id === activeId;

    return (
      <tr
        key={m.id}
        onClick={() => pick(m.id)}
        className={cn(
          "border-b border-gray-200 cursor-pointer transition-colors",
          isActive && "relative"
        )}
      >
        {/* 1. Показатель */}
        <td
          className={cn(
            "py-2.5 px-4 text-sm font-medium",
            isActive
              ? "text-green-800 bg-green-50/50 border-l-[3px] border-l-green-500"
              : "text-gray-800 border-l-[3px] border-l-transparent hover:bg-gray-50/40"
          )}
        >
          {m.label}
        </td>

        {/* 2. Текущий день — всегда синий */}
        <td className="py-2.5 px-4 text-sm text-right font-semibold text-sky-900 bg-blue-50/70 tabular-nums">
          {fmt(m.current)}
        </td>

        {/* 3. Вчера + % — одна ячейка */}
        <td className={cn("py-2.5 px-4 text-sm tabular-nums", yesterdayBg(m.change_pct))}>
          <div className="flex items-center justify-between gap-4">
            <span className={cn("font-semibold", yesterdayNumColor(m.change_pct))}>
              {fmt(m.yesterday)}
            </span>
            <span className={cn("font-bold text-xs whitespace-nowrap", pctColor(m.change_pct))}>
              {fmtPct(m.change_pct)}
            </span>
          </div>
        </td>

        {/* 4. Этот день недели */}
        <td
          className={cn(
            "py-2.5 px-4 text-sm text-right font-semibold tabular-nums",
            weekdayBg(m.current, m.weekday_total),
            weekdayText(m.current, m.weekday_total)
          )}
        >
          {fmt(m.weekday_total)}
        </td>
      </tr>
    );
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5]">
      <main className="max-w-[1100px] mx-auto px-4 py-6">
        <h1 className="text-lg font-bold text-gray-800 mb-4">Показатели</h1>

        {/* ====  ЕДИНАЯ ТАБЛИЦА  ==== */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full border-collapse text-sm table-fixed">
            {/* Фиксированные ширины колонок */}
            <colgroup>
              <col /> {/* Показатель — auto */}
              <col className="w-[140px]" /> {/* Текущий день */}
              <col className="w-[200px]" /> {/* Вчера + % */}
              <col className="w-[160px]" /> {/* Этот день недели */}
            </colgroup>

            {/* ── Шапка ── */}
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 bg-gray-50/80">
                  Показатель
                </th>
                <th className="py-3 px-4 text-right text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50/60">
                  Текущий день
                </th>
                <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 bg-gray-50/80">
                  Вчера
                </th>
                <th className="py-3 px-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 bg-gray-50/80">
                  Этот день недели
                </th>
              </tr>
            </thead>

            <tbody>
              {/* ── Первая строка (Выручка) ── */}
              {metrics.slice(0, SPLIT).map(row)}

              {/* ── ГРАФИК (внутри таблицы) ── */}
              <tr className="border-b border-gray-200">
                <td colSpan={4} className="px-4 py-4 bg-white">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-600">
                      {active.label}
                    </span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                      За неделю
                    </span>
                  </div>
                  <MetricChart metric={active} />
                </td>
              </tr>

              {/* ── Остальные строки ── */}
              {metrics.slice(SPLIT).map(row)}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs text-gray-400 text-center">
          Нажмите на строку, чтобы увидеть график
        </p>
      </main>
    </div>
  );
}
