// The fixed detail fields every coach page can show. Stored in
// course_coaches.details as [{ key, value }] so the order and the labels stay
// stable, and empty fields simply do not render.
export type CoachDetailField = { key: string; labelEn: string; labelAr: string };

export const COACH_DETAIL_FIELDS: CoachDetailField[] = [
  { key: "licence", labelEn: "Licence number", labelAr: "رقم الترخيص" },
  { key: "club", labelEn: "Club", labelAr: "النادي" },
  { key: "years", labelEn: "Years of experience", labelAr: "سنين الخبرة" },
  { key: "specialty", labelEn: "Specialty", labelAr: "التخصص" },
  { key: "phone", labelEn: "Phone", labelAr: "التليفون" },
];

export type CoachDetail = { key?: string; label?: string; value?: string };

export function detailValue(details: CoachDetail[] | null | undefined, key: string): string {
  const row = (details || []).find((d) => d && d.key === key);
  return (row?.value || "").trim();
}
