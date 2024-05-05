-- SQLBook: Code
CREATE OR REPLACE FUNCTION forward_formula(spot FLOAT, quota FLOAT, base FLOAT, tenor FLOAT) RETURNS FLOAT AS $$
BEGIN
    RETURN spot * (((1.000 + (quota * (tenor / 360.000))) / (1.000 + (base * (tenor / 360.000)))))::NUMERIC(20, 3);
END;
$$ LANGUAGE plpgsql;
