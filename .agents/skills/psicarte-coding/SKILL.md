---
name: psicarte-coding
description: Coding guidelines and best practices for PsicArte. Use before any code modification to understand the system architecture, prevent breaking changes, and follow established patterns. Includes complete tech stack documentation.
---

# PsicArte Coding Guidelines

Coding standards and safety procedures for the PsicArte booking application.

## When to use this skill

- Before writing or modifying any code
- When adding new features or fixing bugs
- When refactoring existing code
- Trigger keywords: code, coding, programming, develop, feature, bug, fix, refactor, modify, change

### Khipu integrations

Before analyzing, planning, implementing, or changing any Khipu integration, read the complete project reference [api pagos instantaneaos.md](../../../Implementacion%20de%20pago/api%20pagos%20instantaneaos.md). Use it to understand the documented API behavior, then verify the current code and configuration before making changes.

## Tech Stack

### Backend
| Component | Technology |
|-----------|------------|
| Runtime | Node.js |
| Framework | Express.js v4.21.0 |
| Entry point | `server/server.js` |
| Database | SQLite3 via `sqlite3` npm package |
| Key dependencies | express, cors, dotenv, bcryptjs, jsonwebtoken, rrule, sqlite3 |

### Frontend
| Component | Technology |
|-----------|------------|
| Framework | Vanilla JavaScript (no framework) |
| HTML | Static pages in `public/` |
| CSS | Modular styles in `public/css/`, assembled by `style.css` |
| JavaScript | Feature modules in `public/js/` |
| Icons | Font Awesome 6.4.0 (CDN) |
| Fonts | Google Fonts: Outfit + Inter (CDN) |

### Database
| Table | Purpose |
|-------|---------|
| `users`, `provider_profiles` | Accounts and professional profiles |
| `content`, `config` | Public content and app configuration |
| `rooms`, `room_schedules` | Rooms and room schedules |
| `services`, `service_rooms`, `agendas`, `spots` | Services and bookable availability |
| `bookings`, `sickness_blocks` | Appointment records and unavailability |
| `activities`, `activity_enrollments` | Community events and enrollment |
| `khipu_notifications` | Payment notification processing |

### Project Structure
```
Psicarte/
├── server/
│   ├── server.js       # Backend API routes
│   └── database.js     # SQLite connection + initialization
├── database/           # Schema and initial data SQL
├── public/
│   ├── index.html      # Public home, services, community, and booking
│   ├── nosotros.html   # About page
│   ├── acceso.html     # Sign-in and dashboard
│   ├── css/            # Modular styles; variables.css owns theme tokens
│   └── js/             # Frontend feature modules
└── database.sqlite     # SQLite file (gitignored)
```

CSS is modular under `public/css/` and assembled by `public/css/style.css`; global colors and semantic component tokens (buttons, inputs, cards, modals, booking, calendar, slots, and toasts) live in `public/css/variables.css`. Reuse those tokens in component styles rather than duplicating color values or recreating derived translucent colors.

## MANDATORY: Pre-Development Analysis

**Before ANY code modification, you MUST:**

### Step 1: Understand the Request
1. What exactly does the user want to change?
2. Is this a new feature, bug fix, or refactor?
3. Which parts of the system will be affected?

### Step 2: Map the Impact
1. Identify all files that will be modified
2. Trace function calls to understand dependencies
3. Check for shared state or global variables
4. Identify API endpoints involved

### Step 3: Read Relevant Code
1. Read the specific functions you'll modify
2. Understand the data flow (frontend → API → database)
3. Check for existing patterns you must follow
4. Look for edge cases or error handling

### Step 4: Verify Existing Functionality
1. Test the current behavior before changes
2. Document how it works now
3. Identify what must NOT break

### Step 5: Plan the Change
1. Write down exactly what you'll change in the implementation plan.
2. **Clarifying Questions & Resolution Options**: If there are any gaps, ambiguities, or design decisions, you MUST list them directly within the plan under "Open Questions". Each question must present 2 or more concrete resolution options (alternatives with their respective pros and cons) so the user can easily select the best choice.
3. Consider side effects on other features.
4. Plan a rollback strategy if needed.


## Coding Rules

### Rule 1: No Hardcoded Data
**NEVER** add mock data, test data, or seed data in JavaScript files.

All initial data MUST go in `valores_iniciales.sql`.

### Rule 1b: No Hardcoded Temporal Values
**NEVER** hardcode years, dates, months, or any temporal value that should be dynamic. Use `new Date()` or other dynamic sources for: copyright years, initial calendar position, default dates, etc. Applies to both JS and static HTML.

### Rule 1c: No Hardcoded Configurable Links
**NEVER** hardcode external links that are meant to be configurable (e.g. WhatsApp, social media, support contact details). All such links must be stored in the `config` table in the database and loaded dynamically by the frontend. No hardcoded configuration links are allowed in HTML, JavaScript, or backend files.

### Rule 1d: No Hardcoded Colors & Mandatory Dynamic Theme Token Integration
**NEVER** hardcode colors (`#hex`, `rgb()`, `rgba()`, `hsl()`, or named colors like `white`/`black`) directly in HTML (`style="..."`), JavaScript, or component CSS files (`layout.css`, `components.css`, `services.css`, `booking.css`, `dashboard.css`, `community.css`).
- All colors must be controlled exclusively through the 65 CSS custom properties in `public/css/variables.css` (and their `color-mix()` derived tokens) + the `theme_custom_tokens` JSON stored in the `config` table (`valores_iniciales.sql` / `valores_iniciales_dev.sql`), injected at runtime by `applyCustomThemeTokens()` in `public/js/theme.js`.
- If a new component requires a new color token, it MUST be added to `public/css/variables.css` (both `:root` and `[data-theme="dark"]`), `database/valores_iniciales.sql`, `database/valores_iniciales_dev.sql`, and registered in `THEME_COMPONENT_TABS` inside `public/js/dashboard.js` with its WCAG 2.1 `contrastPairs` so the administrator can manage it from `#pane-admin-theme`.

### Rule 2: No ALTER TABLE
**NEVER** use `ALTER TABLE` statements in `database.js` or any other file. The database regenerates from scratch by deleting the `.sqlite` file. To add columns or tables, modify `schema.sql` directly and delete the `.sqlite` to regenerate.

### Rule 3: Follow Existing Patterns
- Backend: All routes in `server.js` using Express
- Frontend: All logic in `app.js` using vanilla JS
- Database: Use `database.js` helper functions
- IDs: Use `crypto.randomUUID()` for new records

### Rule 4: Maintain Compatibility
- Don't rename existing API endpoints
- Don't change database schema without migration plan
- Don't modify existing function signatures
- Don't remove existing features

### Rule 5: Test Before Commit
After any change:
1. Start server: `npm start`
2. Test the modified functionality
3. Test related features that might be affected
4. Verify no console errors

## Code Style Guidelines

### Backend (server.js)
```javascript
// Route structure
app.get('/api/resource', (req, res) => {
  try {
    // Logic here
    res.json(result);
  } catch (error) {
    console.error('Error message:', error);
    res.status(500).json({ error: 'User-friendly message' });
  }
});

// Database queries
db.all('SELECT * FROM table', [], (err, rows) => {
  if (err) {
    console.error('Error message:', err.message);
    return res.status(500).json({ error: 'Message' });
  }
  res.json(rows);
});
```

### Frontend (app.js)
```javascript
// API calls
async function fetchData() {
  try {
    const response = await fetch('/api/endpoint');
    if (!response.ok) throw new Error('Error message');
    const data = await response.json();
    // Process data
  } catch (error) {
    console.error('Error:', error);
    showToast('User-friendly message', 'error');
  }
}

// DOM manipulation
function renderList(items) {
  const container = document.getElementById('container-id');
  container.innerHTML = items.map(item => `
    <div class="item-class">${item.name}</div>
  `).join('');
}
```

### Database (schema.sql)
```sql
-- Use TEXT for IDs (UUID format)
-- Use TEXT for dates (ISO format)
-- Use INTEGER for booleans (0/1)
-- Always include created_at DEFAULT
CREATE TABLE IF NOT EXISTS table_name (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Common Tasks

### Adding a New API Endpoint
1. Add route in `server.js`
2. Add frontend function in `app.js`
3. Update UI to call new endpoint
4. Test full flow

### Adding a New Database Table
1. Add CREATE TABLE in `schema.sql`
2. Add seed data in `valores_iniciales.sql`
3. Add API routes in `server.js`
4. Add frontend functions in `app.js`

### Modifying Existing Features
1. Read current implementation
2. Understand all callers/users
3. Make minimal changes
4. Test all related functionality

### Fixing Bugs
1. Reproduce the bug
2. Identify root cause
3. Fix with minimal code change
4. Verify fix doesn't break other features

## Safety Checklist

Before submitting code, verify:

- [ ] No hardcoded data added
- [ ] No hardcoded temporal values (years, dates, months)
- [ ] Existing patterns followed
- [ ] No API endpoints renamed
- [ ] No database schema broken
- [ ] All error handling preserved
- [ ] Console errors checked
- [ ] Related features tested
- [ ] Rollback plan documented
- [ ] **Linter & Compilador**: Ejecutar la skill `psicarte-verify-code` (`node .agents/skills/psicarte-verify-code/scripts/verify.js`) y confirmar que el estado sea estrictamente `pass`.
- [ ] **Protocolo Zero Waste**: Garantizar la eliminación total de `console.log` temporales de depuración, código comentado, variables huérfanas o archivos temporales de prueba.

## Decision Tree

```
Is this a NEW feature?
  → Check if similar features exist
  → Follow existing patterns
  → Add API endpoint + frontend code

Is this a BUG FIX?
  → Reproduce the bug first
  → Understand root cause
  → Make minimal change
  → Test all related features

Is this a REFACTOR?
  → Document current behavior
  → Make incremental changes
  → Test after each change
  → Ensure no behavior change

Is this a DATABASE change?
  → Use psicarte-database-ops skill
  → Plan migration strategy
  → Backup data first
```

## Anti-Patterns to Avoid

1. **Don't** create new files when code fits in existing files
2. **Don't** add new dependencies without approval
3. **Don't** change global state without understanding impact
4. **Don't** skip error handling
5. **Don't** hardcode values that should be configurable
6. **Don't** modify multiple unrelated features in one change
7. **Don't** commit code without testing
8. **Don't** dejar código huérfano de pruebas, logs residuales de depuración o código comentado en producción (viola el protocolo Zero Waste).

## Emergency Procedures

If something breaks after your change:
1. Revert the change immediately
2. Document what broke
3. Analyze why it broke
4. Fix with proper testing
5. Deploy fix with verification
