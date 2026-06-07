FROM denoland/deno:2.7.14

ARG GIT_REVISION
ENV DENO_DEPLOYMENT_ID=${GIT_REVISION}

WORKDIR /app

COPY deno.json deno.lock* ./
RUN deno install

COPY . .

RUN deno task build
RUN mkdir -p /app/data

EXPOSE 8000

CMD ["serve", "-A", "--unstable-kv", "_fresh/server.js"]
