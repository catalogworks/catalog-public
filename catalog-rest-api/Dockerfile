FROM oven/bun:1.2.3

WORKDIR /app


COPY package.json .
COPY bun.lockb .
COPY bunfig.toml .

# Install ffmpeg
RUN apt-get update && apt-get install -y \
    lame \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

ARG NPM_TOKEN
ENV NPM_TOKEN=${NPM_TOKEN}

RUN bun install --production

COPY src src
COPY lib lib
COPY tmp tmp
COPY tsconfig.json .

ENV NODE_ENV production
ENV PORT 80
CMD ["bun", "src/index.ts"]


EXPOSE 80
