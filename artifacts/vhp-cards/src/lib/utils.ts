import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string) {
  if (!dateString) return "";
  try {
    return format(new Date(dateString), "dd MMM yyyy, hh:mm a");
  } catch (e) {
    return dateString;
  }
}
