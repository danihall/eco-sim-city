package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
)

// GetConstructibleTransportNetwork is a user action.
func GetConstructibleTransportNetwork(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
) cityhall.ConstructibleKind {
	return d.Construction.Getter.UserConstructibleTransportNetwork(ctx, city_id)
}
