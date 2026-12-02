# Deploy NEURA 6

## Opzione A — Tutto su Render

1. Repository su GitHub
2. Web Service su Render
3. Build: `npm install` · Start: `npm start`
4. Env:
   - `OPENROUTER_API_KEY`
   - `OPENROUTER_MODEL=openai/gpt-4o-mini`
   - `ALLOWED_ORIGIN=https://tuo-servizio.onrender.com`
   - `PUBLIC_URL=https://tuo-servizio.onrender.com`
5. Apri l’URL di Render (frontend + API sullo stesso host)

## Opzione B — GitHub Pages + Render

### Frontend
File statici nella root → Settings → Pages → branch main / root

### Backend
Web Service Render con `server.js` + `package.json`  
`ALLOWED_ORIGIN=https://TUO-USER.github.io`  
`PUBLIC_URL=https://tuo-backend.onrender.com`

### Collegamento
Preferenze → Indirizzo server AI:  
`https://tuo-backend.onrender.com/api/tutor`

## Verifica
Preferenze → Diagnostica: online + `aiConfigured: true` se la chiave è impostata.
