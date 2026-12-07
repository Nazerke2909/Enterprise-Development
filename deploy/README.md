# Deployment: Quanta on a single VM (Oracle Cloud Always Free)

This is the short, copy-pasteable runbook for putting the application on a public
server with a real HTTPS domain. It is not required for the course itself: the
same application runs locally with `mvn spring-boot:run` or `docker compose up`.

## What runs where

```
Internet ──443──▶ caddy ──▶ app (Spring Boot :8080, prod profile) ──▶ postgres
                              │
                              └─▶ uploads volume (/app/uploads)
```

Only Caddy publishes ports (80/443). PostgreSQL and the application have no
public ports; the application image is the same one CI publishes to
`ghcr.io/nazerke2909/quanta`.

Everything below assumes Ubuntu 22.04/24.04 on an Oracle Cloud `VM.Standard.A1.Flex`
(Ampere, Always Free) or `VM.Standard.E2.1.Micro` (x86, Always Free). The app is
built for `linux/amd64`; on an ARM shape either pick an x86 image shape or add
`platform: linux/amd64` / build a multi-arch image.

## 1. Prepare the VM

```bash
sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 git
sudo usermod -aG docker ubuntu && newgrp docker   # re-login afterwards
```

Open the ports in the Oracle security list (Networking → VCN → Security Lists):
ingress TCP 80 and 443 from `0.0.0.0/0`. The VM's own firewall (`iptables`) also
blocks them by default:

```bash
sudo iptables -I INPUT 6 -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

Ubuntu keeps ports 80/443 closed on Oracle images; `ufw` is not used there, the
rules above (persisted with `netfilter-persistent`) are the reliable approach.

## 2. DNS

Create an `A` record (and `AAAA` if the instance has a public IPv6) pointing
your domain at the VM's public IP. Caddy needs it to be resolvable before the
first start, otherwise the certificate request fails. Verify:

```bash
dig +short quanta.example.com
```

## 3. Fetch the deployment files

```bash
sudo mkdir -p /opt/quanta && sudo chown "$USER" /opt/quanta
git clone https://github.com/nazerke2909/Enterprise-Development.git /opt/quanta
cd /opt/quanta
```

## 4. Configure secrets

```bash
cp deploy/env.prod.example deploy/env.prod
chmod 600 deploy/env.prod
nano deploy/env.prod
```

Required values:

| Variable | Notes |
|---|---|
| `DOMAIN` | Public hostname, e.g. `quanta.example.com` |
| `POSTGRES_PASSWORD` | Long random string; not the compose default |
| `CSS_JWT_SECRET` | `openssl rand -base64 48`, at least 32 characters |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | First admin, password ≥ 12 characters |
| `MAIL_*` | SMTP account for verification e-mails (Gmail app password works) |

After the first successful start, remove `ADMIN_USERNAME`/`ADMIN_PASSWORD`
from `deploy/env.prod` and restart once — the account is only created when it
does not exist yet.

## 5. Start the stack

The image is published for every push to `main` by `.github/workflows/ci.yml`.
For a private package, log in first with a GitHub token that has `read:packages`:

```bash
echo "$GITHUB_TOKEN" | docker login ghcr.io -u <github-username> --password-stdin
```

Then:

```bash
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod pull
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod up -d
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod ps
```

Check the logs (Flyway migrations run on start-up):

```bash
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod logs -f app
```

Open `https://<DOMAIN>/` — the SPA is served by the application itself and calls
the API with relative paths, so there is nothing to configure on the frontend.

## 6. Verify

```bash
curl -fsS https://quanta.example.com/actuator/health          # {"status":"UP"}
curl -fsS https://quanta.example.com/actuator/health/readiness
curl -fsS -o /dev/null -w '%{http_code}\n' https://quanta.example.com/login
```

Sign in as the bootstrap admin, then create a teacher and a student account from
the admin panel.

## 7. Backups

`deploy/backup.sh` dumps PostgreSQL and the uploads volume, keeping the newest 7
copies of each:

```bash
chmod +x deploy/backup.sh
( crontab -l 2>/dev/null; echo "0 3 * * * /opt/quanta/deploy/backup.sh >> /var/log/quanta-backup.log 2>&1" ) | crontab -
deploy/backup.sh   # run once now to check it works
```

Copy the files off the VM (Oracle Object Storage, `rclone`, `scp`) — a backup
that only exists on the same disk is not a backup.

Restore into a running stack:

```bash
gunzip -c backups/db-<stamp>.sql.gz | docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod exec -T postgres \
    sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod exec -T app \
    tar -xzf - -C /app < backups/uploads-<stamp>.tar.gz
```

## 8. Updating

```bash
cd /opt/quanta
git pull
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod pull
docker compose -f deploy/docker-compose.prod.yml --env-file deploy/env.prod up -d
```

Database migrations are versioned by Flyway and applied automatically; never
edit an already applied migration file.

## 9. About "free for 30 days"

Oracle's Always Free resources (an Ampere or E2.1.Micro instance, 200 GB block
storage, 10 GB object storage) stay free with no expiry, but they have limits.
The 30 days refer to the trial credits and to the period in which you can spend
beyond the limits without being charged. Two practical consequences:

* Keep the instance shape at or below the Always Free limits; an oversized
  shape silently starts billing.
* Idle Always Free instances can be reclaimed by Oracle. Configure the nightly
  backup and, ideally, copy it off the instance.
