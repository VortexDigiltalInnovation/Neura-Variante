# Deploy NEURA su GitHub Pages + Render

## 1. Frontend GitHub Pages
1. Carica tutti i file del progetto nella root del repository.
2. GitHub → Settings → Pages → Deploy from a branch → `main` / root.
3. Attendi la pubblicazione e copia l'origine esatta del sito (es. `https://utente.github.io` oppure `https://utente.github.io/repository`).

## 2. Backend Render
1. Crea un Web Service collegato allo stesso repository.
2. Build command: `npm install`
3. Start command: `npm start`
4. Configura le variabili d'ambiente:
   - `OPENROUTER_API_KEY`: chiave segreta, solo su Render.
   - `ALLOWED_ORIGIN`: origine frontend esatta, senza percorso e senza slash finale (es. `https://utente.github.io`). Per più origini separale con virgole.
   - `PUBLIC_URL`: URL pubblico del servizio Render.
   - `OPENROUTER_MODEL` (facoltativa): modello abilitato.
   - `OPENROUTER_ALLOWED_MODELS` (facoltativa): whitelist separata da virgole.
5. Esegui il deploy e copia l'URL del servizio Render.

## 3. Collega l'app al backend
1. Apri NEURA e vai in Preferenze.
2. Nel campo **Indirizzo server AI (Render)** inserisci `https://nome-servizio.onrender.com/api/tutor`.
3. Premi **Salva preferenze**.
4. Premi **Diagnostica**. Il controllo interroga `/api/health`; il primo avvio su hosting con sospensione può richiedere fino a circa un minuto.

## 4. Sicurezza
- Non inserire la chiave OpenRouter nel browser: NEURA v4.4 la legge esclusivamente dalla variabile `OPENROUTER_API_KEY` del backend.
- Imposta `ALLOWED_ORIGIN` con l'origine frontend autorizzata.
- Il limite di 20 richieste al minuto per IP resta attivo.
- Imposta anche un limite di spesa nel pannello OpenRouter.

## 5. Test e aggiornamenti
- In locale: `npm test`, poi `npm start` e verifica `http://localhost:3001/api/health`.
- Dopo modifiche frontend, incrementa la cache in `sw.js` per forzare l'aggiornamento delle PWA.
- Dopo modifiche backend, esegui un nuovo deploy Render e controlla `/api/health` e Diagnostica.
- Prova: frase corretta, frase con errore, risposta fuori consegna, frase in italiano, scenario `train station`, livello A2.
