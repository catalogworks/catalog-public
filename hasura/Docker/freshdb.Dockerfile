FROM postgres:17
COPY ./fresh-docker-entrypoint-initdb.d/* /docker-entrypoint-initdb.d/
