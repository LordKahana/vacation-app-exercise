// The PostgreSQL connection. Its settings come from .env.
import "dotenv/config";
import "reflect-metadata"; // TypeORM needs this loaded before the entities
import { DataSource } from "typeorm";
import { Notification } from "./entities/Notification";
import { RequestEvent } from "./entities/RequestEvent";
import { User } from "./entities/User";
import { VacationRequest } from "./entities/VacationRequest";
import { CreateTables1798628988386 } from "./migrations/1798628988386-CreateTables";

export const database = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [User, VacationRequest, RequestEvent, Notification],
  migrations: [CreateTables1798628988386],
});
