// zoning groups the behaviors of **updating** or **reverting** tiles's zones.
package cityhall

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core/registry"
)

type ZoneParams struct {
	NewSuperKind           core.SuperKindType
	NaturalSuperKind       core.SuperKindType
	PublicSystemsSuperKind core.SuperKindType
	NewArtifactStatus      core.ArtifactStatus
	OldArtifactStatus      core.ArtifactStatus
	Coordinates            []core.TilePosition
}

type ZoneManager interface {
	Update(ctx context.Context, city_id int32, update_params ZoneParams) ([]core.Tile, error)
	Revert(ctx context.Context, city_id int32, revert_params ZoneParams) ([]core.Tile, error)
}

type ZoneGetter struct{}

func (z ZoneGetter) UserActionable(ctx context.Context, city_id int32) []core.SuperKind {
	return []core.SuperKind{
		{Name: core.Industrial, Label: registry.SuperKindsLabels[core.Industrial]},
		{Name: core.Residential, Label: registry.SuperKindsLabels[core.Residential]},
	}
}

// Zoning manages actions over a city's tiles zoning (SuperKind).
//
// see core/superkind.go
type Zoning struct {
	Manager ZoneManager
	Getter  ZoneGetter
}

func NewZoning(store Store) *Zoning {
	return &Zoning{
		Getter:  ZoneGetter{},
		Manager: store,
	}
}
