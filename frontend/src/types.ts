// The shapes of the data the backend sends.

export type Role = "requester" | "validator";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  yearlyAllowance: number;
};

export type RequestStatus = "pending" | "approved" | "rejected" | "cancelled";

/** Dates are "YYYY-MM-DD" text, as in the backend. */
export type VacationDates = { startDate: string; endDate: string };

export type VacationRequest = VacationDates & {
  id: number;
  userId: number;
  status: RequestStatus;
  reason: string | null;
  rejectionComment: string | null;
  createdAt: string;
  workingDays: number;
};

export type RequestAction = "created" | "edited" | "approved" | "rejected" | "cancelled";

/** One line in a request's history. Unlike vacation dates, createdAt is an exact moment. */
export type RequestEvent = { id: number; action: RequestAction; actor: User; createdAt: string };

export type RequestDetails = VacationRequest & { user: User; events: RequestEvent[] };

export type Notification = {
  id: number;
  message: string;
  readAt: string | null;
  createdAt: string;
  request: VacationDates & { id: number };
};

/** A vacation as the whole team sees it, without the reason. */
export type TeamVacation = VacationDates & {
  id: number;
  status: "pending" | "approved";
  workingDays: number;
  user: { id: number; name: string };
};

export type Balance = { year: string; allowance: number; approved: number; pending: number; left: number };

/** What dates cost their requester, and what they leave in each year they touch. */
export type VacationCost = { workingDays: number; years: { year: string; left: number }[] };
