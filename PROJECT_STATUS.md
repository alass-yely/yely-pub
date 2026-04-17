# YELY Backend V3 — État du projet (mise à jour)

## 1) État actuel consolidé

### Foundation technique
- Bootstrap NestJS opérationnel (`main.ts`, `app.module.ts`).
- Config centralisée (`app`, `auth`, `database`, `redis`, `swagger`).
- Validation globale `ValidationPipe` active (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Validation stricte des variables d’environnement au démarrage.
- Swagger branché.
- TypeORM `forRootAsync` + `DataSource` OK pour migrations/seeds.

### Renforcements transverses récents
- Format d’erreur API unifié via filtre global:
  - `success: false`,
  - `error.code`,
  - `error.message`,
  - `error.details` (si utile),
  - `timestamp`, `path`.
- Convention de logs HTTP applicatifs (interceptor global):
  - logs structurés JSON sans payload sensible.
- Pagination/filtrage standardisés en foundation:
  - DTO commun (`page`, `limit`, `q`, `status`),
  - format de réponse `{ data, meta }`.

### Base commune
- `AppBaseEntity` en place (`id`, timestamps, soft delete).
- Enums foundation en place (roles, status, transaction, network, kyc, cashback, audit).
- Interfaces de base (`JwtPayload`, `CurrentUser`).
- Guards/decorators actifs:
  - `JwtAuthGuard`,
  - `AccountActiveGuard`,
  - `RolesGuard`,
  - `StationScopeGuard`,
  - `OrganizationScopeGuard`,
  - `@Roles`,
  - `@CurrentUser`.

### Base de données
- Entités foundation branchées (`users`, `organizations`, `station_brands`, `stations`, `network_links`, `transactions`, `cashback_entries`, `fraud_alerts`, `kyc_records`, `audit_logs`, `notifications`, etc.).
- Migrations présentes:
  - `InitFoundationSchema`,
  - unique cashback transaction (`uq_cashback_entries_transaction_id`),
  - table notifications (`AddNotificationsTable`).
- Scripts migration/seeds opérationnels.

### Seeds foundation
- Seed admin minimal (`YELY_ADMIN`) avec PIN hashé Argon2.
- Seed station brands minimal.
- `seed:run` idempotent.

### Modules implémentés (MVP foundation)
- `auth`: login/refresh/me + register driver (Argon2, `qrCodeToken`, `referralCode`, referral link optionnel).
- `users`: profil courant, activate/suspend basiques.
- `drivers`: dashboard, transactions, cashback summary, QR read/rotate, lookup QR, affiliation courante.
- `station-brands`: CRUD + activate/deactivate.
- `stations`: CRUD + dashboard station + endpoints transactions station + scope guard sur routes dashboard.
- `organizations`: CRUD + activate/suspend + owner validation + scope detail.
- `staff`: affectations station/org + activate/deactivate + listing.
- `network`: moteur unifié referral/affiliation + apply affiliation code.
- `transactions`: create/list/detail + cashback figé + driver via QR token.
- `cashback`: création ledger depuis transaction confirmée + anti-doublon + listing/détail + agrégations.
- `admin`: dashboard global + summaries users/transactions/stations/organizations.
- `fraud`: création alertes simples + listing/détail/résolution.
- `kyc`: create/list/detail + review APPROVED/REJECTED + synchro statut cible.
- `notifications`: persistance DB active (table + repository + endpoints CRUD/read-unread).
- `uploads`: upload photo pompe foundation.

### Qualité actuelle
- Build: OK.
- E2E en place:
  - auth me unauthorized,
  - register driver referral (valide/invalide),
  - apply affiliation + lecture affiliation,
  - transaction via QR + rotation QR + cashback ledger.

## 2) Analyse de renforcement (gaps restants)

### Sécurité / contrôle d’accès
- Plusieurs endpoints de listing global restent seulement protégés par JWT+active sans restriction métier fine.
- Scopes station/org encore partiels hors routes dashboard/detail ciblées.
- Refresh token encore stateless (pas de rotation persistée / révocation).

### Cohérence API
- Format d’erreur est unifié, mais les messages métiers restent majoritairement en anglais alors que la doc produit est en français.
- Standardisation DTO de sortie avancée mais encore partielle selon modules.

### Qualité / test
- Couverture e2e encore limitée aux parcours critiques principaux (peu de cas négatifs/security matrix).
- Peu/pas de tests unitaires de services complexes (network, transactions, cashback, guards).

### Observabilité / exploitation
- Logs HTTP structurés en place mais sans corrélation de requête (`requestId`) ni métriques applicatives.
- Pas encore de pipeline CI/CD formalisé dans le repo (lint/test/migrations checks automatiques).

### Métier MVP non finalisé
- `analytics` non implémenté.
- `audit-logs` module partiel (écriture minimale dans services clés, pas encore de surface de consultation/admin dédiée).
- Workflows pro complets (activation, backoffice, cycle transaction étendu, ledger auto) encore incomplets.

## 3) Priorités recommandées (nouvelle feuille de route)

### Priorité haute
1. Renforcer les contrôles d’accès: ✅
   - appliquer scopes/roles fins sur listings sensibles (`transactions`, `cashback`, `network-links`, etc.) selon périmètre métier.
2. Compléter l’audit trail:
   - couvrir systématiquement create/update/status/resolve sur modules sensibles restants.
3. Étendre les tests e2e de sécurité et périmètre:
   - matrices de rôles (admin/manager/owner/cashier/driver),
   - cas interdits/hors scope,
   - cohérence pagination et erreurs standardisées.
4. Finaliser la standardisation des DTOs de sortie:
   - supprimer les derniers retours typés “service type” exposés en controllers.

### Priorité moyenne
1. Décider et appliquer une politique unique de langue pour les messages d’erreur (`EN` recommandé pour API publique interne).
2. Ajouter un `requestId` (middleware/interceptor) et propagation dans logs/erreurs.
3. Ajouter des tests unitaires ciblés:
   - `StationScopeGuard`, `OrganizationScopeGuard`,
   - `NetworkService.applyAffiliationCode`,
   - `TransactionsService.resolveDriver`.

### Priorité basse
1. Documenter architecture et conventions par module (README technique court). ✅
2. Ajouter scripts dev/ops:
   - reset DB local,
   - seed ciblé par module. ✅
3. Préparer la montée en modularité (services -> use-cases) si complexité métier augmente. ✅ (guide de migration)

## 4) Rappels structurants non négociables
- YELY V3 n’est pas un système de paiement.
- Pas de wallet / payment / credit / scoring.
- Cashback piloté par la marque station, pas la station directement.
- Transaction confirmée = taux cashback figé au moment de la confirmation.
