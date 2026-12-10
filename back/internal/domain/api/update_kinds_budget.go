package api

import (
	"context"
	"errors"
	"fmt"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
)

var (
	ErrInvalidKind = &domain.Error{
		Reason: errors.New("this Kind does not exist"),
		Key:    domain.ErrInvalid,
	}
)

// UpdateKindsBudget is a user action.
func UpdateKindsBudget(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
	kinds_budget []core.KindBudget,
) error {
	for _, budget := range kinds_budget {
		if budget.KindName == core.UnknownKind {
			return fmt.Errorf("%w: %v", ErrInvalidKind, budget.KindName)
		}
	}

	return d.Treasury.Writer.UpdateBudget(ctx, city_id, kinds_budget)
}
