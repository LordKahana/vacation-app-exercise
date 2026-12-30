import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./User";
import { VacationRequest } from "./VacationRequest";

export type RequestAction =
  | "created"
  | "edited"
  | "approved"
  | "rejected"
  | "cancelled";

/** One line in a request's history: who did what, and when. */
@Entity("request_events")
export class RequestEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => VacationRequest, { nullable: false })
  request!: VacationRequest;

  @Column({ type: "int" })
  requestId!: number;

  @ManyToOne(() => User, { nullable: false })
  actor!: User;

  @Column({ type: "int" })
  actorId!: number;

  @Column({
    type: "enum",
    enum: ["created", "edited", "approved", "rejected", "cancelled"],
  })
  action!: RequestAction;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;
}
