CREATE TABLE IF NOT EXISTS mutable.cities_budget (
    city_id INT NOT NULL REFERENCES mutable.cities(id) ON DELETE CASCADE,
    super_kind_id SMALLINT NOT NULL REFERENCES static.super_kinds(id),
    kind_id SMALLINT NOT NULL REFERENCES static.kinds(id),
    tax_rate SMALLINT NOT NULL CHECK (tax_rate >= 0 AND tax_rate <= 100),
    funding_rate SMALLINT NOT NULL CHECK (funding_rate >= 0 AND funding_rate <= 100),
    PRIMARY KEY (city_id, kind_id)
);

---- create above / drop below ----
DROP TABLE IF EXISTS mutable.cities_budget;
