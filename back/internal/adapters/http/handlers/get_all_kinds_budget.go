package handlers

import (
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
)

func GetAllKindsBudget(a *app.App) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		city_id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			return nil, err
		}

		all_kinds_budget, err := api.GetAllKindsBudget(r.Context(), a.Deputies, int32(city_id))
		if err != nil {
			return nil, err
		}

		return &adapterhttp.Response{
			Body:         all_kinds_budget,
			Status:       http.StatusOK,
			CacheControl: "private, max-age=86400",
		}, nil
	}
}
