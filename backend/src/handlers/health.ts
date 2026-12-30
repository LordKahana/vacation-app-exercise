import type { Handler } from "./types";

export const getHealth: Handler = async () => ({ status: "ok" });
