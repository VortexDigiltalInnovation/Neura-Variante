# NEURA 6.0 — AI English Tutor

Tutor di inglese basato su AI, progettato per **italofoni**.  
Lezioni strutturate A0→C1, drill, quiz, conversazione con scenari, vocabolario con **spaced repetition**, ascolto e feedback intelligente.

## Novità v6

- **Onboarding** con scelta livello al primo avvio
- **Più lezioni** (quotidiano, cibo, salute, future forms, indicazioni, email, Cambridge)
- **Ascolto rapido** e pratica di pronuncia integrata
- **Import/export** del progresso (JSON)
- **Server più robusto**: livelli A0–C1, scenari dedicati, campo `tip` actionable
- **Missione giornaliera**, streak, XP, badge ampliati
- **SRS** (spaced repetition) sul vocabolario
- UI più rifinita, PWA installabile, offline per contenuti statici

## Avvio locale

```bash
cp .env.example .env
# Inserisci OPENROUTER_API_KEY
npm install
npm start
```

Apri `http://localhost:3001`.

## Configurazione AI

1. **Backend (consigliato)** — deploy su Render e in Preferenze:
   `https://tuo-backend.onrender.com/api/tutor`
2. **Chiave diretta** — incolla una chiave OpenRouter in Preferenze
3. **Offline** — lezioni, quiz, drill e SRS funzionano senza rete

## Deploy

Vedi [DEPLOY.md](./DEPLOY.md).
