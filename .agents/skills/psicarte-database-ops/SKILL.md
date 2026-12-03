---
name: psicarte-database-ops
description: Tools and instructions for managing the SQLite database, reloading schemas, and checking tables for the PsicArte booking app.
---

# Skill: Database Operations for PsicArte

This skill provides procedures for verifying and managing the SQLite database instance for PsicArte.

## Available Actions

### Reload Database Schema
To reset the database, delete the local `database.sqlite` file and start the server using `npm start` (or run with `RESET_DB=true`). This will trigger `server/database.js` to automatically re-read [`database/schema.sql`](../../../database/schema.sql) and [`database/valores_iniciales.sql`](../../../database/valores_iniciales.sql) (or [`database/valores_iniciales_dev.sql`](../../../database/valores_iniciales_dev.sql) when `SEED_PROFILE=dev` / `--dev`).

### Configuración de Colores (`theme_custom_tokens`) en `config`
La paleta de colores del sistema (65 tokens para Modo Claro `light`, 65 para Modo Oscuro `dark` y su respaldo `defaults`) se inicializa en la tabla `config` bajo la clave `theme_custom_tokens` tanto en `database/valores_iniciales.sql` como en `database/valores_iniciales_dev.sql`. Cualquier nuevo token de color añadido al sistema debe registrarse en ambos archivos SQL de semilla.

### Query Validation
Ensure all SQL queries are written in ANSI SQL standards and are compatible with SQLite.

### Prohibición de ALTER TABLE
**NUNCA** usar sentencias `ALTER TABLE` en `database.js` o en cualquier otro archivo. La base de datos se regenera desde cero borrando el archivo `.sqlite`. Para agregar columnas o tablas, modificar directamente `schema.sql` y eliminar el `.sqlite` para regenerar.
