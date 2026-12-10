package handlers

import (
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/middlewares"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
	gsessions "github.com/gorilla/sessions"
)

func DeleteCity(a *app.App, sessions_store *gsessions.CookieStore) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		city_id, err := strconv.Atoi(r.PathValue("id"))
		if err != nil {
			return nil, err
		}

		err = api.DeleteCity(r.Context(), a.Deputies, a.Sim, int32(city_id))
		if err != nil {
			return nil, err
		}

		session, _ := sessions_store.Get(r, middlewares.Session_name)
		delete(session.Values, middlewares.Session_key)
		session.Options.MaxAge = -1

		err = session.Save(r, w)
		if err != nil {
			return nil, err
		}

		return &adapterhttp.Response{
			Status: http.StatusNoContent,
		}, nil
	}
}
