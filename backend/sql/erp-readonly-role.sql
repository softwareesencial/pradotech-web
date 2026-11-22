-- Run ONCE on the ERP database as a superuser/owner, after the product_web migration has been applied.
-- Creates the only account the website backend uses: SELECT on the 5 tables it needs, nothing else.
-- Replace the password and the database name.

CREATE ROLE pradotech_web_ro LOGIN PASSWORD 'CHANGE_ME';

GRANT CONNECT ON DATABASE erp_comercial TO pradotech_web_ro;
GRANT USAGE ON SCHEMA public TO pradotech_web_ro;

GRANT SELECT ON TABLE product, product_group, product_web, product_web_image, settings TO pradotech_web_ro;

-- Defense in depth: even if a grant is added by mistake, this role cannot write.
ALTER ROLE pradotech_web_ro SET default_transaction_read_only = on;
