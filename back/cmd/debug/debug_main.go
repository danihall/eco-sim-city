// This file allows to check & test internal database requests with `curlie` by setting fake endpoints.
package main

import (
	"context"
	"fmt"
	"log/slog"
	"mime"
	"net/http"
	"os"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/handlers"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/http/middlewares"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/adapters/postgres"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/app"
	gsessions "github.com/gorilla/sessions"
	"github.com/jackc/pgx/v5/pgxpool"
	_ "github.com/joho/godotenv/autoload"
	"github.com/lmittmann/tint"
)

func main() {
	slog_handler := slog.New(tint.NewHandler(os.Stdout, &tint.Options{
		Level:      slog.LevelDebug,
		TimeFormat: "15:04:05.000",
		AddSource:  true,
		ReplaceAttr: func(groups []string, a slog.Attr) slog.Attr {
			if a.Key == slog.LevelKey {
				level := a.Value.Any().(slog.Level)
				if level == slog.LevelDebug {
					return slog.String(slog.LevelKey, "\033[38;2;175;95;255mDBG\033[0m")
				}
			}
			return a
		},
	}))
	slog.SetDefault(slog_handler)

	mime.AddExtensionType(".js", "application/javascript")

	ctx := context.Background()

	db_params := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable pool_max_conns=40 pool_min_conns=10",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_PORT"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
	)

	pool, err := pgxpool.New(ctx, db_params)
	if err != nil {
		slog.Error("could not initiate connection to database")
		panic(err)
	}
	defer pool.Close()

	err = pool.Ping(ctx)
	if err != nil {
		slog.Error("could not connect to database")
		panic(err)
	}

	store := postgres.New(pool)
	err = store.InitDatabase(ctx)
	if err != nil {
		panic(err)
	}

	session_key := os.Getenv("SESSION_KEY")
	if len(session_key) < 32 {
		panic("SESSION_KEY must be at least 32 characters")
	}
	sessions_store := gsessions.NewCookieStore([]byte(session_key))
	sessions_store.Options = &gsessions.Options{
		Path:     "/",
		MaxAge:   86400 * 7,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteLaxMode,
	}

	auth := middlewares.Auth(sessions_store)

	slog.Info("created & populated tables")

	app := app.Boot(store)
	err = app.StartAllCitiesSimulation(ctx)
	if err != nil {
		panic(err)
	}

	mux := http.NewServeMux()

	// static routes and assets
	mux.Handle("GET /", handlers.PageIndex())
	mux.Handle("GET /game", handlers.PageGame())
	mux.Handle("GET /assets/", http.StripPrefix("/assets/", http.FileServer(http.Dir("./assets/"))))
	mux.Handle("GET /public/", http.StripPrefix("/public/", http.FileServer(http.Dir("./public/"))))
	// API
	mux.Handle("DELETE /city/{id}", auth(handlers.DeleteCity(app, sessions_store)))
	mux.Handle("GET /city/{id}/all-tiles", auth(handlers.GetCityTilesArtifacts(app)))
	mux.Handle("PATCH /city/{id}/zoning/update", auth(handlers.UpdateZone(app)))
	mux.Handle("PATCH /city/{id}/zoning/revert", auth(handlers.RevertZone(app)))
	mux.Handle("PATCH /city/{id}/construction/build", auth(handlers.BuildArtifact(app)))
	mux.Handle("PATCH /city/{id}/construction/build-pathway", auth(handlers.BuildPathway(app)))
	mux.Handle("PATCH /city/{id}/construction/destroy", auth(handlers.DestroyArtifact(app)))
	mux.Handle("GET /city/{id}/ordinances", auth(handlers.GetAllOrdinances(app)))
	mux.Handle("PUT /city/{id}/ordinances/set", auth(handlers.SetOrdinances(app)))
	mux.Handle("GET /city/{id}/kinds-budget", auth(handlers.GetAllKindsBudget(app)))
	mux.Handle("PATCH /city/{id}/kinds-budget/update", auth(handlers.UpdateKindsBudget(app)))
	mux.Handle("GET /city/{id}/traffic", auth(handlers.GetCityTraffic(app)))
	mux.Handle("GET /city/{id}/sse", auth(handlers.ServerSideEvents(app)))
	mux.Handle("GET /city/{id}/actionable-zones", auth(handlers.GetActionableZones(app)))
	mux.Handle("GET /city/{id}/constructible-buildings", auth(handlers.GetConstructibleBuildings(app)))
	mux.Handle(
		"GET /city/{id}/constructible-natural",
		auth(handlers.GetConstructibleNaturalArtifacts(app)),
	)
	mux.Handle(
		"GET /city/{id}/constructible-transport",
		auth(handlers.GetConstructibleTransportNetwork(app)),
	)
	// no auth middleware needed for login | logout | createFullCIty
	mux.Handle("POST /city", handlers.CreateFullCity(app, sessions_store))
	mux.Handle("POST /login", handlers.Login(app, sessions_store))
	mux.Handle("GET /logout", handlers.Logout(sessions_store))

	app_port := fmt.Sprintf(":%s", os.Getenv("APP_PORT"))
	slog.Info("launching server", "port", app_port[1:])
	err = http.ListenAndServe(app_port, middlewares.StrictURL(mux))
	if err != nil {
		slog.Error("could not launch server")
		panic(err)
	}
}
