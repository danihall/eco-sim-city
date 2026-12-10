# In active development

https://github.com/user-attachments/assets/226e18d3-872e-4a86-b852-5261699d612d

This project aims to implicitly raise questions about contemporary issues related to the life of a city's citizen.

The goal is to try to subvert the game mechanics of classic city-builders, and make players ponder about the consequences of their actions.

Managing a city involves making choices, and I try to drive players'decisions toward a sustainable city, in a pedagogic effort.
But of course, one can create a city with different goals in mind, which will impact citizen lifes in different ways.

This is reflected in how the data's structure represents a living city; the core idea is that, from a city's data, naturally emerges the issues I want to pinpoint.
I try to present to players the dilemnas of building and managing a city whithin realistic economic, social and environmental constraints.

## front-end
All is developed from scratch from my own component library (a templating system with fine-grain updates wrapped around custom components). Since it's a personal project, I wanted to use what the up-to-date web standards offer, without dependencies nor bundler. So only a standalone Typescript compiler (>=v7) is used locally.
## back-end
**A city's player is simulated on the server, so this is the heart of the project.**

All is developed in Go and uses Postgresql for database. I used some AI assistance for parts of the code (specifically for some Postgresql particular idioms) so ~90% of the code is written by me (the rest was of course checked, vetted and compared against various code examples I found by old-school search). The dependencies are `pgx` as Postgresql driver and `sqlc` for SQL queries.

I want to emphasize that I find these libraries top-notch and send my gratitude to the devs that wrote those.

In order to simulate a city, many "game-loops" (go-routines), running at regular intervals, operate on chunks of the city's grid.\
Server-side-events push the newest city's state to front-end while the player is connected.\
(**even if the player is not connected, his/her city is continually being simulated server-side**).

Those "game-loops" *decide* what buildings to spawn, what quantity of traffic is generated between workers and employers, what quantity of pollution is diffused to its surrouding, among other data points (land_value, education_level, health_level, criminality, budget, and more...).

I wrote the algorithms that drive these "game-loops" with some randomness injected, so that the state of a city cannot be deterministic, derived or predicted by previous actions.




### all files in this repo are mirrored from SourceHut and might not be up-to-date.
### last update to Github: 25 November, 2026.
- back: https://git.sr.ht/~danihall/foss-eco-simcity-hex-back
- front: https://git.sr.ht/~danihall/foss-eco-simcity-hex-front
- tracker: https://todo.sr.ht/~danihall/foss-eco-simcity-hex-tracker
