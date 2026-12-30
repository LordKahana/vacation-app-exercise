import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Exclusion,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./User";

export type RequestStatus = "pending" | "approved" | "rejected" | "cancelled";

@Entity("vacation_requests")
@Check("end_not_before_start", `"endDate" >= "startDate"`)
// One user can't have two active requests that share a day, even when both arrive at the same moment.
@Exclusion(
  "no_overlapping_requests",
  `USING gist ("userId" WITH =, daterange("startDate", "endDate", '[]') WITH &&) WHERE (status IN ('pending', 'approved'))`,
)
export class VacationRequest {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, { nullable: false })
  user!: User;

  @Column({ type: "int" })
  userId!: number;

  // Dates are plain "YYYY-MM-DD" text in the code, so a time zone can never shift them.
  @Column({ type: "date" })
  startDate!: string;

  @Column({ type: "date" })
  endDate!: string;

  @Column({ type: "text", nullable: true })
  reason!: string | null;

  @Column({
    type: "enum",
    enum: ["pending", "approved", "rejected", "cancelled"],
    default: "pending",
  })
  status!: RequestStatus;

  @Column({ type: "text", nullable: true })
  rejectionComment!: string | null;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;
}
