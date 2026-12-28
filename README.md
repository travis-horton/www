[![production environment](https://github.com/travis-horton/www/actions/workflows/deploy-to-prod.yml/badge.svg?branch=main)](https://github.com/travis-horton/www/actions/workflows/deploy-to-prod.yml)
[![development environment](https://github.com/travis-horton/www/actions/workflows/deploy-to-dev.yml/badge.svg?branch=dev)](https://github.com/travis-horton/www/actions/workflows/deploy-to-dev.yml)
[![Last Commit](https://img.shields.io/github/last-commit/travis-horton/www)](https://github.com/travis-horton/www)

# website repo

a general all-around website, with sections for personal interests, jobs/skills, and blog

## built with

* javascript
* react
* [nginx-proxy docker](https://github.com/nginx-proxy/nginx-proxy) for nginx reverse proxy services
* [acme-companion](https://github.com/nginx-proxy/acme-companion) paired with above for ssl/https
    services

# getting started
### prerequisites

[docker](https://www.docker.com)

### setup

this project uses git submodules (!), so you'll have to do a bit of extra setup work:
`git submodule init`
`git submodule update`

### install

simply `npm install`

### usage

`npm run serve` runs `parcel serve`, which sets up a version of the app on `localhost:1234`

### run tests

`npm test` runs the tests (jest); `npm run lint` runs eslint

### deployment

this is set up to deploy to stage [kiddspazz.com](https://www.kiddspazz.com) simply by git pushing
the `dev` branch.
production automatically deploys on merge with `main`. it never builds: it runs the image the
sandbox built from the same files, and a build is marked for production only after it came up
healthy on the sandbox.

deploys run one at a time per server: a deploy that starts while one is running (a push, or a
rollback run by hand) waits, and only the newest waiting deploy runs after it. a skipped sandbox
run never marks its build for production, so if a release's production deploy fails waiting for
its build, re-run the cancelled `development environment` run for that commit, then the
production run.

to roll production back to an earlier release, deploy that release's `main` commit by hand (only
releases from 26.0928 on can be brought back this way):
`gh workflow run 'production environment' --repo travis-horton/www --ref main -f ref=<old main commit>`.
don't `gh run rerun` an old production run instead: a run from before 26.0928 deploys whatever the
sandbox built last, not the old build.

the deploys reach each server with the runner's own `ssh`, which first checks the server's host key
against a pinned copy (since 26.1015, M-168). each server has four deploy secrets:

| | sandbox (repository secrets) | production (the `production` environment) |
|---|---|---|
| address | `DIGITALOCEAN_HOST` | `DIGITALOCEAN_HOST_PROD` |
| user | `DIGITALOCEAN_USERNAME` | `DIGITALOCEAN_USERNAME_PROD` |
| private key | `DIGITALOCEAN_ACCESS_TOKEN` | `DIGITALOCEAN_ACCESS_TOKEN_PROD`, else the sandbox's |
| host key | `DIGITALOCEAN_HOST_KEY` | `DIGITALOCEAN_HOST_KEY_PROD`, no fallback |

a host-key secret holds the server's `known_hosts` line: `<IP>,<name> <key type> <key>`. with both
the IP and the name in front, the line matches whichever of the two the address secret holds:

* sandbox: `<kiddspazz.com's IP>,kiddspazz.com ssh-ed25519 AAAA…`
* production: `<travish.com's IP>,travish.com ssh-ed25519 AAAA…`

each droplet's IP is on its page in DigitalOcean (`dig +short kiddspazz.com` and
`dig +short travish.com` print the same).

take the key from the droplet itself, which needs no ssh login: in DigitalOcean, open the droplet,
then Access, then Launch Droplet Console, and run `cat /etc/ssh/ssh_host_ed25519_key.pub`. it prints
`ssh-ed25519 AAAA… root@…`; put `<IP>,<name> ` in front, drop the trailing comment, and save that one
line as the secret (`ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` there shows its fingerprint,
if you want one to compare). no ed25519 key on the droplet: use `ssh_host_ecdsa_key.pub` the same
way. `ssh-keyscan` from a laptop also gives the line, but it asks the network, so trust it only once
its fingerprint matches the one the console shows.

the address secrets (`DIGITALOCEAN_HOST`, `DIGITALOCEAN_HOST_PROD`) should hold the bare IP, the
same one as at the front of the host-key line. the deploy step passes them to `ssh` exactly as
stored: unlike the old ssh action it trims no space or newline and takes no `:port`, so either one
fails the deploy.

when a host-key secret is missing or empty the deploy fails with an error naming it, before it
connects, so the server is not touched. a rebuilt droplet has a new host key: update the secret, or
every deploy to it is refused.

the sandbox's build logs in to Docker Hub as `DOCKERHUB_USERNAME` with `DOCKERHUB_TOKEN`, a personal
access token with Read & Write. a personal token can't be limited to one repository: it has one
permission level for every repository the account can reach; only organization tokens can be
([docs.docker.com/security/access-tokens](https://docs.docker.com/security/access-tokens/)). there is
no fallback: the old `DOCKERHUB_PASSWORD` secret (which in fact held a 2021 token) was deleted
26.1016 after a green sandbox deploy logged in with `DOCKERHUB_TOKEN` (M-225). the droplets need no
Docker Hub login to pull: `kiddspazz/www_web` is public.

# authors

* kiddspazz/thor/travis, [github](https://github.com/travis-horton)

uses kiddspazz's perlin noise, asteroids, ray-tracer, polygon-race and orbitz repos

# TODOS

* add blog posts

# docker notes
ok... here's the deal. the following commands will set everything up basically how it should be,

the problem is that you if you start the nginx proxy docker container more than 5 times within
168hrs (1week) the certificate authority will restrict your sign certs.

the docker docs say you should probably use a network other than the default "bridge", but i think i
was reading somewhere else that part of this setup requires the default network...

From the Docker docs:
When you start Docker, a default bridge network (also called bridge) is created automatically, and
newly-started containers connect to it unless otherwise specified. You can also create user-defined
custom bridge networks.

the proxy and acme containers are started with `--restart always`, not `--rm`: a container started
with `--rm` is deleted when the server reboots, and then nothing answers on ports 80 and 443 until
someone starts it again by hand.

the versions in the proxy and acme lines below (`1.11.6`, `2.8.2`) are a KNOWN-GOOD REFERENCE, not
what the servers run. since the 26.1109 rebuilds both servers start the proxy with the bare image
names, i.e. `latest`, and that is the chosen policy (26.1111, M-609: keep `latest`, with a health
check after each restart and once a week, instead of pinning). these two are releases this setup is
known to work with (the newest on 26.1002, when they were written here): to start the proxy the way
the servers do, leave the `:1.11.6` / `:2.8.2` off; if a new `latest` ever breaks the proxy, start
it with these versions instead. move them forward only to a release that has been seen working
(26.1112, M-636). `reverse-proxy/docker-compose.yml` describes the same two containers for
`docker compose` (it calls them `nginx-proxy` and `nginx-proxy-acme`) and carries the same
reference versions; keep the versions here and there the same. on any one server use one way or the
other and stay with it:
compose puts its project name in front of the volume names, so switching starts the proxy on empty
certificate volumes.


## start the nginx proxy docker container -- to be done in stage and prod
⚠️ on the SANDBOX (kiddspazz.com) the proxy must be named `nginx-proxy`, not `proxy`: every dev
deploy runs `docker exec nginx-proxy` to write the noindex header, and would go red without it. so on
the sandbox use `--name nginx-proxy` here and `--volumes-from nginx-proxy` in the acme line below.
don't rename a container that is already running.

docker run --detach --restart always --name proxy --publish 80:80 --publish 443:443 --volume certs:/etc/nginx/certs --volume vhost:/etc/nginx/vhost.d --volume html:/usr/share/nginx/html --volume /var/run/docker.sock:/tmp/docker.sock:ro -d nginxproxy/nginx-proxy:1.11.6


## start acme docker container with real certs (limit 5 per week!) -- to be done in stage and prod
docker run --detach --restart always --name acme --volumes-from proxy --volume /var/run/docker.sock:/var/run/docker.sock:ro --volume acme:/etc/acme.sh -d nginxproxy/acme-companion:2.8.2


the site itself was first started here by hand, as `website`. the deploy workflows now start its
containers themselves, as `web` and `www_web` (see `.github/workflows/`, and "start the site's
containers" below).

since 26.1010 they also start a third, `chat` (react-chat, the submodule `services/react-chat`),
which answers www.travish.com/chat/. it sits on its own docker network, `www-chat`, which the
workflows create the first time; `web` and `www_web` are created on that network and then put on
the default bridge, where the proxy reaches them. the chat has no VIRTUAL_HOST, so the proxy never
routes to it directly: the site's nginx passes `/chat/` to it (`nginx/nginx.conf`, ②¾). if `chat`
is down, only `/chat/` fails (502); the site keeps answering. nothing in it is saved: every deploy
or restart starts the chat empty. its image is built by the sandbox deploy, in the same Docker Hub
repository as the site's, tagged `chat-<commit>` and, once the sandbox is up, `chat-tree-<hash>`,
which production pulls. it runs with limits (26.1226): 128 MB of memory, 100 processes, a read-only
disk and no extra privileges. a chat that ever needs to write a file, or more memory, needs them
changed in both deploy workflows and `scripts/proxy-smoke.sh`; `scripts/chat-limits.test.js` keeps
the three the same. a new version of the chat arrives as a weekly pull request from Dependabot that
moves the submodule's pin; it is merged by hand.

since 26.1014 (M-146) `web` and `www_web` are also started with `-e SERVER_TOKENS=off`. the proxy
reads it from the container that announces a host and writes `server_tokens off;` into that host's
server block, so the `Server` header says `nginx` with no version. every nginx-proxy since 0.9.1
(commit fb7a1121, 2021-05) does this: the known-good version written above, and the `latest` both
servers have run since the 26.1109 rebuilds. so it needs nothing done to the proxy: each deploy
brings it along, and on 26.1219 both servers answered `server: nginx`.
⚠️ do NOT also write `server_tokens off;` into `vhost.d/default` (or `vhost.d/<host>`) — that was
www #125's droplet step 6, and this replaces it: the proxy includes those files inside the same
server block, nginx refuses the directive twice, and the proxy's whole config stops loading.
`scripts/server-tokens.test.js` guards both. to check a server, run
`curl -sI https://kiddspazz.com/ | grep -i '^server:'` (sandbox) or
`curl -sI https://www.travish.com/ | grep -i '^server:'` (prod) — it should print `server: nginx`.

## start the site's containers -- done by the deploys, in stage and prod
don't start these by hand: re-run the deploy. the deploy workflows start `chat`, `web` and
`www_web` on every run, two hosts on each server:
- prod: `web` = travish.com, `www_web` = www.travish.com
- sandbox (stage): `web` = kiddspazz.com, `www_web` = www.kiddspazz.com

if they ever must be started by hand, copy the commands from the deploy itself, the step
"Deploy web app to kiddspazz.com" in `.github/workflows/deploy-to-dev.yml` or "Deploy web app to
travish.com" in `.github/workflows/deploy-to-prod.yml`. (a copy of them lived here and went stale,
so there is none now.) whatever you run must match the deploy in four ways:
- the names `web` and `www_web`, never `website` or `www_website`. a deploy only removes `chat`,
  `web` and `www_web`, so a container under any other name outlives it, and since it announces the
  same VIRTUAL_HOST the proxy splits visits between it and the real site.
- `--restart unless-stopped`, never `--rm`: a `--rm` container is gone after a reboot (the same
  reason the proxy and acme above use `--restart always`).
- `docker create` on the `www-chat` network, then `docker network connect bridge`, then
  `docker start`. without `www-chat` the site can't reach the chat and /chat/ breaks.
- `-v /var/log/www:/var/log/www` (the visit log) on both, and `-e SERVER_TOKENS=off`. `web` also
  gets the two gcal-hook mounts; `www_web` doesn't.


## start the acme docker container with test certs and DEBUG mode -- for testing only
(`2.8.2` is the same known-good reference as above, not what the servers run; see "docker notes".)

docker run --detach --rm --name acme --env "DEBUG=1" --volumes-from proxy --volume /var/run/docker.sock:/var/run/docker.sock:ro --volume acme:/etc/acme.sh --env "ACME_CA_URI=https://acme-staging-v02.api.letsencrypt.org/directory" -d nginxproxy/acme-companion:2.8.2


# uptime check

every 30 minutes GitHub runs `scripts/uptime-check.sh` (`.github/workflows/uptime.yml`), which asks:

* `https://www.travish.com/` answers 200 with the site's own page in it, and
* `https://travish.com/` answers 301 to `https://www.travish.com/` (not followed: the redirect is
  made by the container serving the bare domain, so seeing it proves that container is up).

each is asked up to three times, 30 seconds apart. a red run is the alarm: GitHub emails a failed
scheduled run to the account that last changed the cron line, if its notification settings send
Actions failures. schedules only run from `main`, and GitHub switches a public repo's schedules off
after 60 days with no activity (turn it back on from the Actions tab).

the check's requests say `travish-uptime-check` as their User-Agent, and `nginx/nginx.conf` leaves
them out of the visit log (they still show in `docker logs`).

# the visit log

`/var/log/www/visits.log` on each server: one line per page visit (`nginx/nginx.conf`, top of
file). since 26.1213 it also holds the pages visited *inside* the app: on every page change after
the first, the app sends an empty `POST /v?p=<new page>&r=<page it came from>`
(`src/sharedComponents/VisitBeacon`), and nginx answers 204 and writes the line to the visit log
only (not to `docker logs`). never from localhost; the sandbox does send. no cookie, no id.
a visit's in-app pages: `grep '"POST /v?' /var/log/www/visits.log`.

run it by hand on GitHub (once the workflow is on `main`):
`gh workflow run uptime --repo travis-horton/www`

run it locally (it makes two or more requests to the live site):
`bash scripts/uptime-check.sh`

its tests run it against a stand-in server on your own machine, never the live site:
`npx jest scripts/uptime-check.test.js`
