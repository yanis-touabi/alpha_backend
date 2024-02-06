-- This is an empty migration.


CREATE OR REPLACE VIEW public."ActiveMarketRate"
 AS
 SELECT m.* from "SpotMarketRate" m join "SocketToken" s on (m."userSessionId" = s."userId")

