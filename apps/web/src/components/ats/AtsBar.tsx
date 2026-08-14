"use client";

import { useMemo, useState } from "react";
import type { Resume } from "@resume/schema";
import { runAtsCheck, type AtsIssue, type Severity } from "@resume/ats";

const severityStyle: Record<Severity, { dot: string; badge: string; label: string }> = {
  error: { dot: "bg-red-500", badge: "bg-red-100 text-red-700", label: "必须修复" },
  warning: { dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", label: "建议修复" },
  info: { dot: "bg-sky-500", badge: "bg-sky-100 text-sky-700", label: "优化建议" },
};

function ScoreRing({ score }: { score: number }) {
  const color = score >= 80 ? "text-emerald-600" : score >= 60 ? "text-amber-600" : "text-red-500";
  return (
    <div className="flex items-center gap-2">
      <span className={`text-xl font-bold ${color}`}>{score}</span>
      <span className="text-[11px] text-slate-400 leading-tight">
        ATS
        <br />
        友好度
      </span>
    </div>
  );
}

export default function AtsBar({ resume }: { resume: Resume }) {
  const [open, setOpen] = useState(false);
  const report = useMemo(() => runAtsCheck(resume), [resume]);

  const total = report.counts.error + report.counts.warning;
  const barColor = report.score >= 80 ? "bg-emerald-500" : report.score >= 60 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="w-full max-w-[794px]">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left hover:border-slate-300 transition-colors"
        title={open ? "收起 ATS 报告" : "展开 ATS 报告"}
      >
        <ScoreRing score={report.score} />
        <div className="flex-1">
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className={`h-full ${barColor} transition-all`} style={{ width: `${report.score}%` }} />
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {total > 0 ? (
              <>
                <span className="text-red-600">{report.counts.error} 项必须修复</span>
                <span className="mx-1">·</span>
                <span className="text-amber-600">{report.counts.warning} 项建议修复</span>
                <span className="mx-1">·</span>
                <span className="text-slate-400">{report.counts.info} 项优化建议</span>
              </>
            ) : (
              "简历状态良好，无需修复 🎉"
            )}
          </p>
        </div>
        <span className="text-xs text-slate-400">{open ? "收起 ▲" : "ATS 报告 ▼"}</span>
      </button>

      {open && (
        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3 max-h-72 overflow-y-auto">
          {report.issues.length === 0 ? (
            <p className="text-xs text-emerald-600 py-2 text-center">🎉 未发现问题，这份简历的 ATS 友好度很高！</p>
          ) : (
            <ul className="space-y-2">
              {report.issues.map((issue) => (
                <li key={issue.id} className="flex gap-2 text-xs">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${severityStyle[issue.severity].dot}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-700">{issue.message}</span>
                      <span className={`rounded px-1 py-0.5 text-[10px] ${severityStyle[issue.severity].badge}`}>
                        {issue.section} · {severityStyle[issue.severity].label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{issue.suggestion}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
