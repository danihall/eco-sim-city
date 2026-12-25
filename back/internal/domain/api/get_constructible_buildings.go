package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
)

// GetConstructibleBuildings is a user action.
func GetConstructibleBuildings(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
) []cityhall.ConstructibleKind {
	return d.Construction.Getter.UserConstructibleBuldings(ctx, city_id)
}
