#!/bin/bash

# skip execution for this migration (operations on existing data not here in fresh install)
doppler run -- \
hasura migrate apply --skip-execution --version "1728571357484" --project hasura --endpoint http://localhost:8080 && \
doppler run -- \
hasura migrate apply --project hasura --endpoint http://localhost:8080 && \
doppler run -- \
hasura seed apply --project hasura --endpoint http://localhost:8080 --file ./default/fresh-enum-seed.sql && \
doppler run -- \
hasura metadata apply --project hasura --endpoint http://localhost:8080 && \
doppler run -- \
hasura migrate status --project hasura --endpoint http://localhost:8080
