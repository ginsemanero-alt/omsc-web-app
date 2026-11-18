import { Loader2, Send } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { Card } from "../ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { TOO_FEW_TEXT, isTooFew } from "../../lib/analyticsFilters";
import type { MaterialReachRow, MaterialReachSummary } from "../../lib/materialReach";

// Material reach by course: how many students opened at least one linked
// IEC material (PHASE 32). Presentational — the dashboard owns the data
// (so the PDF export can use it) and the filters. A course or year level with fewer than 5 students shows only
// its student count: "Too few to report" replaces how many opened and the percentage.

interface Props {
  data: MaterialReachSummary | null;
  loading: boolean;
  error: string | null;
  iecProgramId: string;
  onIecProgramChange: (value: string) => void;
  includeTest: boolean;
  onIncludeTestChange: (value: boolean) => void;
}

const BAR_COLOR = "#4f46e5";

const pctLabel = (pct: number | null) => (pct === null ? "—" : `${pct}%`);

function ReachTable({ title, rows }: { title: string; rows: MaterialReachRow[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-[13px] font-semibold text-[#5B6477] border-b border-[#E5E7F0]">
            <th scope="col" className="py-2 pr-3">{title}</th>
            <th scope="col" className="py-2 px-3 text-right">Students</th>
            <th scope="col" className="py-2 px-3 text-right">Opened ≥ 1</th>
            <th scope="col" className="py-2 pl-3 text-right">Reached</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-[#F0F1F7] last:border-0">
              <td className="py-2.5 pr-3 font-semibold text-[#1E1B4B]">
                <span className="mr-2">{row.key}</span>
              </td>
              <td className="py-2.5 px-3 text-right tabular-nums">{row.students}</td>
              {isTooFew(row.students) ? (
                <td colSpan={2} className="py-2.5 pl-3 text-right text-xs font-bold text-[#92400E]">{TOO_FEW_TEXT}</td>
              ) : (
                <>
                  <td className="py-2.5 px-3 text-right tabular-nums">{row.reached}</td>
                  <td className="py-2.5 pl-3 text-right tabular-nums font-bold text-[#1E1B4B]">
                    {pctLabel(row.pct)}
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MaterialReachSection({
  data,
  loading,
  error,
  iecProgramId,
  onIecProgramChange,
  includeTest,
  onIncludeTestChange,
}: Props) {
  const courses = data?.by_course ?? [];
  // The chart shows only courses of 5 or more students; the others are listed in the table as "Too few to report".
  const chartCourses = courses.filter((row) => !isTooFew(row.students));
  const hiddenCourses = courses.filter((row) => isTooFew(row.students));
  const years = data?.by_year_level ?? [];
  const programs = data?.options.iec_programs ?? [];
  const noLinks = !!data && data.linked_materials === 0;

  return (
    <Card className="border-none shadow-none rounded-[32px] p-5 md:p-7 bg-white">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-lg md:text-xl font-bold text-[#1E1B4B]">Material reach by course</h2>
          </div>
          <p className="mt-1 text-[13px] font-semibold text-slate-400">
            Students who opened at least one linked IEC material
            {data ? ` · ${data.linked_materials} linked material${data.linked_materials === 1 ? "" : "s"} counted` : ""}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex flex-col gap-1.5 min-w-0 sm:w-64">
            <span id="reach-iec-program" className="text-[13px] font-semibold text-[#334155]">IEC program</span>
            <Select value={iecProgramId} onValueChange={onIecProgramChange}>
              <SelectTrigger
                aria-labelledby="reach-iec-program"
                className="h-11 rounded-[14px] bg-[#F5F6FB] border-[1.5px] border-[#DDE1EE] text-sm text-[#1E293B]"
              >
                <SelectValue placeholder="All programs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All programs</SelectItem>
                {programs.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>
                    {p.title.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex items-center gap-2 h-11 text-sm font-semibold text-[#334155] cursor-pointer">
            <input
              type="checkbox"
              checked={includeTest}
              onChange={(e) => onIncludeTestChange(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            Include test accounts (this section only)
          </label>
        </div>
      </div>

      <div className="mt-5">
        {error ? (
          <p role="alert" className="text-sm font-semibold text-red-600">
            Could not load material reach: {error}
          </p>
        ) : loading && !data ? (
          <div className="flex items-center gap-2 text-sm text-slate-400" role="status">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Loading material reach...
          </div>
        ) : !data || data.overall.students === 0 ? (
          <p className="text-sm text-slate-500">No students match the current filters.</p>
        ) : (
          <div className={`flex flex-col gap-6 ${loading ? "opacity-60" : ""}`}>
            {noLinks && (
              <p className="m-0 rounded-2xl bg-[#FEF3C7] text-[#92400E] text-sm font-semibold px-4 py-3">
                {iecProgramId === "all"
                  ? "No IEC materials are linked to any program yet, so no student can show as reached."
                  : "This program has no linked IEC materials, so no student can show as reached."}
              </p>
            )}

            <p className="m-0 text-sm text-[#334155]">
              {isTooFew(data.overall.students) ? (
                <>Overall: <strong>{TOO_FEW_TEXT}</strong> ({data.overall.students} {data.overall.students === 1 ? "student" : "students"})</>
              ) : (
                <>
                  Overall: <strong>{data.overall.reached}</strong> of <strong>{data.overall.students}</strong> students
                  ({pctLabel(data.overall.pct)})
                </>
              )}
            </p>

            <div role="img" aria-label="Horizontal bar chart: percentage of students reached, per course">
              <ResponsiveContainer width="100%" height={Math.max(160, chartCourses.length * 40 + 40)}>
                <BarChart data={chartCourses} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="key" width={150} tick={{ fontSize: 12 }} interval={0} />
                  <Tooltip
                    formatter={(value: number, _name, item: any) => [
                      `${value}% (${item.payload.reached} of ${item.payload.students} students)`,
                      "Reached",
                    ]}
                  />
                  <Bar dataKey="pct" radius={[0, 6, 6, 0]}>
                    {chartCourses.map((row) => (
                      <Cell key={row.key} fill={BAR_COLOR} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {hiddenCourses.length > 0 && (
              <p className="m-0 text-xs font-semibold text-[#92400E]">
                Not in the chart ({TOO_FEW_TEXT}): {hiddenCourses.map((row) => `${row.key} (${row.students} ${row.students === 1 ? "student" : "students"})`).join(", ")}
              </p>
            )}

            <ReachTable title="Course" rows={courses} />
            <ReachTable title="Year level" rows={years} />
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-1 text-xs text-slate-500">
        <p className="m-0">
          Percentages are based on students with an account in the system, not on total enrollment.
        </p>
        <p className="m-0">
          Material views are recorded only since IEC materials were linked to programs, so reach for
          earlier students may be understated. A course or year level of fewer than 5 students shows only its student count: <strong>{TOO_FEW_TEXT}</strong>.
        </p>
      </div>
    </Card>
  );
}
