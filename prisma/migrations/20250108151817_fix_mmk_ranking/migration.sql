-- SQLBook: Code
-- rank by userTeam id
CREATE OR REPLACE VIEW public."MmkRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "MmkDynamicRate"."usId",
            sum("MmkDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "MmkDynamicRate"."sessionId"
           FROM "MmkDynamicRate"
          GROUP BY "MmkDynamicRate"."usId", "MmkDynamicRate"."sessionId") a
     JOIN ( SELECT "MmkUserScore"."userTeamId" AS "usId",
            sum("MmkUserScore"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."marketId",
            "UserTeamPrivilegeDetails"."isPlayer"
           FROM ("MmkUserScore"
             JOIN "UserTeamPrivilegeDetails" ON (("MmkUserScore"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "MmkUserScore"."userTeamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."usId" = b."usId")))
    WHERE (b."marketId" = 3 AND b."isPlayer" = TRUE);
  
-- rank by team id  
CREATE OR REPLACE VIEW public."MmkTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "MmkDynamicRate"."teamId",
            sum("MmkDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "MmkDynamicRate"."sessionId"
           FROM "MmkDynamicRate"
          GROUP BY "MmkDynamicRate"."teamId", "MmkDynamicRate"."sessionId") a
     JOIN ( SELECT "UserTeamPrivilegeDetails"."teamId" AS "teamId",
            sum("MmkUserScore"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."marketId",
            "UserTeamPrivilegeDetails"."isPlayer"
           FROM ("MmkUserScore"
             JOIN "UserTeamPrivilegeDetails" ON (("MmkUserScore"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "UserTeamPrivilegeDetails"."teamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."teamId" = b."teamId")))
    WHERE (b."marketId" = 3 AND b."isPlayer" = TRUE);





