# Deploy NEURA 5

## Opzione A — Tutto su Render (più semplice)

1. Carica il repository su GitHub.
2. Su [Render](https://render.com) crea un **Web Service**.
3. Build: `npm install`
4. Start: `npm start`
5. Variabili d’ambiente:
   - `OPENROUTER_API_KEY` = la tua chiave
   - `OPENROUTER_MODEL` = `openai/gpt-4o-mini` (o altro)
   - `ALLOWED_ORIGIN` = URL del servizio (es. `https://neura.onrender.com`) oppure `*` in test
   - `PUBLIC_URL` = stesso URL pubblico
6. Apri l’URL di Render: il frontend è servito dallo stesso server.

In Preferenze puoi lasciare vuoto “Indirizzo del server AI” se usi lo stesso host, oppure impostare  
`https://tuo-servizio.onrender.com/api/tutor`.

## Opzione B — Frontend su GitHub Pages + Backend su Render

### Frontend
1. Metti i file statici (`index.html`, `manifest.json`, `sw.js`, `icons/`) nella root del repo.
2. GitHub → Settings → Pages → Deploy from branch `main` / root.

### Backend
1. Web Service su Render con lo stesso repo (o solo `server.js` + `package.json`).
2. Variabili:
   - `OPENROUTER_API_KEY`
   - `ALLOWED_ORIGIN=https://TUO-USER.github.io`
   - `PUBLIC_URL=https://tuo-backend.onrender.com`

### Collegamento
In Preferenze → **Indirizzo del server AI**:  
`https://tuo-backend.onrender.com/api/tutor`

## Verifica

1. Preferenze → **Diagnostica**: deve risultare online e, se configurato, `aiConfigured: true`.
2. Prova una frase al tutor e controlla che arrivi una risposta con spiegazione in italiano.
