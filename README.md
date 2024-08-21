# NextWOL A simple Wake-on-LAN utility build with Next.js

## Getting Started

## Docker Conf

It's recommanded to use docker compose to run this application

Create `docker-compose.yml` file:

```
version: "3"
services:
  nextwol:
    container_name: nextwol
    image: fly1029/nextwol:latest
    network_mode: host
    restart: unless-stopped
    environment:
      - PORT=36200 #default is 3000
    volumes:
      - ./nextwol/config:/app/config
```
