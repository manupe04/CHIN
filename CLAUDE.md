# CHIN Grand Hotel

## Ramas

Los nombres de rama empiezan con un prefijo que dice qué tipo de trabajo llevan:

- `feature/...` para funcionalidad nueva
- `bugfix/...` para arreglos
- `hotfix/...` para arreglos urgentes sobre lo publicado
- `docs/...` para documentación
- `core/...` para infraestructura, configuración y mantenimiento

No usar otros prefijos (por ejemplo `proyect/...` o `claude/...`).

Las ramas de trabajo se integran por pull request a `develop`, y `develop` a `main`.

## Entornos

- `develop` es pruebas: se publica en `https://manupe04.github.io/CHIN/dev/` cuando pasan sus pruebas.
- `main` es producción: se publica en `https://manupe04.github.io/CHIN/`.
- Al entrar algo a `develop` se abre solo un PR de `develop` a `main` (`release-pr.yml`). Ese PR se mergea
  con "Create a merge commit", nunca con squash.
