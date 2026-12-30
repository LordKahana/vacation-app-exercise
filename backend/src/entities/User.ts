import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

export type Role = "requester" | "validator";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "varchar", unique: true })
  email!: string;

  // select: false to keep the hash out of every query that doesn't ask for it explicitly...
  @Column({ type: "varchar", select: false })
  passwordHash!: string;

  @Column({ type: "enum", enum: ["requester", "validator"] })
  role!: Role;

  @Column({ type: "int", default: 25 })
  yearlyAllowance!: number;
}
