-- This is an empty migration.
DROP VIEW public."FxSessionCurrency";
DROP VIEW public."MmkSessionCurrency";
CREATE OR REPLACE VIEW public."FxSessionCurrency"
 AS
 SELECT row_number() OVER () AS id,* FROM
 (SELECT 
 
    DISTINCT "sessionId",
    "currencyId"
   FROM "SessionRate") ;

ALTER TABLE public."FxSessionCurrency"
    OWNER TO postgres;


CREATE OR REPLACE VIEW public."MmkSessionCurrency"
 AS
 SELECT row_number() OVER () AS id,* FROM
 (SELECT 
    DISTINCT "sessionId",
    "currencyId"
   FROM "SessionMmkRate" );


ALTER TABLE public."MmkSessionCurrency"
    OWNER TO postgres;