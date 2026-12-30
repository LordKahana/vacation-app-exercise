// Fills the database with demo users and requests. Run with: npm run db:seed
// It first deletes everything in the database, so it always gives the same clean start.
import { hash } from "bcryptjs";
import { database } from "./database";
import { addDays, today } from "./dates";
import { RequestEvent } from "./entities/RequestEvent";
import { User } from "./entities/User";
import { VacationRequest, type RequestStatus } from "./entities/VacationRequest";
import { notifyRequester, notifyValidators } from "./services/notifications";

const PASSWORD = "demo1234";

type DemoRequest = {
  user: User;
  startsIn: number; // days from today, negative for the past
  days: number;
  status: RequestStatus;
  reason?: string;
  rejectionComment?: string;
};

async function seed() {
  await database.initialize();
  await database.query("TRUNCATE users RESTART IDENTITY CASCADE");

  const passwordHash = await hash(PASSWORD, 10);
  const [emma, liam, noah, olivia, sofia] = await database.getRepository(User).save([
    { name: "Emma Wilson", email: "emma@demo.com", role: "requester", passwordHash },
    { name: "Liam Carter", email: "liam@demo.com", role: "requester", passwordHash },
    { name: "Noah Bennett", email: "noah@demo.com", role: "requester", passwordHash },
    { name: "Olivia Reed", email: "olivia@demo.com", role: "requester", passwordHash },
    { name: "Sofia Martin", email: "sofia@demo.com", role: "validator", passwordHash },
  ]);

  const requests: DemoRequest[] = [
    { user: emma, startsIn: -40, days: 5, status: "approved", reason: "Family visit" },
    { user: emma, startsIn: 6, days: 5, status: "approved", reason: "Hiking trip" },
    { user: emma, startsIn: 30, days: 3, status: "pending", reason: "Long weekend" },
    { user: emma, startsIn: 50, days: 10, status: "rejected", rejectionComment: "This is our release week. Could you move it?" },
    { user: liam, startsIn: -2, days: 6, status: "approved", reason: "Beach holiday" },
    { user: liam, startsIn: 8, days: 2, status: "pending", reason: "Moving house" },
    { user: liam, startsIn: 20, days: 4, status: "cancelled" },
    { user: noah, startsIn: 7, days: 8, status: "pending", reason: "Wedding abroad" },
    { user: noah, startsIn: 35, days: 1, status: "approved" },
    { user: olivia, startsIn: 0, days: 3, status: "approved", reason: "Rest" },
    { user: olivia, startsIn: 14, days: 5, status: "pending", reason: "Ski trip" },
    { user: olivia, startsIn: 25, days: 2, status: "rejected", rejectionComment: "Two teammates are already off that week." },
  ];
  for (const request of requests) await saveRequest(request, sofia);

  await database.destroy();
  console.log(`Demo data is ready. Every user's password is "${PASSWORD}".`);
}

async function saveRequest({ user, startsIn, days, ...details }: DemoRequest, validator: User) {
  const startDate = addDays(today(), startsIn);
  const endDate = addDays(startDate, days - 1);
  const request = await database.getRepository(VacationRequest).save({ userId: user.id, startDate, endDate, ...details });

  const events = database.getRepository(RequestEvent);
  await events.save({ requestId: request.id, actorId: user.id, action: "created" });
  if (request.status === "pending") return notifyValidators(database.manager, request);
  const actorId = request.status === "cancelled" ? user.id : validator.id;
  await events.save({ requestId: request.id, actorId, action: request.status });
  if (request.status !== "cancelled") await notifyRequester(database.manager, request);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
