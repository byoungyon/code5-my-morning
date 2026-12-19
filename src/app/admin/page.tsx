import type { Metadata } from "next";
import Link from "next/link";
import { AppFrame } from "@/components/app-frame";
import { natalProfile, ROLE_ORDER } from "@/lib/natalProfile";

export const metadata: Metadata = {
  title: "원국",
};

export default function AdminPage() {
  const { natal, birth, roles } = natalProfile;
  return (
    <AppFrame>
      <main className="safe-pad flex min-h-dvh flex-col px-6">
        <Link
          href="/"
          className="inline-flex h-11 items-center self-start text-[13px] font-medium tracking-[0.02em] text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          오늘 일진으로
        </Link>
        <div className="flex flex-1 flex-col justify-center pb-16">
          <p className="text-[11px] font-medium tracking-[0.16em] text-accent">My Morning · 코드파이브</p>
          <h1 className="mt-3 text-[1.75rem] font-semibold tracking-[-0.03em]">원국 고정값</h1>
          <p className="mt-3 text-[14px] leading-[1.8] text-muted">
            사주팔자 : {birth.lunar} {birth.clock} 생 남자
          </p>
          <p className="mt-4 text-[15px] leading-[1.8] text-ink">
            {natal.year.hanja} · {natal.month.hanja} · {natal.day.hanja} · {natal.hour.hanja}
            <br />
            일간 {natal.dayMaster.hanja}
          </p>
          <ul className="mt-4 space-y-1 text-[14px] text-ink">
            {ROLE_ORDER.map((role) => (
              <li key={role}>
                {role} {roles[role].element}({roles[role].hanja})
              </li>
            ))}
          </ul>
        </div>
      </main>
    </AppFrame>
  );
}
