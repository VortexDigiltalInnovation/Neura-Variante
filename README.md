# NEURA 5.0 — AI English Tutor

Tutor di inglese basato su AI, pensato per **italofoni**.  
Lezioni strutturate (A0→C1), drill, quiz, conversazione con scenari, vocabolario con **spaced repetition** e progressi salvati in locale.

## Cosa c’è di nuovo in v5

- **Architettura più affidabile**: stato centralizzato, gestione errori, fallback offline.
- **SRS vero** (spaced repetition) per il vocabolario.
- **Missione giornaliera** + streak + XP + badge.
- **Percorsi guidati** adattivi (lezione → drill → quiz → pratica → ripasso).
- **UI più chiara** e mobile-first, PWA installabile.
- **Diagnostica** integrata (microfono, rete, backend).
- **Esportazione progresso** in JSON.

## Avvio locale

```bash
cp .env.example .env
# Inserisci OPENROUTER_API_KEY in .env
npm install
npm start
```

Apri `http://localhost:3001`.

## Configurazione tutor AI

1. **Backend (consigliato)**  
   Deploy di `server.js` su Render (o simile) e in Preferenze inserisci:  
   `https://tuo-backend.onrender.com/api/tutor`

2. **Chiave diretta**  
   In Preferenze incolla una chiave OpenRouter. L’app chiama OpenRouter dal browser.

3. **Offline**  
   Senza backend né chiave, lezioni, quiz, drill e ripasso funzionano comunque. Il tutor usa risposte di fallback.

## Deploy

Vedi [DEPLOY.md](./DEPLOY.md).

## Stack

- Frontend: HTML/CSS/JS vanilla, PWA, localStorage
- Backend: Node + Express + OpenRouter (OpenAI SDK)
- Nessun account utente: tutto resta sul dispositivo
