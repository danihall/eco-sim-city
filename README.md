# In active development

https://github.com/user-attachments/assets/226e18d3-872e-4a86-b852-5261699d612d

This project aims to implicitly raise questions about contemporary issues related to the life of a city's citizen.

The goal is to try to subvert the game mechanics of classic city-builders, and make players ponder about the consequences of their actions.

Managing a city involves making choices, and I try to drive players'decisions toward a sustainable city, in a pedagogic effort.
But of course, one can create a city with different goals in mind, which will impact citizen lifes in different ways.

This is reflected in how the data's structure represents a living city; the core idea is that, from a city's data, naturally emerges the issues I want to pinpoint.
While admittely politically biased, I try to present to players the dilemnas of building and managing a city whithin realistic economic, social and environmental constraints.

## front-end
All is developed from scratch from my own component library (a templating system with fine-grain updates wrapped around custom components). Since it's a personal project, I wanted to use what the up-to-date web standards offer, without dependencies nor bundler. So only a standalone Typescript compiler (>v7) is used locally.
## back-end
All is developed in Go and uses Postgresql for database. I'm primarily a front-end dev and used some AI assistance for parts of the code (~5-10% of the whole back-end code). The dependencies are `pgx` as Postgresql driver and `sqlc` for SQL queries.


### all files in this repo are mirrored from SourceHut and might not be up-to-date.
### last update to Github: 25 November, 2026.
- back: https://git.sr.ht/~danihall/foss-eco-simcity-hex-back
- tracker-back: https://todo.sr.ht/~danihall/foss-eco-simcity-hex-back-tracker
- front: https://git.sr.ht/~danihall/foss-eco-simcity-hex-front
- tracker-front: https://todo.sr.ht/~danihall/foss-eco-sim-city-hex-front-tracket
