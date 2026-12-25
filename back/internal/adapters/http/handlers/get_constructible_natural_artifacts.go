package handlers

import (
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
)

func GetConstructibleNaturalArtifacts(a *app.App) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		city_id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			return nil, err
		}

		constructible_artifacts := api.GetConstructibleNaturalArtifacts(
			r.Context(),
			a.Deputies,
			int32(city_id),
		)

		return &adapterhttp.Response{
			Body:         constructible_artifacts,
			Status:       http.StatusOK,
			CacheControl: "private, max-age=86400",
		}, nil
	}
}
