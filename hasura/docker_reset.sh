#!/bin/sh

docker-compose down
docker image rm -f $(docker image ls -q)
docker volume rm -f $(docker volume ls -q)
