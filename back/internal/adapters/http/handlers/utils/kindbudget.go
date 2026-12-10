package utilshandler

import (
	"errors"
	"fmt"
	"net/http"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
)

var (
	ErrMissingFieldInKindBudget = &adapterhttp.HTTPError{
		Reason: errors.New("missing tiles_coordinates"),
		Status: http.StatusUnprocessableEntity,
	}
)

type KindBudget struct {
	KindName    *core.KindType `json:"kind_name"`
	TaxRate     *uint8         `json:"tax_rate"`
	FundingRate *uint8         `json:"funding_rate"`
}

func (k *KindBudget) Check() error {
	if k.KindName == nil || k.TaxRate == nil || k.FundingRate == nil {
		return fmt.Errorf(
			"%w, got kind_name=%v tax_rate=%v funding_rate=%v",
			ErrMissingFieldInKindBudget,
			k.KindName,
			k.TaxRate,
			k.FundingRate,
		)
	}

	return nil
}

func (k *KindBudget) IntoDomainKindBudget() core.KindBudget {
	return core.KindBudget{
		KindName:    *k.KindName,
		TaxRate:     *k.TaxRate,
		FundingRate: *k.FundingRate,
	}
}
