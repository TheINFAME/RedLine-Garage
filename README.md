# RedLine Garage - Sito statico

Sito vetrina per vendita ricambi/accessori con checkout via WhatsApp (nessun pagamento online).

## Come usare

- Posiziona il tuo logo come `assets/logo.jpg` (jpg o png). Se hai un logo con altro nome rinominalo o sostituisci il `src` in `index.html`.
- Aggiungi immagini prodotto in `assets/` e aggiorna i riferimenti in `products.json`.

- Per avviare un server rapido (consigliato):

1. Metti il logo in `assets/logo.jpg` (se hai già `LogoRedLine.jpg`, rinominalo oppure aggiorna il file).
2. Apri la cartella del progetto e avvia un server (richiesto per caricare `products.json`):

```powershell
python -m http.server 8000
```

Poi apri http://localhost:8000

Oppure usa l'estensione Live Server di VS Code.

## Modificare i prodotti

Aggiungi, rimuovi o modifica gli oggetti in `products.json`. I prezzi sono espressi in centesimi (es. `4999` => €49.99).

## Deploy su GitHub Pages

1. Inizializza il repository Git nella cartella progetto (se non già fatto):

```powershell
git init
git add .
git commit -m "Initial site"
```

2. Crea un repository su GitHub e collega il remote, poi push:

```powershell
git remote add origin https://github.com/<tuo-username>/<repo>.git
git branch -M main
git push -u origin main
```

3. Vai nelle impostazioni del repository su GitHub -> Pages e scegli la branch `main` root (`/`) come sorgente. Il sito sarà pubblicato in pochi minuti.

Se preferisci posso preparare uno script `deploy.ps1` per automatizzare il push.

### Script di deploy

Ho aggiunto `deploy.ps1` che automatizza i passi comuni. Esempi d'uso:

```powershell
# crea repo e push (richiede GitHub CLI `gh` installata)
.\deploy.ps1 -RepoName "tuo-username/tuo-repo"

# oppure se hai già creato il repo su GitHub
.\deploy.ps1 -RemoteUrl "https://github.com/tuo-username/tuo-repo.git"
```

Lo script inizializza `git` se necessario, fa il commit e prova a creare il repo con `gh`. Se `gh` non è disponibile, mostra i comandi `git` da eseguire manualmente.


## Numero WhatsApp

Il numero usato per il checkout è `+39 334 701 1322`. Puoi cambiarlo in `js/app.js` (variabile `WHATSAPP_NUMBER`).