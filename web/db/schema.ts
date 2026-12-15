import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const closets=sqliteTable('closets',{owner:text('owner').primaryKey(),rev:integer('rev').notNull(),data:text('data').notNull()})
