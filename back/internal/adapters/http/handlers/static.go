package handlers

import "net/http"

func PageIndex() http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}

		http.ServeFile(w, r, "./public/index.html")
	}
}

func PageGame() http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/game" {
			http.NotFound(w, r)
			return
		}

		http.ServeFile(w, r, "./public/game.html")
	}
}
