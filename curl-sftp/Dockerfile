# syntax=docker/dockerfile:1
FROM debian:bookworm-slim AS build

ARG CURL_VERSION=8.20.0

RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential \
      ca-certificates \
      curl \
      libssh-dev \
      libssl-dev \
      pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Build libcurl with the libssh backend so we can drive SFTP transfers.
RUN curl -fsSLO "https://curl.se/download/curl-${CURL_VERSION}.tar.gz" \
    && tar -xzf "curl-${CURL_VERSION}.tar.gz" \
    && cd "curl-${CURL_VERSION}" \
    && ./configure --with-libssh --with-openssl --prefix=/usr/local \
    && make -j"$(nproc)" \
    && make install \
    && ldconfig

FROM debian:bookworm-slim
COPY --from=build /usr/local /usr/local
RUN ldconfig

COPY fetch-statements.sh /usr/local/bin/fetch-statements.sh
RUN chmod +x /usr/local/bin/fetch-statements.sh

ENTRYPOINT ["/usr/local/bin/fetch-statements.sh"]
