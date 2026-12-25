# Blueprint Render: un solo servizio web gratuito che serve il gioco e le stanze.
# Deploy: crea il repo GitHub con questi file, poi su Render → New → Blueprint
# e collega il repo. Render legge questo file e crea il servizio da solo.
# Piano free: 750 ore/mese, si addormenta dopo ~15 minuti senza traffico e
# al primo accesso dopo lo stop impiega ~30-60 secondi a svegliarsi.
# Le stanze vivono in memoria: un riavvio o uno stop le azzera (sono usa e
# getta, il gioco in locale e contro il computer non ne risentono).
services:
  - type: web
    name: project-fantasia
    env: node
    plan: free
    rootDir: sito web di Project Fantasy/project-fantasia-website
    buildCommand: npm install --ignore-scripts
    startCommand: node server.mjs
    healthCheckPath: /healthz
    envVars:
      - key: NODE_ENV
        value: production

