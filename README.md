# NEURA v4.4 — Tutor AI di inglese

NEURA è una PWA mobile-first per studenti italiani di inglese (A0/A1–C1).

## Novità v4.4
- Tutor server-side con risposta JSON strutturata anche nella precedente modalità diretta: la chiave OpenRouter non viene più richiesta né salvata nel browser.
- Spiegazione obbligatoria nella lingua selezionata; dialogo del tutor separato da correzione e spiegazione.
- Feedback per esercizi fuori consegna tramite `onTask` e campo `exercise`.
- Punteggi di grammatica, vocabolario e scorrevolezza alimentati dai valori restituiti dal backend; la pronuncia è valutata soltanto nei drill Voice.
- URL Render configurabile e controllo `/api/health` all'avvio e nella Diagnostica.
- Esportazione e importazione JSON dei progressi.
- Cache PWA aggiornata a `neura-v4.4`; nomi e versione del pacchetto uniformati.
- Utility condivise e test automatici di clamp e parsing JSON.

## Avvio locale
1. `npm install`
2. Copia `.env.example` in `.env` e imposta `OPENROUTER_API_KEY`.
3. Imposta `ALLOWED_ORIGIN` sull'origine frontend esatta.
4. `npm start`

## Test
Esegui `npm test`.

## Deploy
Consulta `DEPLOY.md`. Il backend deve essere pubblicato su Render e il suo URL completo va inserito in Preferenze, ad esempio `https://nome-servizio.onrender.com/api/tutor`.
