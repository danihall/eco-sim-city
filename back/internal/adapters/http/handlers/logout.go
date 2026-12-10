package handlers

import (
	"net/http"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/middlewares"
	gsessions "github.com/gorilla/sessions"
)

func Logout(sessions_store *gsessions.CookieStore) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		session, _ := sessions_store.Get(r, middlewares.Session_name)
		delete(session.Values, middlewares.Session_key)
		session.Options.MaxAge = -1

		err := session.Save(r, w)
		if err != nil {
			return nil, err
		}

		return &adapterhttp.Response{
			Status: http.StatusNoContent,
		}, nil
	}
}
