<#
Semplice script PowerShell per deploy su GitHub.

Usage:
  - Esegui dallo stesso folder del progetto:
      .\deploy.ps1 -RepoName "username/repo"    # crea repo con gh e push
      .\deploy.ps1 -RemoteUrl "https://github.com/username/repo.git"  # aggiunge remote e push

Lo script prova ad usare `gh` (GitHub CLI) se presente, altrimenti stampa i comandi git da eseguire manualmente.
#>

param(
  [string]$RepoName = '',
  [string]$RemoteUrl = ''
)

function Run($cmd){ Write-Host "> $cmd"; iex $cmd }

if(-not (Get-Command git -ErrorAction SilentlyContinue)){
  Write-Error "Git non è installato o non è nel PATH. Installa Git prima di procedere."; exit 1
}

if(-not (Test-Path ".git")){
  Run 'git init'
}

Run 'git add -A'
try{ Run 'git commit -m "Initial site commit"' } catch { Write-Host "Commit ignorato (nessun cambiamento o commit già presente)." }

if($RemoteUrl){
  Run "git remote add origin $RemoteUrl"
  Run 'git branch -M main'
  Run 'git push -u origin main'
  Write-Host "Pushed to $RemoteUrl"
  exit 0
}

if($RepoName -and (Get-Command gh -ErrorAction SilentlyContinue)){
  Write-Host "Creazione repo con gh: $RepoName"
  Run "gh repo create $RepoName --public --source=. --push"
  Write-Host "Repo creato e push effettuato via gh"
  exit 0
}

if(-not (Get-Command gh -ErrorAction SilentlyContinue)){
  Write-Host "gh (GitHub CLI) non trovata. Se vuoi usare gh, installala: https://cli.github.com/"
}

Write-Host "Nessun remote fornito. Esegui manualmente i seguenti comandi per completare il deploy:"
Write-Host "git remote add origin https://github.com/<tuo-username>/<repo>.git"
Write-Host "git branch -M main"
Write-Host "git push -u origin main"
