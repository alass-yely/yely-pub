# Architecture YELY Backend V3

## Vision
YELY V3 est un backend modulaire orienté tracking carburant, cashback litres, supervision operationnelle, sans payment/wallet.

## Structure
```txt
src/
  common/
  config/
  database/
  modules/
```

## Couches
- `controllers`: exposition HTTP, guards, mapping DTO I/O.
- `services`: logique metier principale.
- `entities`: modele TypeORM.
- `dto`: contrats d'entree/sortie.
- `common`: guards, decorators, filtres, intercepteurs, utilitaires.

## Securite
- JWT obligatoire sur les surfaces protegees.
- `Accounon passe au frontend avec le plan + le ticket Codex comme prévu.tActiveGuard` pour bloquer comptes inactifs.
- `RolesGuard` + `@Roles` pour RBAC MVP.
- `StationScopeGuard` / `OrganizationScopeGuard` pour perimetres metier.

## Persistance
- Source de verite: PostgreSQL.
- Migrations TypeORM versionnees.
- Seeds idempotents pour environnements dev/staging.

## Observabilite
- Logging HTTP structure (JSON) sans donnees sensibles.
- Format d'erreur API uniforme via filtre global.

## Qualite
- Build TypeScript strict.
- E2E critiques deja en place.
- Extension progressive des unit tests et matrices de securite.

## Evolution recommandee
- Conserver l'approche "module par module".
- Introduire des `use-cases` par domaine quand la logique service grossit.
- Garder les regles metier explicites et transparentes (pas de magie cachee).
