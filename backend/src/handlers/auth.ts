import { z } from "zod";
import { logIn } from "../services/auth";
import { readBody } from "./readInput";
import type { Handler } from "./types";

const loginBody = z.object({
  email: z.string("Email is required"),
  password: z.string("Password is required"),
});

export const postLogin: Handler = async (request) => {
  const { email, password } = readBody(request, loginBody);
  return logIn(email, password);
};

export const getMe: Handler = async (_request, user) => user;
