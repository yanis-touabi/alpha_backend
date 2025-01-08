-- SQLBook: Code
-- rank by userTeam id
CREATE OR REPLACE VIEW public."FwdRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "FwdDynamicRate"."usId",
            sum("FwdDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "FwdDynamicRate"."sessionId"
           FROM "FwdDynamicRate"
          GROUP BY "FwdDynamicRate"."usId", "FwdDynamicRate"."sessionId") a
     JOIN ( SELECT "FwdUserScoreView"."userTeamId" AS "usId",
            sum("FwdUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."marketId",
            "UserTeamPrivilegeDetails"."isPlayer"
           FROM ("FwdUserScoreView"
             JOIN "UserTeamPrivilegeDetails" ON (("FwdUserScoreView"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "FwdUserScoreView"."userTeamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."usId" = b."usId")))
    WHERE (b."marketId" = 2 AND b."isPlayer" = TRUE);

-- rank by team id
CREATE OR REPLACE VIEW public."FwdTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position"
   FROM ( SELECT "FwdDynamicRate"."teamId",
            sum("FwdDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "FwdDynamicRate"."sessionId"
           FROM "FwdDynamicRate"
          GROUP BY "FwdDynamicRate"."teamId", "FwdDynamicRate"."sessionId") a
     JOIN ( SELECT "FwdUserScoreView"."teamId" AS "teamId",
            sum("FwdUserScoreView"."staticPnl") AS "staticPnl",
            "FwdUserScoreView"."sessionId"
           FROM "FwdUserScoreView"
        GROUP BY "FwdUserScoreView"."teamId", "FwdUserScoreView"."sessionId") b ON ((a."teamId" = b."teamId"));
