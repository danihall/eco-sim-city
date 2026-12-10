package api

import (
	"context"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
)

// Logout is a user action.
func Logout(ctx context.Context, c *cityhall.Deputies, city_id int32) error {
	return nil
}
