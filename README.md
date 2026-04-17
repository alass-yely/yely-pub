# YELY Backend V3

Backend NestJS pour YELY V3: tracking carburant + cashback basé sur les litres, sans logique de paiement.

## Stack
- NestJS + TypeScript strict
- TypeORM + PostgreSQL
- JWT access/refresh
- Argon2 pour PIN
- Swagger
- Jest (unit/e2e)

## Prérequis
- Node.js 20+
- PostgreSQL

## Installation
```bash
npm install
cp .env.example .env
```

## Lancer le projet
```bash
# dev
npm run start:dev

# prod local
npm run build
npm run start:prod
```

## Migrations
```bash
npm run migration:run
npm run migration:show
npm run migration:revert
```

## Seeds
```bash
# tous les seeds
npm run seed:run

# ciblés
npm run seed:admin
npm run seed:station-brands
```

## Reset DB local (dev uniquement)
Commande destructive. Elle refuse de s'executer sans confirmation explicite.

```bash
# reset + migrations + tous les seeds
CONFIRM_RESET=YES npm run db:reset:local -- --seed=all

# reset + migrations sans seed
CONFIRM_RESET=YES npm run db:reset:local -- --seed=none

# reset + migrations + seed admin uniquement
CONFIRM_RESET=YES npm run db:reset:local -- --seed=admin
```

## Tests
```bash
npm run test
npm run test:e2e
```

## Documentation architecture
- Vue d'ensemble: `docs/ARCHITECTURE.md`
- Architecture par module: `docs/modules/README.md`

## Test avec Postman
Fichiers prets a importer:
- `postman/YELY-V3-Access-Control.postman_collection.json`
- `postman/YELY-V3-Local.postman_environment.json`

Ordre recommande:
1. Importer collection + environment.
2. Selectionner l'environnement `YELY V3 Local`.
3. Verifier `baseUrl` (par defaut `http://localhost:3000/api/v1`).
4. Lancer la collection complete dans Collection Runner.

## Rappels produit
- YELY V3 n'est pas un systeme de paiement.
- Pas de wallet / payment / credit / scoring.
- Cashback derive des transactions confirmees et du ledger.
