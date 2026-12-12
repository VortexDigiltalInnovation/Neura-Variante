# NEURA 6.1 — PWA smartphone + Vortex sicuro

Tutor di inglese AI per **telefono**, con token Vortex **solo sul server**.

## Perché è adatta allo smartphone

- PWA installabile (Home screen iOS/Android)
- Safe area, touch ≥ 44px, font 16px (niente zoom iOS)
- Offline: lezioni, quiz, drill, SRS
- Online: tutor AI via server proxy

## Sicurezza token

| Dove | Token |
|------|--------|
| Telefono | Mai |
| `server.js` env `VORTEX_TOKEN` | Sì |
| Worker Vortex | Verifica Bearer |

Il browser chiama solo `/api/tutor` sullo stesso dominio. Il server inoltra al worker con il Bearer token.

## Setup rapido

```bash
cp .env.example .env
# modifica VORTEX_TOKEN=...
npm install
npm start
```

Apri da telefono (stessa Wi‑Fi): `http://IP-del-PC:3001`  
Oppure deploy su Render e “Aggiungi a Home”.

Vedi [DEPLOY.md](./DEPLOY.md).


## Struttura

`public/` contiene solo i file serviti al browser (index.html, sw.js, manifest, icone). `server.js`, `package.json` e `.env` restano fuori dalla cartella pubblica.
