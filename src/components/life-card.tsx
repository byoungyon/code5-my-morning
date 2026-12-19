import type { DayLife, LifeCard as LifeCardData } from "@/lib/dayLife";

const SECTION_TITLE: Record<keyof DayLife, string> = {
  health: "건강(Health)",
  work: "일(Work)",
  money: "돈(Money)",
};

const SECTION_BADGE: Record<keyof DayLife, string> = {
  health: "bg-[#E8F1EE] text-[#2E5A4E]",
  work: "bg-[#EBF0F5] text-[#344A61]",
  money: "bg-[#F5EFE4] text-[#7A5B32]",
};

function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) =>
    chunk.startsWith("**") && chunk.endsWith("**") ? (
      <strong key={index}>{chunk.slice(2, -2)}</strong>
    ) : (
      <span key={index}>{chunk}</span>
    ),
  );
}

function LifeSection({
  sectionKey,
  card,
  divided,
}: {
  sectionKey: keyof DayLife;
  card: LifeCardData;
  divided: boolean;
}) {
  return (
    <div className={divided ? "border-t border-line pt-4" : undefined}>
      <h3 className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${SECTION_BADGE[sectionKey]}`}>
        {SECTION_TITLE[sectionKey]}
      </h3>
      <ul className="mt-2.5 space-y-2">
        {card.bullets.map((bullet) => (
          <li key={`${sectionKey}-${bullet.keyword}`} className="sentence text-[14px] leading-[1.7] text-ink">
            <span className="text-[#8A8178]">•</span><strong>{bullet.keyword} :</strong> <RichText text={bullet.text} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LifeCard({ life }: { life: DayLife }) {
  const sections: Array<keyof DayLife> = ["work", "money", "health"];

  return (
    <section className="sheet px-5 py-5">
      <h2 className="text-base font-bold tracking-wide text-[#2F2823]">Daily Guide</h2>
      <div className="mt-4 space-y-4">
        {sections.map((sectionKey, index) => (
          <LifeSection key={sectionKey} sectionKey={sectionKey} card={life[sectionKey]} divided={index > 0} />
        ))}
      </div>
    </section>
  );
}
