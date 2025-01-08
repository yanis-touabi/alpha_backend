-- SQLBook: Code
-- rank by userTeam
CREATE OR REPLACE VIEW public."SpotRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."usId" AS "userTeamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "SpotDynamicRate"."usId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."usId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "SpotUserScoreView"."userTeamId" AS "usId",
            sum("SpotUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."marketId",
            "UserTeamPrivilegeDetails"."isPlayer"
           FROM ("SpotUserScoreView"
             JOIN "UserTeamPrivilegeDetails" ON (("SpotUserScoreView"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "SpotUserScoreView"."userTeamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."usId" = b."usId")))
    WHERE (b."marketId" = 1 AND b."isPlayer" = TRUE);

-- rank by team
CREATE OR REPLACE VIEW public."SpotTeamRank" AS  SELECT row_number() OVER (PARTITION BY a."sessionId" ORDER BY (b."staticPnl" + a."dynamicPnl") DESC) AS rank,
    a."teamId" AS "teamId",
    a."dynamicPnl",
    b."staticPnl",
    a."sessionId",
    (b."staticPnl" + a."dynamicPnl") AS "position",
    b."marketId",
    b."isPlayer"
   FROM (( SELECT "SpotDynamicRate"."teamId",
            sum("SpotDynamicRate"."dynamicPnl") AS "dynamicPnl",
            "SpotDynamicRate"."sessionId"
           FROM "SpotDynamicRate"
          GROUP BY "SpotDynamicRate"."teamId", "SpotDynamicRate"."sessionId") a
     JOIN ( SELECT "UserTeamPrivilegeDetails"."teamId" AS "teamId",
            sum("SpotUserScoreView"."staticPnl") AS "staticPnl",
            "UserTeamPrivilegeDetails"."sessionId",
            "UserTeamPrivilegeDetails"."isPlayer",
            "UserTeamPrivilegeDetails"."marketId"
           FROM ("SpotUserScoreView"
             JOIN "UserTeamPrivilegeDetails" ON (("SpotUserScoreView"."userTeamId" = "UserTeamPrivilegeDetails".id)))
          GROUP BY "UserTeamPrivilegeDetails"."teamId", "UserTeamPrivilegeDetails"."sessionId", "UserTeamPrivilegeDetails"."marketId", "UserTeamPrivilegeDetails"."isPlayer") b ON ((a."teamId" = b."teamId")))
    WHERE (b."marketId" = 1 AND b."isPlayer" = TRUE);
















