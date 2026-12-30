import { compare } from "bcryptjs";
import { sign } from "jsonwebtoken";
import { ApiError } from "../ApiError";
import { database } from "../database";
import { User } from "../entities/User";

export async function logIn(email: string, password: string) {
  const users = database.getRepository(User);
  const user = await users.findOneBy({ email: email.trim().toLowerCase() });
  // The same message for both cases, so nobody can find out which emails have an account.
  const wrongLogin = new ApiError(401, "Wrong email or password");
  if (!user) throw wrongLogin;

  const { passwordHash } = await users.findOneOrFail({ where: { id: user.id }, select: { passwordHash: true } });
  if (!(await compare(password, passwordHash))) throw wrongLogin;

  const token = sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "8h" });
  return { token, user };
}
