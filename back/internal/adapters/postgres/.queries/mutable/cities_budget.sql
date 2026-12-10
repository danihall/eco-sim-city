-- name: CreateCityBudget :copyfrom
INSERT INTO mutable.cities_budget (
    city_id,
    super_kind_id,
    kind_id,
    tax_rate,
    funding_rate
)
VALUES (
    @city_id,
    @super_kind_id,
    @kind_id,
    @tax_rate,
    @funding_rate
);

-- name: GetCityKindBudget :one
SELECT
    tax_rate,
    funding_rate
FROM mutable.cities_budget
WHERE city_id = @city_id AND kind_id = @kind_id;

-- name: GetCityAllKindsBudget :many
SELECT
    super_kind_id,
    kind_id,
    tax_rate,
    funding_rate
FROM mutable.cities_budget
WHERE city_id = @city_id;

-- name: UpdateCityKindsBudget :exec
UPDATE
    mutable.cities_budget AS _kind_budget
SET
    tax_rate = _params.tax_rate,
    funding_rate = _params.funding_rate
FROM ROWS FROM(
    UNNEST(@tax_rates::SMALLINT[]),
    UNNEST(@funding_rates::SMALLINT[]),
    UNNEST(@kinds::SMALLINT[])
) AS _params(tax_rate, funding_rate, kind)
WHERE
    _kind_budget.city_id = @city_id
    AND _kind_budget.kind_id = _params.kind;
