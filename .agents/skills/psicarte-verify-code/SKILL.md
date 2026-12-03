---
name: psicarte-verify-code
description: Verifica código TypeScript, JavaScript y HTML usando ESLint, TypeScript compiler y html-validate. Instala dependencias y crea configuraciones si faltan. Devuelve la salida únicamente como JSON estructurado por stdout.
---

# PsicArte Code Verifier

Verifica la calidad y sintaxis del código TypeScript, JavaScript y HTML utilizando herramientas de análisis estático estándar de la industria.

## When to use this skill

- Cuando se requiera validar la sintaxis y tipo de código JavaScript o TypeScript.
- Cuando se requiera validar la semántica de archivos HTML.
- Al finalizar cambios de desarrollo o previo a la fase de control de calidad (QA).
- Palabras clave: lint, eslint, ts-check, typescript, compiler, html-validate, html validation, check code, verificar codigo.

## How to use it

### Step 1: Ejecutar el script de verificación

Ejecuta el script integrado `verify.js` mediante Node.js en la raíz del espacio de trabajo:

```bash
node .agents/skills/psicarte-verify-code/scripts/verify.js
```

### Step 2: Procesar la salida estructurada

El script se encargará de:
1. Detectar el package manager correspondiente (`npm`, `pnpm` o `yarn`).
2. Inicializar `package.json` si falta.
3. Instalar las dependencias dev de linting y compilación necesarias (`eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-html`, `html-validate`, `typescript`).
4. Inicializar archivos de configuración mínima si no existen (`eslint.config.mjs` y `.htmlvalidate.json`).
5. Intentar corregir automáticamente problemas de linting con `--fix`.
6. Realizar la validación final.
7. Retornar únicamente un JSON estructurado por salida estándar (`stdout`).

El formato del JSON devuelto será:

```json
{
  "status": "pass | fail",
  "packageManager": "npm | pnpm | yarn",
  "installed": [],
  "createdConfigFiles": [],
  "eslint": {
    "status": "pass | fail | skipped",
    "errors": 0,
    "warnings": 0,
    "fixed": 0,
    "issues": []
  },
  "typescript": {
    "status": "pass | fail | skipped",
    "errors": 0,
    "issues": []
  },
  "html": {
    "status": "pass | fail | skipped",
    "errors": 0,
    "issues": []
  },
  "summary": "texto corto",
  "nextAction": "acción recomendada o none"
}
```

> [!IMPORTANT]
> El agente debe capturar esta salida estructurada, analizar el campo `status` y actuar en consecuencia sin crear reportes markdown o de texto en el disco del usuario.

## Best Practices

- **Mantener configuraciones de compilación y linter**: Si el script genera configuraciones temporales, no las borres a menos que el usuario lo solicite. Son necesarias para futuros análisis del entorno.
- **Corregir issues inmediatamente**: Si la salida es `fail`, analiza los problemas devueltos en el campo `issues` de cada herramienta y corrígelos en el código fuente de forma incremental antes de volver a verificar.
