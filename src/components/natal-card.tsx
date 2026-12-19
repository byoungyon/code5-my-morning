"use client";

import { useState } from "react";
import { natalProfile, ROLE_ORDER } from "@/lib/natalProfile";

const ROLE_STYLE: Record<string, { backgroundColor: string; color: string }> = {
  용신: { backgroundColor: "#E0F2FE", color: "#0369A1" },
  희신: { backgroundColor: "#F1F5F9", color: "#334155" },
  기신: { backgroundColor: "#FEE2E2", color: "#B91C1C" },
  구신: { backgroundColor: "#FFEDD5", color: "#C2410C" },
  한신: { backgroundColor: "#E7E5E4", color: "#57534E" },
};

export function NatalCard() {
  const [open, setOpen] = useState(false);
  const { natal, birth, roles } = natalProfile;
  const pillars = [
    { label: "년", pillar: natal.year },
    { label: "월", pillar: natal.month },
    { label: "일", pillar: natal.day },
    { label: "시", pillar: natal.hour },
  ];

  return (
    <section className="sheet overflow-hidden rounded-2xl">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="text-[13px] font-medium tracking-[-0.02em] text-ink">내 원국 · 용희기구 보기</span>
        <span className="text-[14px] leading-none text-muted" aria-hidden="true">
          {open ? "▴" : "▾"}
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" aria-hidden={!open} inert={!open ? true : undefined}>
          <div className="px-5 pb-5">
            <h2 className="whitespace-nowrap text-[12px] font-medium leading-none tracking-[-0.045em] text-ink">
              사주팔자 : {birth.lunar} {birth.clock} 생 남자
            </h2>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {pillars.map(({ label, pillar }) => {
                const isDayMaster = pillar.hanja === natal.day.hanja;
                return (
                  <div key={pillar.hanja} className="rounded-2xl bg-[#f6efe6] px-2 py-3 text-center">
                    <p className="mb-1.5 text-[11px] font-medium leading-none tracking-[0.08em] text-muted">{label}</p>
                    <p
                      className={`mx-auto flex h-8 w-8 items-center justify-center text-[1.2rem] font-semibold leading-none tracking-[-0.03em] text-ink ${
                        isDayMaster ? "rounded-full border border-ink" : ""
                      }`}
                    >
                      {pillar.stemHanja}
                    </p>
                    <p className="mt-1 text-[1.2rem] font-semibold leading-none tracking-[-0.03em] text-ink">{pillar.branchHanja}</p>
                  </div>
                );
              })}
            </div>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {ROLE_ORDER.map((role) => (
                <li
                  key={role}
                  className="rounded-full px-2.5 py-1 text-[12px] font-medium"
                  style={ROLE_STYLE[role]}
                >
                  {role} {roles[role].element}({roles[role].hanja})
                </li>
              ))}
            </ul>
            <p className="sentence mt-3 text-[12px] leading-[1.6] text-muted">
              신해 해(害), 진해 원진·귀문, 신진 수국 반합, 해미 목국 반합, 금수쌍청·인성 왕
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
