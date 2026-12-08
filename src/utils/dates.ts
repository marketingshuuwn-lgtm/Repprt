import { ARABIC_MONTHS, formatArabicDate } from '../types/report';

export { formatArabicDate, ARABIC_MONTHS };

/** من ISO إلى نص عربي للعرض */
export function isoToArabicLabel(iso: string): string {
  return formatArabicDate(iso);
}
