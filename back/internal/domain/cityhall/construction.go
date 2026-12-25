package cityhall

import (
	"context"
	"maps"
	"slices"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core/registry"
)

type BuildParams struct {
	Anchors       []core.TilePosition   `json:"anchors"`
	Coordinates   []core.TilePosition   `json:"coordinates"`
	Artifact      core.ArtifactInstance `json:"artifact"`
	SuperKindType core.SuperKindType    `json:"super_kind"`
	KindType      core.KindType         `json:"kind"`
}

type PathwayParams struct {
	Anchors       []core.TilePosition   `json:"anchors"`
	Coordinates   []core.TilePosition   `json:"coordinates"`
	Artifact      core.ArtifactInstance `json:"artifact"`
	SuperKindType core.SuperKindType    `json:"super_kind"`
	KindType      core.KindType         `json:"kind"`
}

type Builder interface {
	SingleArtifact(
		ctx context.Context,
		city_id int32,
		params BuildParams,
	) ([]core.Tile, error)
	MultipleArtifacts(
		ctx context.Context,
		city_id int32,
		params []BuildParams,
	) error
	Pathway(
		ctx context.Context,
		city_id int32,
		params PathwayParams,
	) ([]core.Tile, error)
}

type Completer interface {
	AllFromChunk(
		ctx context.Context,
		city_id int32,
		params struct {
			CurrentArtifactStatus core.ArtifactStatus
			NewArtifactStatus     core.ArtifactStatus
			Chunk                 core.Chunk
		},
	) ([]core.Tile, error)
}

type DestroyParams struct {
	ReplacementArtifact     core.ArtifactInstance
	Anchor                  core.TilePosition
	HasAllCitizensAllocated bool
}

type DestroyPublicSystemsParams struct {
	DestroyParams
	ReplacementSuperKindType core.SuperKindType
	ReplacementKindType      core.KindType
}

type Destroyer interface {
	// Destroy takes `BuildParams` as params because destroying an artifact
	// is actually like building an artifact from a data standpoint.
	// `Coordinates`, `SuperKindType` and `KindType` are ignored for this request.
	Artifact(
		ctx context.Context,
		city_id int32,
		destroy_params DestroyParams,
	) ([]core.Tile, error)
	// DestroyPublicSystemsArtifact takes `BuildParams` as params because
	// destroying a public_systems artifact
	// is actually like building an artifact from a data standpoint.
	PublicSystemsArtifact(
		ctx context.Context,
		city_id int32,
		destroy_params DestroyPublicSystemsParams,
	) ([]core.Tile, error)
}

type VacateParams struct {
	Anchors                 []core.TilePosition
	Label                   string
	Status                  core.ArtifactStatus
	HasAllCitizensAllocated bool
}

type Vacator interface {
	AbandonArtifacts(
		ctx context.Context,
		city_id int32,
		vacate_params VacateParams,
	) ([]core.Tile, error)
}

type ConstructionGetter struct{}

type ConstructibleArtifact struct {
	Description string `json:"description"`
	core.ArtifactInstance
}

type ConstructibleKind struct {
	KindLabel string                  `json:"kind_label"`
	Artifacts []ConstructibleArtifact `json:"artifacts"`
	KindName  core.KindType           `json:"kind_name"`
}

func (c ConstructionGetter) UserConstructibleBuldings(
	ctx context.Context,
	city_id int32,
) []ConstructibleKind {
	constructible_buildings := make(
		map[core.KindType]ConstructibleKind,
		len(registry.SuperKinds[core.PublicSystems]),
	)

	for artifact_name, relations := range registry.ArtifactsRelations {
		kind_type := relations.Kind

		if relations.SuperKind != core.PublicSystems ||
			kind_type == core.Unconstructible ||
			slices.Contains(registry.TransportNetworkArtifacts, artifact_name) {
			continue
		}

		kind, exists := constructible_buildings[kind_type]
		if !exists {
			constructible_buildings[kind_type] = ConstructibleKind{
				KindLabel: registry.Kinds[kind_type],
				Artifacts: nil,
				KindName:  kind_type,
			}

			kind = constructible_buildings[kind_type]
		}

		kind.Artifacts = append(kind.Artifacts, ConstructibleArtifact{
			Label:       registry.Artifacts[artifact_name].Labels[0],
			Description: registry.Artifacts[artifact_name].Description,
			Name:        artifact_name,
		})

		constructible_buildings[kind_type] = kind
	}

	return slices.Collect(maps.Values(constructible_buildings))
}

func (c ConstructionGetter) UserConstructibleNaturalArtifacts(ctx context.Context,
	city_id int32) ConstructibleKind {
	var constructible_natural []ConstructibleArtifact

	for artifact_name, relations := range registry.ArtifactsRelations {
		if relations.SuperKind != core.Natural || relations.Kind == core.Unconstructible {
			continue
		}

		artifact := registry.Artifacts[artifact_name]

		constructible_natural = append(constructible_natural, ConstructibleArtifact{
			Description: artifact.Description,
			Label:       registry.Artifacts[artifact_name].Labels[0],
			Name:        artifact_name,
		})
	}

	return ConstructibleKind{
		KindLabel: registry.Kinds[core.Trees],
		Artifacts: constructible_natural,
		KindName:  core.Trees,
	}
}

func (c ConstructionGetter) UserConstructibleTransportNetwork(
	ctx context.Context,
	city_id int32,
) ConstructibleKind {
	constructible_transport_network := make(
		[]ConstructibleArtifact,
		len(registry.TransportNetworkArtifacts),
	)

	for index, artifact_name := range registry.TransportNetworkArtifacts {
		artifact := registry.Artifacts[artifact_name]

		constructible_transport_network[index] = ConstructibleArtifact{
			Description: artifact.Description,
			Label:       artifact.Labels[0],
			Name:        artifact_name,
		}
	}

	return ConstructibleKind{
		KindLabel: registry.Kinds[core.TransportSystems],
		Artifacts: constructible_transport_network,
		KindName:  core.TransportSystems,
	}
}

// Construction groups behaviors of **adding** or **removing** an artifact from a given tile.
// An artifact's width & height must be taken into account.
type Construction struct {
	Builder   Builder
	Completer Completer
	Destroyer Destroyer
	Vacator   Vacator
	Getter    ConstructionGetter
}

func NewConstruction(store Store) *Construction {
	return &Construction{
		Builder:   store,
		Destroyer: store,
		Completer: store,
		Vacator:   store,
		Getter:    ConstructionGetter{},
	}
}
