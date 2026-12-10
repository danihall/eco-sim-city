package handlers

import (
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	utilshandler "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/handlers/utils"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/core"
)

// var (
// 	ErrInvalidKind = &domain.Error{
// 		Reason: errors.New("this Kind does not exist"),
// 		Key:    domain.ErrInvalid,
// 	}
// )

var _ utilshandler.Validator = (*updateKindsBudgetPayload)(nil)

type updateKindsBudgetPayload struct {
	KindsBudget []utilshandler.KindBudget `json:"kinds_budget"`
}

// Implements Validator (payload_decoder)
func (r *updateKindsBudgetPayload) Validate() error {
	for _, budget := range r.KindsBudget {
		err := budget.Check()
		if err != nil {
			return err
		}
	}

	return nil
}

func UpdateKindsBudget(a *app.App) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		city_id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			return nil, err
		}

		payload, err := utilshandler.DecodeJSON[updateKindsBudgetPayload](w, r)
		if err != nil {
			return nil, err
		}

		if len(payload.KindsBudget) == 0 {
			return &adapterhttp.Response{
				Status: http.StatusNoContent,
			}, nil
		}

		kinds_budget := make([]core.KindBudget, len(payload.KindsBudget))
		for index, payload_budget := range payload.KindsBudget {
			kinds_budget[index] = payload_budget.IntoDomainKindBudget()
		}

		err = api.UpdateKindsBudget(r.Context(), a.Deputies, int32(city_id), kinds_budget)
		if err != nil {
			return nil, err
		}

		return &adapterhttp.Response{
			Status: http.StatusNoContent,
		}, nil
	}
}
