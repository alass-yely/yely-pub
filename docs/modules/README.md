# Architecture Par Module (YELY Backend V3)

Ce document decrit le role de chaque module present dans `src/modules`, avec son perimetre fonctionnel MVP.

## Auth
- Responsabilite: authentification PIN, refresh token, onboarding chauffeur.
- Dependances: `users`, `network`, JWT, Argon2.
- Points clefs: access/refresh tokens, hash PIN, validation statut compte.

## Users
- Responsabilite: identite commune, profil courant, role/status.
- Points clefs: source de verite des roles (`DRIVER`, `CASHIER`, `STATION_MANAGER`, `STATION_OWNER`, `ORG_MANAGER`, `ORG_OWNER`, `YELY_ADMIN`).

## Drivers
- Responsabilite: experience chauffeur (`me`), QR, historique transactions, cashback.
- Points clefs: endpoints `me/*`, rotation QR, lookup QR, affiliation courante.

## Organizations
- Responsabilite: CRUD organisations, ownership, statut/KYC organisation.
- Points clefs: controles de role owner/admin, code d'affiliation unique.

## Organization Dashboard
- Responsabilite: dashboard organisation scope `/me` pour `ORG_OWNER`, `ORG_MANAGER`, `YELY_ADMIN`.
- Endpoints clefs: `GET /organization-dashboard/me/overview`, `/me/drivers`, `/me/transactions`, `/me/staff`.
- Points clefs: resolution contexte organisation par owner/assignment actif, pagination standard, metriques dashboard.

## Station Brands
- Responsabilite: marques partenaires et taux cashback par litre.
- Points clefs: activation/desactivation marque, usage par stations/transactions.

## Stations
- Responsabilite: CRUD stations, lifecycle statut/KYC, ownership station.
- Points clefs: code station unique, rattachement marque, endpoints dashboard station historiques.

## Station Dashboard
- Responsabilite: dashboard station scope `/me` pour `STATION_OWNER`, `STATION_MANAGER`, `YELY_ADMIN`.
- Endpoints clefs: `GET /station-dashboard/me/overview`, `/me/transactions`, `/me/staff`, `/me/drivers`.
- Points clefs: resolution contexte station par owner/assignment actif, metriques business basees `CONFIRMED`, pagination standard.

## Staff
- Responsabilite: affectations staff station et organisation.
- Points clefs: activation/desactivation assignments, affectations scope admin.

## Network
- Responsabilite: relations reseau (`REFERRAL`, `AFFILIATION`) et application code affiliation.
- Points clefs: coherence entre `network_links` et `driver_organization_memberships`.

## Transactions
- Responsabilite: creation et consultation des transactions carburant.
- Points clefs: station active, photo pompe obligatoire, cashback fige a la creation, chauffeur via `driverId` ou `driverQrCodeToken`.

## Cashback
- Responsabilite: ledger cashback derive des transactions confirmees.
- Points clefs: anti-doublon transaction cashback, agregations chauffeur/marque/station.

## Admin
- Responsabilite: supervision globale MVP (users, transactions, stations, organisations).
- Points clefs: endpoints reserves admin, vues de synthese.

## Fraud
- Responsabilite: alertes fraude regles simples, suivi et resolution.
- Points clefs: liste/detail d'alertes, workflow minimal.

## KYC
- Responsabilite: enregistrements KYC station/organisation et review.
- Points clefs: transitions `APPROVED`/`REJECTED`, synchronisation statut entite.

## Notifications
- Responsabilite: notifications internes transactionnelles.
- Points clefs: persistance DB, read/unread, pagination.

## Uploads
- Responsabilite: upload de fichiers (photo pompe).
- Points clefs: validation type/taille, URL exploitable par transactions.

## Audit Logs
- Responsabilite: tracabilite des actions critiques.
- Points clefs: journalisation branchee sur operations sensibles, consultation admin.

## Analytics
- Responsabilite cible: KPI business/acquisition/operations.
- Etat: module present, surface analytique encore limitee/non finalisee.
