import {sqliteTable,text,integer,uniqueIndex} from 'drizzle-orm/sqlite-core'
export const closets=sqliteTable('closets',{owner:text('owner').primaryKey(),rev:integer('rev').notNull(),data:text('data').notNull()})

export const closetMembers=sqliteTable('closet_members',{email:text('email').primaryKey(),closetId:text('closet_id').notNull(),role:text('role').notNull()},t=>[uniqueIndex('closet_member_role').on(t.closetId,t.role)])
