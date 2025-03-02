-- SQLBook: Code
-- This is an empty migration.

CREATE VIEW "globalRank" AS
SELECT 
    ROW_NUMBER() OVER (PARTITION BY "sessionId" ORDER BY SUM("staticPnl" + "dynamicPnl") DESC) AS "globalRank",
    "teamId",
    "sessionId",
    SUM("staticPnl") AS "staticPnl",
    SUM("dynamicPnl") AS "dynamicPnl",
    SUM("staticPnl" + "dynamicPnl") AS position
FROM (
    SELECT 
        "teamId", 
        "sessionId", 
        "staticPnl", 
        "dynamicPnl", 
        ("staticPnl" + "dynamicPnl") AS position
    FROM "SpotTeamRank"
    UNION ALL
    SELECT 
        "teamId", 
        "sessionId", 
        "staticPnl", 
        "dynamicPnl", 
        ("staticPnl" + "dynamicPnl") AS position
    FROM "MmkTeamRank"
    UNION ALL
    SELECT 
        "teamId", 
        "sessionId", 
        "staticPnl", 
        "dynamicPnl", 
        ("staticPnl" + "dynamicPnl") AS position
    FROM "FwdTeamRank"
) "combinedRanks"
GROUP BY "teamId", "sessionId"
ORDER BY "sessionId", "globalRank";