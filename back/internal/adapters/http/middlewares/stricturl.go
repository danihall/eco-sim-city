package middlewares

import (
	"errors"
	"log/slog"
	"net/http"
	"strings"
	"time"

	adapterhttp "git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http"
)

var (
	ErrPathInvalid = &adapterhttp.HTTPError{
		Reason: errors.New("invalid path"),
		Status: http.StatusNotFound,
	}
)

// StrictURL is the root middleware used for all routes.
func StrictURL(h http.Handler) adapterhttp.CustomHandler {
	return func(w http.ResponseWriter, r *http.Request) (*adapterhttp.Response, error) {
		w.Header().Set("Cross-Origin-Opener-Policy", "same-origin")
		w.Header().Set("Cross-Origin-Embedder-Policy", "require-corp")
		w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")

		start := time.Now()
		if strings.Contains(r.RequestURI, "//") {
			return nil, ErrPathInvalid
		}

		h.ServeHTTP(w, r)
		duration := time.Since(start)
		slog.Info("api", "request URI", r.RequestURI, "response time", duration)
		return nil, nil
	}
}
