// The shapes of the data the backend sends.

export type Role = "requester" | "validator";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  yearlyAllowance: number;
};
