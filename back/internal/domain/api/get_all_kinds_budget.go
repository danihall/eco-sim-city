package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core/registry"
)

// GetAllKindsBudget is a user action.
func GetAllKindsBudget(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
) ([]core.KindBudget, error) {
	kinds_budget_map, err := d.Treasury.Reader.AllKindsBudget(ctx, city_id)
	if err != nil {
		return nil, err
	}

	all_kinds_budget := make([]core.KindBudget, 0, len(kinds_budget_map))

	for kind_name, item := range kinds_budget_map {
		all_kinds_budget = append(all_kinds_budget, core.KindBudget{
			Label:         registry.Kinds[kind_name],
			SuperKindName: item.SuperKindName,
			KindName:      kind_name,
			TaxRate:       item.TaxRate,
			FundingRate:   item.FundingRate,
		})
	}

	return all_kinds_budget, nil
}
