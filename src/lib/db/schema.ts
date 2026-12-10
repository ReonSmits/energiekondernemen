import { relations, sql } from "drizzle-orm";
import { boolean, index, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, integer } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["ondernemer", "coach", "admin"]);
export const moduleEnum = pgEnum("module", [
  "intake",
  "profiel",
  "quickscan",
  "kernwaarden",
  "plan",
  "levenswiel",
  "ikigai",
  "drieluik",
  "doelen",
  "verhaal",
  "profiel-ai",
]);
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
    /** Fasen van de route die de coach heeft opengezet (analyse, verdieping, plan). */
    openPhases: text("open_phases").array().notNull().default(sql`ARRAY['analyse']::text[]`),
    /** Gezet door de coach als het traject klaar is. De ondernemer houdt toegang tot de eigen omgeving. */
    trajectEndedAt: timestamp("traject_ended_at", { withTimezone: true }),
    /** Na het traject: mag de coach nog meekijken? Standaard wel; de ondernemer kan het uitzetten. */
    coachAfterTraject: boolean("coach_after_traject").notNull().default(true),
    /** Maandelijkse herinnering voor een reflectie (zelf aan te zetten). */
    reflectReminder: boolean("reflect_reminder").notNull().default(false),
    reflectRemindedAt: timestamp("reflect_reminded_at", { withTimezone: true }),
    consentVersion: text("consent_version"),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    healthConsentAt: timestamp("health_consent_at", { withTimezone: true }),
    aiConsentAt: timestamp("ai_consent_at", { withTimezone: true }),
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

/** Gedeelde profielpagina: één link per ondernemer, afgeschermd met een zelfgekozen wachtwoord. */
export const profileShares = pgTable("profile_shares", {
  id: id(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  /** Gaat omhoog bij een nieuw wachtwoord, zodat eerdere bezoekers opnieuw moeten inloggen. */
  passwordVersion: integer("password_version").notNull().default(1),
  /** QuickScan, levenswiel en advies tonen. */
  showWelzijn: boolean("show_welzijn").notNull().default(false),
  /** Het privédeel van het drieluik tonen. */
  showPrive: boolean("show_prive").notNull().default(false),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  views: integer("views").notNull().default(0),
  lastViewedAt: timestamp("last_viewed_at", { withTimezone: true }),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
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
    /** De link zelf, versleuteld, zodat een herinnering dezelfde link kan sturen. Gewist na afronding. */
    tokenEnc: text("token_enc"),
    /** Aantal automatische herinneringen (na 1 en na 2 weken). */
    remindersSent: integer("reminders_sent").notNull().default(0),
    answers: text("answers"), // versleutelde JSON
    openAnswers: text("open_answers"), // versleutelde JSON, optioneel: wat waardeer je, wat zou meer mogen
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

/**
 * Gesprekken met de digitale coach. Elke rij is één bericht zoals het naar de Claude API gaat
 * (rol + content-blokken, versleuteld). Rijen worden nooit gewijzigd, alleen toegevoegd of
 * per gesprek verwijderd: zo blijft de geschiedenis identiek bij elk volgend verzoek.
 */
export const coachMessages = pgTable(
  "coach_messages",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
    role: text("role").notNull(), // user | assistant | system
    kind: text("kind").notNull().default("chat"), // chat | tool | context
    content: text("content").notNull(), // versleutelde JSON
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("coach_messages_user_seq_idx").on(t.userId, t.seq)],
);

/** Het persoonlijke advies van de coach aan de ondernemer, voor de profielpagina. Inhoud versleuteld. */
export const coachAdvice = pgTable("coach_advice", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
  body: text("body").notNull(), // versleutelde JSON (CoachAdvies)
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Persoonlijke reflecties (check-ins), tijdens en na het traject. */
export const reflections = pgTable(
  "reflections",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(), // versleutelde JSON (Reflectie)
    createdAt: createdAt(),
  },
  (t) => [index("reflections_user_idx").on(t.userId, t.createdAt)],
);

/** Instellingen die beheer kan aanpassen, zoals de prompt van de digitale coach. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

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
