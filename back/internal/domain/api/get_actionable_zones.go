package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
)

// GetActionableZones is a user action.
func GetActionableZones(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
) []core.SuperKind {
	return d.Zoning.Getter.UserActionable(ctx, city_id)
}
