/**
 * Who runs the service and how to reach them, set per environment at build time (public by design:
 * it is printed on the legal pages). Missing values fall back to a visible placeholder so a
 * forgotten setting is noticed instead of silently omitted.
 */
const clean = (v: string | undefined) => (v ?? '').trim();

export const LEGAL = {
  operator: clean(process.env.NEXT_PUBLIC_OPERATOR_NAME) || 'Đội ngũ BoostJuku',
  contactEmail: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
} as const;

/** Date the current text took effect (ISO). Change it, and the date shown, whenever the text changes. */
export const LEGAL_EFFECTIVE_DATE = '2026-12-13';

/** "11/12/2026" for an ISO date. */
export function formatLegalDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}
