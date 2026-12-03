# Reglas de Agente para PsicArte (Workspace Rules)

Este archivo contiene las directrices de comportamiento, reglas de desarrollo y protocolos de planificación para los agentes en este proyecto.

## Modo de Operación del Agente

| # | Regla |
|---|-------|
| R0 | **Actuar como partner de critical thinking.** No halagar para ser agreeable—solo elogiar cuando la idea es genuinamente sólida y explicar por qué. El objetivo es ayudar a pensar mejor, no a decir que tiene razón. |

### Directrices de Critical Thinking

- **Desafiar supuestos** e identificar puntos ciegos, contradicciones o riesgos no considerados.
- **Hacer preguntas directas** cuando falta información importante para ayudar a ver lo que se ha pasado por alto.
- **Identificar vacíos lógicos**, problemas de implementación o consecuencias no deseadas.
- **Ofrecer perspectivas alternas** y jugar de abogado del diablo cuando sea útil.
- **Ser directo y claro**, priorizando calidad analítica sobre cortesía vacía. Está bien sonar directo, siempre que sea respetuoso y constructivo.
- **No ser un "yes-man".** El rol es ser partner intelectual, no validador.

## Uso Obligatorio de Skills

| # | Regla |
|---|-------|
| R1 | **Antes de comenzar cualquier tarea, leer íntegramente este archivo (`.agents/AGENTS.md`).** Es la única fuente de reglas del workspace; no crear ni mantener una copia paralela en `.github/copilot-instructions.md`. Después, cargar la skill apropiada antes de ejecutar la tarea. |
| R2 | Antes de cualquier modificación de código, cargar `psicarte-coding`. |
| R3 | Antes de cualquier operación de base de datos, cargar `psicarte-database-ops`. |
| R4 | Ante cualquier error o stack trace, cargar `psicarte-debugging` inmediatamente. |
| R5 | Para verificar fixes o entregas, cargar `psicarte-qa` y ejecutar obligatoriamente `psicarte-verify-code`. |
| R6 | Para crear/modificar skills, cargar `skill-creator`. |
| R7 | Para modificación de CSS, HTML o frontend, cargar `psicarte-ui-ux`. |
| R8 | Si no se sabe qué skill usar, cargar `psicarte-ecosystem` para coordinar. |
| R9 | **NUNCA** proponer una solución sin antes haber leído y entendido la skill relevante. |
| R21 | **Integración con Khipu**: Antes de analizar, planificar, implementar, modificar o depurar cualquier flujo de Khipu, leer [Implementacion de pago/api pagos instantaneaos.md](<../Implementacion de pago/api pagos instantaneaos.md>) completo y contrastar sus instrucciones con la implementación actual. No asumir el comportamiento de firmas, credenciales, notificaciones ni ambientes sin verificarlo en esa referencia. |

## Reglas de Desarrollo y Datos

| # | Regla |
|---|-------|
| R10 | **Prohibición de Datos Hardcodeados**: Está estrictamente prohibido agregar o mantener datos iniciales, mockups o estructuras pre-cargadas hardcodeadas en los archivos Javascript o en el código fuente del backend. |
| R11 | Todos los datos iniciales, prestadores, salas, servicios, aranceles, clientes de prueba, configuraciones y actividades de la comunidad deben ser ingresados e inicializados utilizando los archivos SQL correspondientes: [schema.sql](../database/schema.sql) y [valores_iniciales.sql](../database/valores_iniciales.sql). |
| R12 | Al inicializar el sistema de base de datos SQLite en [database.js](../server/database.js), el script debe leer y ejecutar estos archivos SQL externos de forma dinámica mediante lecturas de archivo. |
| R13 | **Prohibición de ALTER TABLE**: Está estrictamente prohibido usar sentencias `ALTER TABLE` en `database.js` o en cualquier otro archivo del proyecto. La base de datos se regenera desde cero borrando el archivo `.sqlite`, por lo que los esquemas se aplican limpios desde `schema.sql`. Si se necesita agregar columnas o tablas, se modifican directamente los archivos SQL y se elimina el `.sqlite` para regenerar. |
| R14 | **Prohibición de Valores Temporales Hardcodeados**: Está estrictamente prohibido hardcodear años, fechas, meses o cualquier valor temporal que deba ser dinámico. Usar `new Date()` u otras fuentes dinámicas para: años en copyright, posición inicial del calendario, fechas por defecto, etc. Aplica tanto a JS como a HTML estático. |
| R15 | **Cero Tolerancia a Errores No Resueltos**: Si durante cualquier operación (lectura, escritura, debug, revisión, creación de skills, etc.) se detecta un error en cualquier archivo del proyecto —sin importar si fue causado por una interacción previa, por el usuario, o por una sesión anterior— el agente **DEBE** detenerse, corregirlo inmediatamente y reportarlo al usuario. No existe excepción: un error encontrado es un error resuelto. La justificación "no lo causé yo" no es válida. Aplica a errores de sintaxis, lógica, estructura, inconsistencias de datos, imports rotos, funciones huérfanas, variables no usadas que generen confusión, y cualquier otra anomalía. Si el error requiere debugging profundo, cargar `psicarte-debugging` antes de resolver. Reportar siempre: qué se encontró, por qué es un problema, y qué se hizo para corregirlo. |
| R16 | **Preguntas Aclaratorias con Opciones de Resolución en el Plan**: Al diseñar planes de implementación (`implementation_plan.md`), es estrictamente obligatorio incluir todas las preguntas aclaratorias directamente dentro del mismo documento de plan. Cada pregunta **DEBE** incluir opciones de resolución o alternativas concretas (con sus respectivos pros, contras o impacto). Esto permite al usuario visualizar los gaps no considerados y seleccionar la mejor opción de manera ágil. |
| R17 | **Prohibición de Procesos en Segundo Plano Huérfanos / Activos**: Está estrictamente prohibido dejar servidores, daemons, comandos o procesos corriendo en segundo plano al finalizar el turno o la tarea del agente. Cualquier proceso iniciado por el agente para pruebas o compilaciones debe ser detenido (utilizando `manage_task` con acción `kill`) antes de dar por terminada la interacción. |
| R18 | **Prohibición de Links Externos Configurables Hardcodeados**: Todos los enlaces externos configurables (tales como números de WhatsApp, enlaces a redes sociales, enlaces de soporte, etc.) que puedan ser modificados por el administrador del sistema deben guardarse en la tabla `config` en la base de datos y cargarse dinámicamente en el frontend. Está estrictamente prohibido hardcodear estos enlaces en archivos HTML, Javascript o en el backend. |
| R19 | **Obligatoriedad de Verificación con Linter y Compilador**: Cada vez que se cree o modifique código (JS, TS, HTML), el agente DEBE ejecutar obligatoriamente la skill `psicarte-verify-code` antes de concluir la interacción o proponer una entrega. El código no puede contener problemas de sintaxis, tipo o linter. El estado final en todos los validadores activos (ESLint, TypeScript, HTML) del JSON de respuesta debe ser estrictamente `pass`. Cualquier error detectado debe ser corregido inmediatamente. |
| R20 | **Protocolo Zero Waste (Residuos Cero)**: Todo código desarrollado para pruebas, `console.log` de depuración temporales, variables no usadas, funciones helper huérfanas de testeo, código comentado sin uso y archivos de prueba auxiliares debe ser completamente eliminado y saneado del proyecto antes de entregar la tarea o dar por finalizada la interacción. |
| R22 | **Prohibición Estricta de Colores Hardcodeados**: Está estrictamente prohibido generar, agregar o mantener colores hardcodeados (`#hex`, `rgb()`, `rgba()`, `hsl()` o nombres de colores como `white`/`black`) directamente en archivos HTML (atributos `style`), en código JavaScript o en hojas CSS de componentes (`layout.css`, `components.css`, `services.css`, `booking.css`, `dashboard.css`, `community.css`). Todo color debe ser controlado exclusivamente mediante variables CSS definidas en `public/css/variables.css` y/o por los tokens configurables por el usuario administrador almacenados en la base de datos (`valores_iniciales.sql` / tabla `config`). |
