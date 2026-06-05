# AGENT.md — YELY Backend V3

## Mission

Tu travailles sur **YELY Backend V3**, un backend NestJS pour une plateforme de tracking carburant, cashback et supervision réseau station/organisation.

YELY V3 est maintenant considéré comme un produit **en production**.

Le backend doit être:

* robuste,
* maintenable,
* sécurisé,
* audit-ready,
* scalable,
* compatible avec les évolutions futures,
* sans casser les APIs existantes.

---

# Vision Produit Officielle

## Ce que YELY V3 est

YELY V3 est :

* un système de tracking carburant,
* une plateforme mobile-first,
* un moteur de cashback basé sur les litres,
* un réseau chauffeurs ↔ stations ↔ organisations,
* une plateforme de supervision opérationnelle,
* un outil KPI / analytics / antifraude.

## Ce que YELY V3 n’est PAS

Ne jamais réintroduire dans le cœur métier :

* wallet de paiement,
* mobile money,
* crédit carburant,
* scoring,
* assurance,
* prêt,
* transfert d’argent,
* encaissement YELY.

---

# Stack Technique Officielle

* NestJS
* TypeScript strict
* TypeORM
* PostgreSQL
* Redis
* JWT access + refresh
* Argon2 pour le hash PIN
* class-validator
* class-transformer
* Swagger
* Jest
* Upload fichiers
* API REST

---

# Architecture Backend

```txt
src/
  common/
  config/
  database/
  modules/

modules/
  auth/
  users/
  drivers/
  organizations/
  station-brands/
  stations/
  staff/
  network/
  transactions/
  cashback/
  uploads/
  admin/
  analytics/
  fraud/
  audit-logs/
  kyc/
  notifications/
```

---

# Architecture Terrain Officielle

La hiérarchie métier officielle est désormais :

```txt
YELY_ADMIN
  ↓
STATION_OWNER
  ↓
STATION
  ↓
STATION_MANAGER
  ↓
PUMP
  ↓
(futur)
PUMPIST
  ↓
(futur)
WORK_SESSION
  ↓
TRANSACTION
```

Toutes les futures implémentations doivent respecter cette hiérarchie.

---

# Rôles Officiels

```txt
DRIVER
CASHIER
STATION_MANAGER
STATION_OWNER
ORG_MANAGER
ORG_OWNER
YELY_ADMIN
```

---

# Statuts Officiels

```txt
PENDING
ACTIVE
SUSPENDED
REJECTED
```

---

# Règles Métier Officielles

## Utilisateurs

* DRIVER peut s’inscrire librement.
* Tous les autres comptes sont créés par un acteur autorisé.
* YELY_ADMIN est créé par seed ou procédure interne.

## Auth

* Auth téléphone + PIN.
* PIN hashé Argon2.
* JWT access + refresh.
* Un compte professionnel non actif ne peut pas accéder à ses fonctionnalités métier.

## Stations

* Une station appartient à une marque partenaire.
* Une station appartient à un STATION_OWNER.
* Une station peut avoir plusieurs managers.
* Une station possède plusieurs pompes.
* Les suppressions physiques doivent être évitées en production.

## Cashback

Formule officielle :

```txt
cashback = litres × cashbackRatePerLiter
```

Le cashback dépend :

* de la marque station,
* pas directement de la station.

## Transactions

Une transaction est liée à :

* un chauffeur,
* une station,
* un opérateur,
* éventuellement une organisation.

Obligatoire :

* photo pompe,
* litres > 0,
* montant > 0,
* station active,
* opérateur autorisé,
* chauffeur actif.

Statuts :

```txt
DRAFT
CONFIRMED
FLAGGED
CANCELLED
```

Toutes les agrégations business doivent privilégier :

```txt
TransactionStatus.CONFIRMED
```

---

# Entités Officielles

```txt
users
organizations
station_brands
stations
pumps
station_staff_assignments
organization_staff_assignments
driver_organization_memberships
network_links
transactions
cashback_entries
kyc_records
audit_logs
fraud_alerts
```

---

# Production Engineering Rules (IMPORTANT)

YELY V3 est maintenant un produit en production.

Toutes les implémentations futures doivent respecter les règles suivantes.

---

## 1. Backward Compatibility Obligatoire

Ne jamais :

* supprimer brutalement des endpoints,
* renommer des routes existantes,
* changer un payload sans validation,
* casser des DTO existants inutilement.

Préférer :

* évolution incrémentale,
* champs optionnels,
* routes legacy documentées,
* dépréciation progressive.

---

## 2. Soft Delete Par Défaut

En production :

* éviter les hard delete sur les entités métier critiques.

Préférer :

* `isActive`
* `status`
* désactivation logique

Concerne notamment :

* stations
* pompes
* assignments
* transactions
* organisations

---

## 3. Transactions DB Obligatoires Pour Multi-Écritures

Toute opération critique multi-entités doit être atomique.

Utiliser :

```ts
dataSource.transaction(async (manager) => {
  ...
});
```

Exemples :

* user + assignment
* transaction + cashback
* futur pompiste + session

---

## 4. Scope Sécurité Strict

Ne jamais faire confiance :

* aux rôles envoyés par le frontend,
* aux IDs envoyés dans le body.

Toujours dériver :

* user depuis JWT,
* scope depuis DB,
* permissions côté backend.

Exemples :

```ts
station.ownerId === currentUser.id
assignment.isActive === true
```

---

## 5. Données Sensibles Interdites

Ne jamais exposer :

* pinHash
* refreshTokenHash
* JWT
* secrets
* données internes sécurité

Toujours utiliser des réponses safe/mappers.

---

## 6. Migrations Production-Safe

Ne jamais utiliser synchronize en production.

Les migrations doivent :

* avoir un `down`,
* être explicites,
* éviter les opérations destructrices,
* gérer les cas d’existence si pertinent.

---

## 7. Validation Forte Mais Non Destructrice

Valider :

* DTOs,
* longueurs,
* formats critiques.

Mais éviter :

* regex trop agressives,
* validations qui cassent les données existantes.

---

## 8. Normalisation Métier Centralisée

Les normalisations doivent vivre dans :

```txt
src/common/utils
```

Exemples :

* normalizePhoneNumber()
* normalizePumpCode()

Ne jamais dupliquer la logique métier dans plusieurs services.

---

## 9. Audit Readiness

Les actions critiques doivent être pensées pour être auditables.

Préparer les services avec :

```ts
// TODO(prod): emit audit log ...
```

sans implémenter de faux systèmes incomplets.

---

## 10. Performance Raisonnable

Éviter :

* N+1 queries,
* requêtes inutiles,
* chargements massifs non paginés.

Toujours paginer les listes métier.

---

## 11. Build Obligatoire

Chaque ticket doit :

* compiler (`npm run build`)
* respecter TypeScript strict
* éviter les `any`

---

## 12. API Stability

Les APIs YELY doivent :

* rester prévisibles,
* avoir des réponses stables,
* utiliser des erreurs cohérentes,
* éviter les breaking changes brutaux.

---

# Conventions de Code

Toujours :

* DTO par endpoint,
* validations class-validator,
* guards RBAC,
* services fins,
* logique métier dans les services,
* migrations propres,
* Swagger propre,
* pagination cohérente,
* types explicites,
* decimal string pour montants/litres si nécessaire.

Ne jamais :

* mettre toute la logique dans les controllers,
* utiliser des any partout,
* mélanger auth/business/analytics,
* créer des relations ambiguës,
* réintroduire de logique V2.

---

# Conventions Réponse Codex

Quand tu proposes une implémentation :

1. rappeler l’objectif,
2. lister fichiers créés/modifiés,
3. expliquer les choix structurants,
4. signaler hypothèses,
5. signaler impacts potentiels,
6. préciser les points production importants.

---

# Définition Du Succès

Une bonne contribution Codex :

* respecte YELY V3,
* respecte les contraintes production,
* garde une architecture claire,
* ne casse pas les APIs,
* reste maintenable,
* garde des scopes sécurité stricts,
* permet au produit d’évoluer sans dette massive.
