# NEURA 6.1 — AI English Tutor + Vortex Worker

Tutor di inglese AI per italofoni, collegabile al worker **Vortex Study AI**.

## Collegamento al worker

URL worker predefinito:
`https://bitter-lab-755f.vortexdigitalinnovation.workers.dev`

### Token sicuro (AES-GCM)

1. Apri **Preferenze**
2. Incolla il **token API** del worker
3. Scegli una **passphrase** (≥ 6 caratteri)
4. Premi **Cifra e salva token**

Il token non viene mai salvato in chiaro: solo un blob cifrato (PBKDF2 120k + AES-GCM) in `localStorage`.  
A ogni sessione, in Preferenze → **Sblocca token** con la passphrase (resta solo in memoria RAM).

### CORS / origine

Il worker risponde `Origine non autorizzata` se il dominio del frontend non è in allowlist.  
Aggiungi l’origine da cui servi NEURA (es. `https://tuo-dominio.com` o `http://localhost:3001`) nella configurazione CORS del worker.

### Endpoint

- Health pubblico: `GET /health` → `{"ok":true,"service":"Vortex Study AI","version":"18.10"}`
- Tutor (configurabile): di default `POST /api/tutor` con header `Authorization: Bearer <token>`

Se il path reale del tuo worker è diverso (es. `/api/chat`), modifica il campo **Worker / Server AI** in Preferenze.

## Avvio locale

```bash
npm install && npm start
```

Apri `http://localhost:3001` → Preferenze → configura token → Diagnostica.

## Sicurezza

| Elemento | Dove sta |
|----------|----------|
| Token in chiaro | Solo in memoria dopo “Sblocca” |
| Token a riposo | Cifrato AES-GCM in localStorage |
| Passphrase | Mai salvata |
| OpenRouter key | Opzionale, in chiaro in localStorage (fallback) |

Per massima sicurezza in produzione: usa `server.js` come proxy e tieni il token solo in variabile d’ambiente sul server.
