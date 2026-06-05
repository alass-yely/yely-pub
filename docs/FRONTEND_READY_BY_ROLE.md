# YELY V3 - Frontend Ready par role

Document de reference frontend/mobile pour consommer l'API YELY V3 par role utilisateur.

## 1) Conventions globales

- Base URL locale: `http://localhost:3000/api/v1` (ou port configure dans `.env`).
- Auth: `Authorization: Bearer <accessToken>`.
- Reponse succes standard:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

- Les endpoints proteges exigent un compte `ACTIVE`.
- Erreurs frequentes:
- `400 Bad Request`: payload invalide ou contexte `/me` introuvable selon role.
- `401 Unauthorized`: token invalide/absent.
- `403 Forbidden`: role insuffisant ou scope refuse.
- `404 Not Found`: ressource/contexte introuvable.
- `409 Conflict`: doublon metier.

## 2) Endpoints publics (sans token)

- `POST /auth/login`
- `POST /auth/station/cashier/login`
- `POST /auth/drivers/register`
- `POST /auth/organizations/register`
- `POST /auth/refresh`
- `GET /public/referrals/:code`
- `GET /public/affiliations/:code`
- `POST /public/leads/organizations`

## 3) Endpoints communs (authentifies)

- `GET /auth/me`
- `GET /users/me`

## 4) Endpoints par role

## DRIVER

### Flows principaux
- Onboarding chauffeur.
- Dashboard chauffeur.
- Historique transactions chauffeur.
- Cashback chauffeur.
- QR chauffeur (lecture + rotation).
- Affiliation organisation.
- Referral (resume + bonus).

### Endpoints
- `GET /drivers/me/dashboard`
- `GET /drivers/me/transactions?page&limit&status&dateFrom&dateTo`
- `GET /drivers/me/cashback`
- `GET /drivers/me/qr`
- `POST /drivers/me/qr/rotate`
- `GET /drivers/me/affiliation`
- `GET /drivers/me/referrals/summary`
- `GET /drivers/me/referrals/bonus-summary`
- `POST /network/affiliations/apply`

## CASHIER

### Flows principaux
- Connexion pompiste par code station.
- Ouverture/fermeture de session de travail.
- Selection pompe / contexte de transaction.
- Resolution chauffeur via QR.
- Creation transaction carburant.
- Upload photo pompe.

### Endpoints
- `POST /auth/station/cashier/login`
- `POST /stations/me/work-sessions/start`
- `GET /stations/me/work-sessions/current`
- `POST /stations/me/work-sessions/:sessionId/close`
- `GET /stations/me/:stationId/pumps`
- `GET /drivers/resolve-by-qr/:qrCodeToken`
- `POST /uploads/pump-photo` (multipart)
- `POST /transactions`

### Notes transaction CASHIER
- Pour `POST /transactions`, la station/pompe/session peuvent etre derivees de la session OPEN du cashier.
- Toujours uploader l'image via `POST /uploads/pump-photo` avant la creation de transaction.

## STATION_MANAGER

### Flows principaux
- Dashboard station scope `/me`.
- Supervision transactions/staff/drivers de station.
- Gestion pompes de station.
- Gestion cashiers de station.
- Creation transaction + resolution QR.

### Endpoints
- `GET /station-dashboard/me/overview`
- `GET /station-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /station-dashboard/me/staff?page&limit`
- `GET /station-dashboard/me/drivers?page&limit`
- `GET /stations/:id`
- `GET /stations/:id/dashboard`
- `GET /stations/:id/transactions/today`
- `GET /stations/:id/transactions`
- `GET /stations/me/:stationId/pumps`
- `POST /stations/me/:stationId/pumps`
- `GET /stations/me/:stationId/pumps/:pumpId`
- `PATCH /stations/me/:stationId/pumps/:pumpId`
- `PATCH /stations/me/:stationId/pumps/:pumpId/status`
- `POST /stations/me/:stationId/cashiers`
- `GET /stations/me/:stationId/cashiers`
- `PATCH /stations/me/:stationId/cashiers/:assignmentId/status`
- `GET /drivers/resolve-by-qr/:qrCodeToken`
- `POST /uploads/pump-photo`
- `POST /transactions`
- `GET /station-brands`
- `GET /station-brands/:id`

## STATION_OWNER

### Flows principaux
- Gestion de ses stations (`/stations/me`).
- Gestion managers de station.
- Gestion cashiers de station.
- Gestion pompes.
- Dashboard station scope `/me`.

### Endpoints
- `POST /stations/me`
- `GET /stations/me`
- `GET /stations/me/:stationId`
- `PATCH /stations/me/:stationId`
- `POST /stations/me/:stationId/managers`
- `GET /stations/me/:stationId/managers`
- `PATCH /stations/me/:stationId/managers/:assignmentId/status`
- `POST /stations/me/:stationId/cashiers`
- `GET /stations/me/:stationId/cashiers`
- `PATCH /stations/me/:stationId/cashiers/:assignmentId/status`
- `GET /stations/me/:stationId/pumps`
- `POST /stations/me/:stationId/pumps`
- `GET /stations/me/:stationId/pumps/:pumpId`
- `PATCH /stations/me/:stationId/pumps/:pumpId`
- `PATCH /stations/me/:stationId/pumps/:pumpId/status`
- `GET /station-dashboard/me/overview`
- `GET /station-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /station-dashboard/me/staff?page&limit`
- `GET /station-dashboard/me/drivers?page&limit`
- `GET /station-brands`
- `GET /station-brands/:id`

## ORG_MANAGER

### Flows principaux
- Dashboard organisation scope `/me`.
- Gestion du profil organisation (me).
- Supervision chauffeurs/staff organisation.

### Endpoints
- `GET /organization-dashboard/me/overview`
- `GET /organization-dashboard/me/drivers?page&limit`
- `GET /organization-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /organization-dashboard/me/staff?page&limit`
- `GET /organizations/me/dashboard/overview`
- `GET /organizations/me/dashboard/drivers?page&pageSize`
- `GET /organizations/me/dashboard/staff?page&pageSize`
- `GET /organizations/me/profile`
- `PATCH /organizations/me/profile`
- `POST /organizations/me/staff/managers`

## ORG_OWNER

### Flows principaux
- Supervision organisation personnelle.
- KPI organisation.
- Gestion profil organisation.
- Creation managers organisation.

### Endpoints
- `GET /organization-dashboard/me/overview`
- `GET /organization-dashboard/me/drivers?page&limit`
- `GET /organization-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /organization-dashboard/me/staff?page&limit`
- `GET /organizations/me/dashboard/overview`
- `GET /organizations/me/dashboard/drivers?page&pageSize`
- `GET /organizations/me/dashboard/staff?page&pageSize`
- `GET /organizations/me/profile`
- `PATCH /organizations/me/profile`
- `POST /organizations/me/staff/managers`

## YELY_ADMIN

### Flows principaux
- Cockpit admin global.
- Gestion users/stations/organisations/staff/network.
- Supervision transactions/cashback/fraud/kyc/notifications/audit.

### Endpoints principaux
- Admin global:
- `GET /admin/dashboard`
- `GET /admin/users/summary`
- `GET /admin/users`
- `GET /admin/transactions/summary`
- `GET /admin/stations/summary`
- `GET /admin/organizations/summary`
- `POST /admin/station-owners`

- Users:
- `PATCH /users/:id/activate`
- `PATCH /users/:id/suspend`

- Organizations:
- `GET /organizations`
- `GET /organizations/:id`
- `POST /organizations`
- `PATCH /organizations/:id`
- `PATCH /organizations/:id/activate`
- `PATCH /organizations/:id/suspend`

- Stations:
- `GET /admin/stations`
- `PATCH /admin/stations/:stationId/status`
- `GET /stations` (legacy admin route)
- `POST /stations`
- `PATCH /stations/:id`
- `PATCH /stations/:id/activate`
- `PATCH /stations/:id/suspend`

- Station brands:
- `GET /station-brands`
- `GET /station-brands/:id`
- `POST /station-brands`
- `PATCH /station-brands/:id`
- `PATCH /station-brands/:id/activate`
- `PATCH /station-brands/:id/deactivate`

- Staff (foundation):
- `GET /staff/stations/assignments`
- `POST /staff/stations/assignments`
- `PATCH /staff/stations/assignments/:id/activate`
- `PATCH /staff/stations/assignments/:id/deactivate`
- `GET /staff/organizations/assignments`
- `POST /staff/organizations/assignments`
- `PATCH /staff/organizations/assignments/:id/activate`
- `PATCH /staff/organizations/assignments/:id/deactivate`

- Network:
- `GET /network-links`
- `GET /network-links/:id`
- `POST /network-links`
- `PATCH /network-links/:id/status`
- `PATCH /network-links/:id/activate`
- `PATCH /network-links/:id/reject`

- Transactions:
- `GET /transactions`
- `GET /transactions/:id`

- Cashback:
- `POST /cashback/entries`
- `GET /cashback/entries`
- `GET /cashback/entries/:id`
- `GET /cashback/drivers/:driverId/summary`
- `GET /cashback/brands/:stationBrandId/summary`
- `GET /cashback/stations/:stationId/summary`

- Fraud:
- `POST /fraud/alerts`
- `GET /fraud/alerts`
- `GET /fraud/alerts/:id`
- `PATCH /fraud/alerts/:id/resolve`

- KYC:
- `GET /kyc/records`
- `GET /kyc/records/:id`
- `POST /kyc/records`
- `PATCH /kyc/records/:id/review`

- Notifications:
- `POST /notifications`
- `GET /notifications`
- `GET /notifications/:id`
- `GET /notifications/users/:userId`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/:id/unread`

- Audit logs:
- `GET /audit-logs`
- `GET /audit-logs/:id`

### Notes YELY_ADMIN sur dashboards `/me`
- Scope `/me` reste centre sur owner/manager.
- Si aucun contexte organisation/station n'est trouvable, l'API renvoie un `400 BadRequest` explicite.

## 5) Pagination et filtres

Sur les listings pagines:
- `page` (defaut 1).
- `limit` (defaut 20, max 100).
- Certaines routes legacy utilisent `pageSize` au lieu de `limit`:
- `GET /organizations/me/dashboard/drivers`
- `GET /organizations/me/dashboard/staff`

Meta renvoyee (selon endpoint):
- `page`, `limit`, `total`, `totalItems`, `totalPages`, `hasNextPage`, `hasPreviousPage`.

Routes principales paginees:
- `GET /transactions`
- `GET /drivers/me/transactions`
- `GET /organization-dashboard/me/drivers`
- `GET /organization-dashboard/me/transactions`
- `GET /organization-dashboard/me/staff`
- `GET /organizations/me/dashboard/drivers`
- `GET /organizations/me/dashboard/staff`
- `GET /station-dashboard/me/transactions`
- `GET /station-dashboard/me/staff`
- `GET /station-dashboard/me/drivers`
- `GET /stations/me`
- `GET /stations/me/:stationId/managers`
- `GET /stations/me/:stationId/cashiers`
- `GET /stations/me/:stationId/pumps`
- `GET /cashback/entries`
- `GET /fraud/alerts`
- `GET /kyc/records`
- `GET /notifications`
- `GET /notifications/users/:userId`
- `GET /audit-logs`
- `GET /organizations`
- `GET /admin/users`
- `GET /stations`
- `GET /admin/stations`
- `GET /station-brands`
- `GET /network-links`

## 6) Recommandations frontend MVP

- Centraliser `accessToken/refreshToken` + auto-refresh sur `401`.
- Cacher les menus par role cote UI, mais garder le backend comme source de verite.
- Gerer explicitement les cas `400` de contexte `/me` indisponible (surtout admin).
- Sur CASHIER, imposer le flow: session OPEN -> upload photo -> transaction.
- Afficher `message` backend en QA pour accelerer le debug.
