# Deploy NEURA 6.1 per smartphone (PWA)

## Architettura sicura

```
Telefono (PWA)  →  https://tuo-server/api/tutor  →  Worker Vortex
                         ↑
                   VORTEX_TOKEN solo qui
                   (variabile d'ambiente)
```

Il token **non** finisce mai sul telefono.

## 1. Deploy su Render (consigliato)

1. Carica il repo su GitHub
2. Render → Web Service
3. Build: `npm install` · Start: `npm start`
4. Environment:
   - `VORTEX_TOKEN` = token del worker
   - `VORTEX_BASE` = `https://bitter-lab-755f.vortexdigitalinnovation.workers.dev`
   - `VORTEX_TUTOR_PATH` = path reale (es. `/api/tutor` o `/api/chat`)
   - `PUBLIC_URL` = URL Render
   - `ALLOWED_ORIGIN` = lascialo vuoto (stesso dominio, nessun CORS necessario)
5. Nel worker Vortex, autorizza l’origine del server se richiesto
   (le chiamate server-to-server spesso non inviano Origin)

## 2. Installa sul telefono

1. Apri l’URL Render da **Safari (iPhone)** o **Chrome (Android)**
2. iPhone: Condividi → **Aggiungi a Home**
3. Android: menu → **Installa app** / **Aggiungi a schermata Home**
4. Si apre a schermo intero come un’app nativa

## 3. Preferenze sull’app

- Nessuna impostazione di rete: l'app usa sempre `/api/tutor` sullo stesso host
- Nessun token sul telefono (il campo è stato rimosso)

## 4. Diagnostica

Preferenze → Diagnostica:
- `provider: "vortex"`
- `vortex.reachable: true`
