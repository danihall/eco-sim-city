package handlers

import (
	"net/http"
	"strings"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	utilshandler "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/handlers/utils"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/middlewares"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/api"
	gsessions "github.com/gorilla/sessions"
)

var _ utilshandler.Validator = (*loginPayload)(nil)

type loginPayload struct {
	Email    string
	Password string
}

type loginResponse struct {
	CityID int32 `json:"city_id"`
}

func (l *loginPayload) Validate() error {
	if l.Email == "" {
		return ErrMissingEmail
	}
	if l.Password == "" {
		return ErrMissingPassword
	}

	return nil
}

func Login(a *app.App, sessions_store *gsessions.CookieStore) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		payload, err := utilshandler.DecodeJSON[loginPayload](w, r)
		if err != nil {
			return nil, err
		}

		city_id, err := api.Login(
			r.Context(),
			a.Deputies,
			strings.ToLower(strings.TrimSpace(payload.Email)),
			payload.Password,
		)
		if err != nil {
			return nil, err
		}

		session, _ := sessions_store.Get(r, middlewares.Session_name)
		session.Values[middlewares.Session_key] = city_id

		err = session.Save(r, w)
		if err != nil {
			return nil, err
		}

		return &adapterhttp.Response{
			Body:   loginResponse{CityID: city_id},
			Status: http.StatusOK,
		}, nil
	}
}
