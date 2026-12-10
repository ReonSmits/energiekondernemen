import { relations, sql } from "drizzle-orm";
import { index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, integer } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["ondernemer", "coach", "admin"]);
export const moduleEnum = pgEnum("module", ["intake", "profiel", "quickscan", "kernwaarden", "plan"]);
export const statusEnum = pgEnum("status", ["bezig", "afgerond"]);
export const actionStatusEnum = pgEnum("action_status", ["open", "bezig", "klaar"]);

const id = () => uuid("id").primaryKey().default(sql`gen_random_uuid()`);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable(
  "users",
  {
    id: id(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: roleEnum("role").notNull().default("ondernemer"),
    coachId: uuid("coach_id"),
    consentVersion: text("consent_version"),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    healthConsentAt: timestamp("health_consent_at", { withTimezone: true }),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const loginTokens = pgTable("login_tokens", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // sha256 van het sessietoken
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: createdAt(),
});

/** Eén record per module per gebruiker. Antwoorden en resultaten zijn versleuteld opgeslagen. */
export const assessments = pgTable(
  "assessments",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    module: moduleEnum("module").notNull(),
    status: statusEnum("status").notNull().default("bezig"),
    data: text("data").notNull(), // versleutelde JSON
    instrumentVersion: text("instrument_version"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("assessments_user_module_idx").on(t.userId, t.module)],
);

/** 360° feedback: uitnodiging aan een respondent. E-mail wordt na afronding gewist (dataminimalisatie). */
export const feedbackRequests = pgTable(
  "feedback_requests",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email"), // versleuteld; null na afronding
    relation: text("relation").notNull(),
    tokenHash: text("token_hash").notNull().unique(),
    answers: text("answers"), // versleutelde JSON
    sentAt: timestamp("sent_at", { withTimezone: true }),
    remindedAt: timestamp("reminded_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("feedback_user_idx").on(t.userId)],
);

export const actions = pgTable(
  "actions",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    key: text("key"), // sleutel van een adviesactie, voorkomt dubbel toevoegen
    title: text("title").notNull(),
    description: text("description"), // versleuteld
    source: text("source").notNull().default("zelf"), // advies | coach | zelf | plan
    status: actionStatusEnum("status").notNull().default("open"),
    dueDate: text("due_date"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [index("actions_user_idx").on(t.userId)],
);

export const notes = pgTable(
  "notes",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    body: text("body").notNull(), // versleuteld
    createdAt: createdAt(),
  },
  (t) => [index("notes_user_idx").on(t.userId)],
);

/** Wie heeft welke gegevens van wie bekeken of gewijzigd (AVG-verantwoording). */
export const auditLog = pgTable(
  "audit_log",
  {
    id: id(),
    actorId: uuid("actor_id"),
    subjectId: uuid("subject_id"),
    action: text("action").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("audit_subject_idx").on(t.subjectId)],
);

export const usersRelations = relations(users, ({ one }) => ({
  coach: one(users, { fields: [users.coachId], references: [users.id] }),
}));

export type User = typeof users.$inferSelect;
export type Module = (typeof moduleEnum.enumValues)[number];
