# syntax=docker/dockerfile:1
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM oven/bun:1.4.5
WORKDIR /app
ENV PORT=3000
COPY server.mjs ./
COPY --from=build /app/build/client ./build/client
EXPOSE 3000
CMD ["bun", "./server.mjs"]
