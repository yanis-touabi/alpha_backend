-- DropForeignKey
ALTER TABLE "UserTeamPrivilege" DROP CONSTRAINT "UserTeamPrivilege_userTeamId_fkey";

-- AddForeignKey
ALTER TABLE "UserTeamPrivilege" ADD CONSTRAINT "UserTeamPrivilege_userTeamId_fkey" FOREIGN KEY ("userTeamId") REFERENCES "UserTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;
