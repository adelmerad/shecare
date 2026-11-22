-- Lets the server end every session of a user (password change, account deletion)
ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;
