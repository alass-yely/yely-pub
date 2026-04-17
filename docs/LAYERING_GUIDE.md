# Layering Guide (Preparation)

Ce guide pose une convention legere pour preparer la separation `controllers -> use-cases -> services infra` quand le domaine grossit.

## Convention actuelle (MVP)
- `controller` appelle directement `service`.
- `service` contient la logique metier + acces repository.

## Convention cible progressive
Pour les modules complexes uniquement (transactions, network, cashback, fraud):

```txt
module/
  controllers/
  dto/
  use-cases/
  services/
  entities/
```

- `controllers`: transport HTTP, guards, mapping DTO.
- `use-cases`: orchestration metier explicite (une intention metier = une classe/methode).
- `services`: operations techniques/repository ou helpers de domaine.

## Regles de migration
1. Ne pas refactorer tout le projet d'un coup.
2. Extraire un use-case quand:
   - la methode service depasse une complexite lisible,
   - plusieurs endpoints partagent la meme orchestration.
3. Garder les signatures stables pour ne pas casser les endpoints.
4. Ajouter des tests unitaires lors de chaque extraction de use-case.
