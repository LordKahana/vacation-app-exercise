import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTables1798628988386 implements MigrationInterface {
    name = 'CreateTables1798628988386'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('requester', 'validator')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL, "yearlyAllowance" integer NOT NULL DEFAULT '25', CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."vacation_requests_status_enum" AS ENUM('pending', 'approved', 'rejected', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "vacation_requests" ("id" SERIAL NOT NULL, "userId" integer NOT NULL, "startDate" date NOT NULL, "endDate" date NOT NULL, "reason" text, "status" "public"."vacation_requests_status_enum" NOT NULL DEFAULT 'pending', "rejectionComment" text, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "end_not_before_start" CHECK ("endDate" >= "startDate"), CONSTRAINT "no_overlapping_requests" EXCLUDE USING gist ("userId" WITH =, daterange("startDate", "endDate", '[]') WITH &&) WHERE (status IN ('pending', 'approved')), CONSTRAINT "PK_e8ca8afb59b9a4350c339b66843" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "notifications" ("id" SERIAL NOT NULL, "userId" integer NOT NULL, "requestId" integer NOT NULL, "message" text NOT NULL, "readAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."request_events_action_enum" AS ENUM('created', 'edited', 'approved', 'rejected', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "request_events" ("id" SERIAL NOT NULL, "requestId" integer NOT NULL, "actorId" integer NOT NULL, "action" "public"."request_events_action_enum" NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_bf9333ddb0c34f1533239fc9cb0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "vacation_requests" ADD CONSTRAINT "FK_0599c957d6d52b2315b7bda159c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD CONSTRAINT "FK_692a909ee0fa9383e7859f9b406" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD CONSTRAINT "FK_7f30bf6237f6d8c74823f183960" FOREIGN KEY ("requestId") REFERENCES "vacation_requests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request_events" ADD CONSTRAINT "FK_16a67349ed347072437edf53d86" FOREIGN KEY ("requestId") REFERENCES "vacation_requests"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "request_events" ADD CONSTRAINT "FK_50238f772654752cac4b6f58cae" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "request_events" DROP CONSTRAINT "FK_50238f772654752cac4b6f58cae"`);
        await queryRunner.query(`ALTER TABLE "request_events" DROP CONSTRAINT "FK_16a67349ed347072437edf53d86"`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP CONSTRAINT "FK_7f30bf6237f6d8c74823f183960"`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP CONSTRAINT "FK_692a909ee0fa9383e7859f9b406"`);
        await queryRunner.query(`ALTER TABLE "vacation_requests" DROP CONSTRAINT "FK_0599c957d6d52b2315b7bda159c"`);
        await queryRunner.query(`DROP TABLE "request_events"`);
        await queryRunner.query(`DROP TYPE "public"."request_events_action_enum"`);
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP TABLE "vacation_requests"`);
        await queryRunner.query(`DROP TYPE "public"."vacation_requests_status_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    }

}
