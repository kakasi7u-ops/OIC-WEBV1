import { sql } from 'drizzle-orm';
import {
  boolean,
  pgPolicy,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// Authenticated staff/users linked by Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Visitor enquiries — anonymous INSERT-only RLS (no public SELECT/UPDATE/DELETE)
export const enquiries = pgTable(
  'enquiries',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    phone: text('phone'),
    email: text('email'),
    enquiryType: text('enquiry_type').notNull(),
    artwork: text('artwork'),
    message: text('message'),
    consent: boolean('consent').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  () => [
    pgPolicy('enquiries_anonymous_insert_only', {
      for: 'insert',
      to: 'public',
      withCheck: sql`consent = true`,
    }),
  ]
);

export type NewEnquiryRecord = typeof enquiries.$inferInsert;
