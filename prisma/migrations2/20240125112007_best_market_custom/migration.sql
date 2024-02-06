-- This is an empty migration.
CREATE OR REPLACE VIEW public."SpotMarketRate"
AS
select * from public."SpotLastQuotation"
EXCEPT
select * from public."SpotFirstQuotation"