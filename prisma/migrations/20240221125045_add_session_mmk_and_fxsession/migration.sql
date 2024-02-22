-- This is an empty migration.

CREATE OR REPLACE VIEW public."FxSessionCurrency"
 AS
 SELECT 
    DISTINCT "sessionId",
    "currencyId"
   FROM "SessionRate" ;

ALTER TABLE public."FxSessionCurrency"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."MmkSessionCurrency"
 AS
 SELECT 
    DISTINCT "sessionId",
    "currencyId"
   FROM "SessionMmkRate" ;

ALTER TABLE public."MmkSessionCurrency"
    OWNER TO postgres;