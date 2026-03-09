#!/bin/bash

pg_restore --verbose --clean --no-acl --no-owner -d postgres /docker-entrypoint-initdb.d/latest.dump
