# Design Pass Cloud Agent image. Not the shared playground image.
# Same Node base as .cursor/Dockerfile, plus Chromium libraries for screenshots and
# Docker with a Mattermost server image, so stages can look at shipped screens.
# Do not point the shared playground environment at this file.

FROM ubuntu:24.04
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG DEBIAN_FRONTEND=noninteractive

# Keep in sync with .nvmrc and package.json "engines" (Node ^24, npm ^11), here and in compass-design.
ARG NODE_VERSION=24.11.1
ARG DOCKER_VERSION=28.5.2
# Keep these four equal to the defaults in .cursor/scripts/mattermost-server.sh.
ARG MATTERMOST_IMAGE=mattermostdevelopment/mattermost-enterprise-edition
ARG MATTERMOST_IMAGE_TAG=master
ARG POSTGRES_IMAGE=postgres
ARG POSTGRES_IMAGE_TAG=16-alpine

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash ca-certificates curl file git git-lfs gnupg jq less locales lsof \
    make nano netcat-openbsd procps python3 ripgrep rsync sudo tar tmux \
    unzip vim xdg-utils xz-utils zip \
    && locale-gen en_US.UTF-8 \
    && git lfs install --system \
    && rm -rf /var/lib/apt/lists/*

ENV LANG=en_US.UTF-8
ENV LC_ALL=en_US.UTF-8

RUN install -m 0755 -d /etc/apt/keyrings && \
    curl --retry 3 --retry-delay 5 -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | \
      gpg --dearmor -o /etc/apt/keyrings/githubcli-archive-keyring.gpg && \
    chmod a+r /etc/apt/keyrings/githubcli-archive-keyring.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
      > /etc/apt/sources.list.d/github-cli.list && \
    apt-get update && \
    apt-get install -y --no-install-recommends gh && \
    rm -rf /var/lib/apt/lists/*

# Official Node tarball into /usr/local so node/npm/npx are on PATH for every shell.
RUN ARCH="$(dpkg --print-architecture)" && \
    case "$ARCH" in \
      amd64) NODE_ARCH=x64 ;; \
      arm64) NODE_ARCH=arm64 ;; \
      *) echo "Unsupported arch: $ARCH" >&2; exit 1 ;; \
    esac && \
    curl --retry 3 --retry-delay 5 -fsSLO "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz" && \
    curl --retry 3 --retry-delay 5 -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/SHASUMS256.txt" \
      | grep " node-v${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz\$" | sha256sum -c - && \
    tar -xJf "node-v${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz" -C /usr/local --strip-components=1 --no-same-owner && \
    rm "node-v${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz" && \
    node --version && npm --version


# Design Pass image only. The shared playground Dockerfile does not install these.
# Libraries for screenshots. The browser build itself is downloaded by install.sh, pinned by package.json.
# Keep this version equal to the playwright devDependency. This does not change the shared image.
RUN npx --yes playwright@1.64.1 install-deps chromium

# Docker for the local Mattermost server that .cursor/scripts/mattermost-server.sh runs.
# Static binaries and fuse-overlayfs, because the agent VM has no systemd and no overlayfs.
RUN apt-get update && apt-get install -y --no-install-recommends \
    acl fuse-overlayfs iptables skopeo uidmap \
    && rm -rf /var/lib/apt/lists/* \
    && update-alternatives --set iptables /usr/sbin/iptables-legacy \
    && update-alternatives --set ip6tables /usr/sbin/ip6tables-legacy \
    && mkdir -p /etc/docker \
    && printf '{\n  "storage-driver": "fuse-overlayfs"\n}\n' > /etc/docker/daemon.json \
    && case "$(dpkg --print-architecture)" in \
      amd64) DOCKER_ARCH=x86_64 ;; \
      arm64) DOCKER_ARCH=aarch64 ;; \
      *) echo "Unsupported arch" >&2; exit 1 ;; \
    esac \
    && curl --retry 3 --retry-delay 5 -fsSL \
      "https://download.docker.com/linux/static/stable/${DOCKER_ARCH}/docker-${DOCKER_VERSION}.tgz" \
      -o /tmp/docker.tgz \
    && tar -xzf /tmp/docker.tgz -C /tmp \
    && cp /tmp/docker/* /usr/local/bin/ \
    && rm -rf /tmp/docker /tmp/docker.tgz \
    && docker --version

# Both server images go into the image as archives, so a run does not wait on a pull.
# Mattermost publishes this image for amd64 only. No license and no credentials are stored.
RUN mkdir -p /opt/cursor-prepulled \
    && skopeo copy --retry-times 3 --override-os linux --override-arch amd64 \
      "docker://${MATTERMOST_IMAGE}:${MATTERMOST_IMAGE_TAG}" \
      "docker-archive:/opt/cursor-prepulled/mattermost-enterprise-edition.tar:${MATTERMOST_IMAGE}:${MATTERMOST_IMAGE_TAG}" \
    && skopeo copy --retry-times 3 --override-os linux --override-arch "$(dpkg --print-architecture)" \
      "docker://${POSTGRES_IMAGE}:${POSTGRES_IMAGE_TAG}" \
      "docker-archive:/opt/cursor-prepulled/postgres.tar:${POSTGRES_IMAGE}:${POSTGRES_IMAGE_TAG}"

# The playground's Vite dev server plus a compass-proto `vite build --watch` in compass-design
# can exceed the default inotify limits; cloud-agent-start.sh re-applies these at boot when allowed.
RUN printf '%s\n' 'fs.inotify.max_user_watches=524288' 'fs.inotify.max_user_instances=512' \
      > /etc/sysctl.d/60-proto-playground-inotify.conf

RUN groupadd -f docker && \
    if ! id -u ubuntu >/dev/null 2>&1; then useradd -m -s /bin/bash ubuntu; fi && \
    usermod -aG sudo,docker ubuntu && \
    echo "ubuntu ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/ubuntu && \
    chmod 0440 /etc/sudoers.d/ubuntu && \
    passwd -l ubuntu && \
    install -d -o ubuntu -g ubuntu /home/ubuntu/.npm-global && \
    echo 'export PATH="$HOME/.npm-global/bin:$PATH"' >> /home/ubuntu/.bashrc && \
    chown ubuntu:ubuntu /home/ubuntu/.bashrc

ENV NPM_CONFIG_PREFIX=/home/ubuntu/.npm-global
ENV NPM_CONFIG_UPDATE_NOTIFIER=false
ENV PATH=/home/ubuntu/.npm-global/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

WORKDIR /home/ubuntu
USER ubuntu
