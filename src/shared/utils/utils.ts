import { format } from "date-fns";

export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const formatDate = (value?: string) => {
  if (!value) return "—";
  try {
    return format(new Date(value), "PPp");
  } catch {
    return value;
  }
};
