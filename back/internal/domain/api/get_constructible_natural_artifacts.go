package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
)

// GetConstructibleNaturalArtifacts is a user action.
func GetConstructibleNaturalArtifacts(
	ctx context.Context,
	d *cityhall.Deputies,
	city_id int32,
) cityhall.ConstructibleKind {
	return d.Construction.Getter.UserConstructibleNaturalArtifacts(ctx, city_id)
}
