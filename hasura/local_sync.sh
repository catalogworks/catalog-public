#!/bin/sh
heroku pg:backups:capture -a catalogworks-prod && heroku pg:backups:download -a catalogworks-prod -o ./hasura/Docker/docker-entrypoint-initdb.d/latest.dump