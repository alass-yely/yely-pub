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
- `401 Unauthorized`: token invalide/absent.
- `403 Forbidden`: role insuffisant ou scope refuse.
- `404 Not Found`: ressource/contexte introuvable.
- `409 Conflict`: doublon metier.

## 2) Endpoints publics (sans token)

- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/drivers/register`

## 3) Endpoints par role

## DRIVER

### Flows principaux
- Onboarding chauffeur.
- Dashboard chauffeur.
- Historique transactions chauffeur.
- Cashback chauffeur.
- QR chauffeur (lecture + rotation).
- Affiliation organisation.

### Endpoints
- `GET /auth/me`
- `GET /users/me`
- `GET /drivers/me/dashboard`
- `GET /drivers/me/transactions?page&limit&status&dateFrom&dateTo`
- `GET /drivers/me/cashback`
- `GET /drivers/me/qr`
- `POST /drivers/me/qr/rotate`
- `GET /drivers/me/affiliation`
- `POST /network/affiliations/apply`

### Payload utile

```json
{
  "firstName": "Awa",
  "lastName": "Kouassi",
  "phone": "+2250700000000",
  "pin": "1234",
  "referralCode": "DRVREF-ABC123"
}
```

## CASHIER

### Flows principaux
- Resolution chauffeur via QR token.
- Creation transaction carburant.
- Upload photo pompe.

### Endpoints
- `GET /auth/me`
- `GET /users/me`
- `GET /drivers/resolve-by-qr/:qrCodeToken`
- `POST /uploads/pump-photo` (multipart)
- `POST /transactions`

### Payload transaction (MVP)

```json
{
  "driverId": "uuid-optionnel",
  "driverQrCodeToken": "DRVQR-...-...",
  "stationId": "uuid",
  "liters": 35.5,
  "amount": 28000,
  "fuelType": "DIESEL",
  "pumpPhotoUrl": "/uploads/xxx.jpg",
  "organizationId": "uuid-optionnel"
}
```

## STATION_MANAGER

### Flows principaux
- Dashboard station personnel (`/me`).
- Transactions station.
- Staff actif station.
- Chauffeurs recents servis.
- Creation transaction + resolution QR.

### Endpoints
- Tout ce qui est liste pour `CASHIER`.
- `GET /station-dashboard/me/overview`
- `GET /station-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /station-dashboard/me/staff?page&limit`
- `GET /station-dashboard/me/drivers?page&limit`
- `GET /station-brands`
- `GET /station-brands/:id`

### Notes dashboard station (`/me`)
- `me/transactions` retourne uniquement des transactions `CONFIRMED`.
- `me/drivers` est base sur des transactions `CONFIRMED` uniquement.
- `overview.metrics.totalTransactions` = toutes transactions station.
- `overview.metrics.confirmedTransactions` = transactions `CONFIRMED`.
- `overview.metrics.totalLiters|totalAmount|totalCashbackAmount` = agregats business `CONFIRMED`.

## STATION_OWNER

### Flows principaux
- Supervision station personnelle.
- KPI station.

### Endpoints
- `GET /auth/me`
- `GET /users/me`
- `GET /station-dashboard/me/overview`
- `GET /station-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /station-dashboard/me/staff?page&limit`
- `GET /station-dashboard/me/drivers?page&limit`
- `GET /station-brands`
- `GET /station-brands/:id`

## ORG_MANAGER

### Flows principaux
- Dashboard organisation personnel (`/me`).
- Vue chauffeurs/transactions/staff organisation.

### Endpoints
- `GET /auth/me`
- `GET /users/me`
- `GET /organization-dashboard/me/overview`
- `GET /organization-dashboard/me/drivers?page&limit`
- `GET /organization-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /organization-dashboard/me/staff?page&limit`

## ORG_OWNER

### Flows principaux
- Supervision organisation personnelle.
- KPI organisation.

### Endpoints
- `GET /auth/me`
- `GET /users/me`
- `GET /organization-dashboard/me/overview`
- `GET /organization-dashboard/me/drivers?page&limit`
- `GET /organization-dashboard/me/transactions?page&limit&dateFrom&dateTo`
- `GET /organization-dashboard/me/staff?page&limit`

## YELY_ADMIN

### Flows principaux
- Cockpit admin global.
- Gestion users/stations/organisations/staff/network.
- Supervision transactions/cashback/fraud/kyc/notifications/audit.

### Endpoints principaux
- Admin:
- `GET /admin/dashboard`
- `GET /admin/users/summary`
- `GET /admin/transactions/summary`
- `GET /admin/stations/summary`
- `GET /admin/organizations/summary`
- Users:
- `PATCH /users/:id/activate`
- `PATCH /users/:id/suspend`
- Organizations:
- `GET /organizations`
- `POST /organizations`
- `PATCH /organizations/:id`
- `PATCH /organizations/:id/activate`
- `PATCH /organizations/:id/suspend`
- Organization dashboard scope `/me` (si contexte trouvable):
- `GET /organization-dashboard/me/overview`
- `GET /organization-dashboard/me/drivers`
- `GET /organization-dashboard/me/transactions`
- `GET /organization-dashboard/me/staff`
- Stations:
- `GET /stations`
- `POST /stations`
- `PATCH /stations/:id`
- `PATCH /stations/:id/activate`
- `PATCH /stations/:id/suspend`
- Station dashboard scope `/me` (si contexte trouvable):
- `GET /station-dashboard/me/overview`
- `GET /station-dashboard/me/transactions`
- `GET /station-dashboard/me/staff`
- `GET /station-dashboard/me/drivers`
- Station brands:
- `POST /station-brands`
- `PATCH /station-brands/:id`
- `PATCH /station-brands/:id/activate`
- `PATCH /station-brands/:id/deactivate`
- Staff:
- `GET/POST/PATCH /staff/stations/assignments...`
- `GET/POST/PATCH /staff/organizations/assignments...`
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
- Si aucun contexte organisation/station n'est trouvable, l'API renvoie un `400 BadRequest` explicite demandant un endpoint scope par id.

## 4) Pagination et filtres

Sur les listings pagines:
- `page` (defaut 1).
- `limit` (defaut 20, max 100).

Meta renvoyee:
- `page`, `limit`, `total`, `totalItems`, `totalPages`, `hasNextPage`, `hasPreviousPage`.

Routes principales paginees:
- `GET /transactions`
- `GET /drivers/me/transactions`
- `GET /organization-dashboard/me/drivers`
- `GET /organization-dashboard/me/transactions`
- `GET /organization-dashboard/me/staff`
- `GET /station-dashboard/me/transactions`
- `GET /station-dashboard/me/staff`
- `GET /station-dashboard/me/drivers`
- `GET /cashback/entries`
- `GET /fraud/alerts`
- `GET /kyc/records`
- `GET /notifications`
- `GET /notifications/users/:userId`
- `GET /audit-logs`
- `GET /organizations`
- `GET /stations`
- `GET /station-brands`
- `GET /network-links`

## 5) Recommandations frontend MVP

- Centraliser `accessToken/refreshToken` + auto-refresh sur `401`.
- Cacher les menus par role cote UI, mais garder le backend comme source de verite.
- Gerer clairement les erreurs de scope (`403`, `404`, `400` explicites sur dashboards `/me` admin).
- Afficher `message` backend en QA pour accelerer le debug.
