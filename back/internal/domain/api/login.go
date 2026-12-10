package api

import (
	"context"
	"errors"

	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain"
	"git.sr.ht/~danihall/foss-eco-simcity-hex-back/internal/domain/cityhall"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidPasswordOrEmail = &domain.Error{
		Reason: errors.New("invalid password or email"),
		Key:    domain.ErrUnauthorized,
	}
)

// Login is a user action.
func Login(ctx context.Context, c *cityhall.Deputies, email, password string) (int32, error) {
	city_id, city_password, err := c.Cabinet.Administrator.GetCityFromEmail(ctx, email)
	if err != nil {
		return 0, ErrInvalidPasswordOrEmail
	}

	err = bcrypt.CompareHashAndPassword(city_password, []byte(password))
	if err != nil {
		return 0, ErrInvalidPasswordOrEmail
	}

	return city_id, nil
}
