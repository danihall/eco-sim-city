package middlewares

import (
	"errors"
	"net/http"
	"strconv"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
	gsessions "github.com/gorilla/sessions"
)

var (
	ErrAuthorization = &adapterhttp.HTTPError{
		Reason: errors.New("cannot authenticate"),
		Status: http.StatusUnauthorized,
	}
	ErrForbidden = &adapterhttp.HTTPError{
		Reason: errors.New("permission denied"),
		Status: http.StatusForbidden,
	}
)

const (
	Session_name = "app-session"
	Session_key  = "city_id"
)

func Auth(
	sessions_store *gsessions.CookieStore,
) func(adapterhttp.CustomHandler) adapterhttp.CustomHandler {
	return func(next adapterhttp.CustomHandler) adapterhttp.CustomHandler {
		return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
			session, err := sessions_store.Get(r, Session_name)
			if err != nil {
				return nil, ErrAuthorization
			}

			session_city_id, ok := session.Values[Session_key].(int32)
			if !ok || session_city_id == 0 {
				return nil, ErrAuthorization
			}

			path_city_id, err := strconv.Atoi(r.PathValue("id"))
			if err != nil {
				return nil, err
			}

			if int32(path_city_id) != session_city_id {
				return nil, ErrForbidden
			}

			return next(w, r)
		}
	}
}
