#!/bin/bash

doppler run -- \
hasura metadata apply --project hasura --endpoint http://localhost:8080 && \
doppler run -- \
hasura migrate apply --project hasura --endpoint http://localhost:8080 && \
doppler run -- \
hasura migrate status --project hasura --endpoint http://localhost:8080