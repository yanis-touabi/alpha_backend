-- This is an empty migration.
CREATE OR REPLACE VIEW public."MarketRate"
AS
select * from public."LastSpotQuotation"
EXCEPT
select * from public."FirstSpotQuotation"