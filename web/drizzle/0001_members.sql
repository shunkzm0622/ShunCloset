-- Private server-side access list. Populate only in the deployed D1 database.
CREATE TABLE IF NOT EXISTS closet_members (
 email TEXT PRIMARY KEY NOT NULL COLLATE NOCASE,
 closet_id TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('Anh','Be')),
 UNIQUE(closet_id,role)
);
