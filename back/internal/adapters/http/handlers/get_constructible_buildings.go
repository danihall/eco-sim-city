package handlers

import (
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
)

func GetConstructibleBuildings(a *app.App) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		city_id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			return nil, err
		}

		constructible_buildings := api.GetConstructibleBuildings(r.Context(), a.Deputies, int32(city_id))

		return &adapterhttp.Response{
			Body:         constructible_buildings,
			Status:       http.StatusOK,
			CacheControl: "private, max-age=86400",
		}, nil
	}
}
