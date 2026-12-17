import { createCanonicalTimeOfDay } from "@/utils/schedule";

// Fork: digest send times as "HH:MM" in the form, canonical dates when stored.

export const MAX_EXTRA_DIGEST_TIMES = 6;

export function timeStringToCanonical(time: string): Date {
  const [hours, minutes] = time.split(":").map((part) => Number(part));
  return createCanonicalTimeOfDay(hours, minutes);
}

export function canonicalToTimeString(timeOfDay: Date | string): string {
  const date = new Date(timeOfDay);
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}
