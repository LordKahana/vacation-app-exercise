import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./User";
import { VacationRequest } from "./VacationRequest";

@Entity("notifications")
export class Notification {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, { nullable: false })
  user!: User;

  @Column({ type: "int" })
  userId!: number;

  @ManyToOne(() => VacationRequest, { nullable: false })
  request!: VacationRequest;

  @Column({ type: "int" })
  requestId!: number;

  @Column({ type: "text" })
  message!: string;

  /** Empty until the user has seen it. */
  @Column({ type: "timestamptz", nullable: true })
  readAt!: Date | null;

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;
}
