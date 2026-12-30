import { compare } from "bcryptjs";
import { sign, verify } from "jsonwebtoken";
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

  return { token: createToken(user.id), user };
}

export function createToken(userId: number) {
  return sign({ userId }, process.env.JWT_SECRET!, { expiresIn: "8h" });
}

/** Returns the user a token belongs to, or refuses the request. */
export async function findUserByToken(token: string) {
  const user = await database.getRepository(User).findOneBy({ id: readUserId(token) });
  if (!user) throw new ApiError(401, "This account no longer exists");
  return user;
}

function readUserId(token: string) {
  try {
    const { userId } = verify(token, process.env.JWT_SECRET!) as { userId: number };
    return userId;
  } catch {
    // The token is missing, fake or expired.
    throw new ApiError(401, "Please log in");
  }
}
