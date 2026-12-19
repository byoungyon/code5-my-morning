export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-frame text-ink">
      <div className="paper-stage mx-auto min-h-dvh w-full max-w-[430px] min-[480px]:shadow-[0_28px_70px_-24px_rgba(48,32,16,0.42)] min-[480px]:ring-1 min-[480px]:ring-[#3a2a1a]/10">
        {children}
      </div>
    </div>
  );
}
