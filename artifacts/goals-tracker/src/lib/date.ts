import { format } from "date-fns";

export function getTodayDateString() {
  return format(new Date(), "yyyy-MM-dd");
}

export function formatDateString(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function displayDate(dateStr: string) {
  try {
    return format(new Date(dateStr), "MMM d, yyyy");
  } catch (e) {
    return dateStr;
  }
}
