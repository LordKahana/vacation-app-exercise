// Makes an .ics file, which Google Calendar, Outlook and Apple Calendar can all open.
import { parseDate } from "@internationalized/date";
import type { VacationRequest } from "@/types";

export function downloadIcsFile(request: VacationRequest) {
  const file = new Blob([createIcsText(request)], { type: "text/calendar" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `vacation-${request.startDate}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function createIcsText({ id, startDate, endDate }: VacationRequest) {
  // An .ics file names the day after the last one as the end.
  const dayAfter = parseDate(endDate).add({ days: 1 }).toString();
  const now = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vacation planner//EN",
    "BEGIN:VEVENT",
    // The same id every time, so adding the file twice doesn't create a second event.
    `UID:request-${id}@vacation-planner`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${startDate.replaceAll("-", "")}`,
    `DTEND;VALUE=DATE:${dayAfter.replaceAll("-", "")}`,
    "SUMMARY:Vacation",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
