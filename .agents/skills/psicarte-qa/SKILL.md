---
name: psicarte-qa
description: Quality Assurance and verification procedures for PsicArte. Use when verifying fixes, testing features, validating deployments, or ensuring code quality. Enforces strict testing protocols and delivery standards.
---

# PsicArte QA

Quality Assurance and verification procedures for the PsicArte application.

## When to use this skill

- Verifying a bug fix
- Testing new features before delivery
- Validating code changes
- Ensuring application stability
- Trigger keywords: QA, testing, verify, validation, quality, check, test

## Core Principles

### 1. Execution by Objectives

When verifying a fix, ensure the agent followed the **"Test-Fail-Fix-Pass"** cycle.

**No verification is valid without a reproducing test.**

Verification options for PsicArte:
- Manual test steps with expected vs actual results
- API endpoint testing via curl or browser
- Database state verification before/after

```
REQUIRED verification cycle:
1. FAIL: Reproduce the bug (document steps)
2. FIX: Apply the code change
3. PASS: Verify the fix works (same steps)
4. REGRESS: Verify related features still work
```

### 2. Never "Guess" Success

**If you didn't see it work, it doesn't work.**

**NO GHOST CHECKING:**
- Never check off "No console errors" if running headless
- Never assume frontend works without visual verification
- Never claim "tested" without documented evidence

**If you lack browser access, you MUST EXPLICITLY ask the user to verify:**
- Browser console for errors
- Visual rendering of the UI
- Interactive elements functioning

```
REQUIRED evidence:
- Screenshot or explicit console output
- User confirmation for visual/interactive tests
- Documented test steps with expected vs actual
```

### 3. Database Bootstrapping

Always verify that the application can bootstrap from zero.

**Before delivering any change:**
```bash
# Delete database
rm database.sqlite

# Restart server (triggers re-seed)
npm start

# Verify seed data loaded
curl http://localhost:3000/api/content
```

If bootstrap fails → DO NOT DELIVER. Fix seed data first.

### 4. Clean Delivery

The app must start without errors and the specifically modified flow must be perfect.

**Delivery checklist:**
- [ ] `npm start` runs without errors
- [ ] Server responds on port 3000
- [ ] Modified flow works end-to-end
- [ ] No console errors in browser
- [ ] No unhandled promise rejections
- [ ] Database queries execute successfully
- [ ] **Linter & Compilador**: `node .agents/skills/psicarte-verify-code/scripts/verify.js` devuelve estado `"pass"`.
- [ ] **Zero Waste**: Ningún residuo de código de pruebas o logs temporales de depuración quedó en el workspace.

### 5. Database Strictness

SQLite queries must be valid SQL. Always verify:
- Query syntax is ANSI SQL compatible
- Column names match schema
- Data types match expectations
- NULL handling is correct

```
Before delivering database changes:
1. Verify schema.sql matches queries
2. Test with actual data from valores_iniciales.sql
3. Check for SQL errors in server console
```

### 6. Background Process Cleanup

After any verification involving background processes, **MUST explicitly terminate** them.

```bash
# After testing, always kill the server
# Windows:
taskkill /F /IM node.exe

# Or find and kill by port:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Background processes must NEVER be left running when task is complete.**

### 7. Test Asset Cleanup

Before validating for production, verify cleanup:

**Check for and remove:**
- [ ] Temporary test files
- [ ] Debug console.logs (unless intentional)
- [ ] Mock data in code (should be in SQL files)
- [ ] Test user accounts or sessions
- [ ] Hardcoded credentials

**PsicArte specific:**
- No mock data in `server.js` or `app.js`
- All test data in `valores_iniciales.sql`
- No hardcoded admin passwords (use environment vars in future)

## Verification Procedures

### Bug Fix Verification

```
1. Document original bug:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshot/error if available

2. Apply fix

3. Verify fix:
   - Same steps as original bug
   - Expected behavior now occurs
   - No new errors introduced

4. Regression test:
   - Related features still work
   - No console errors
   - API endpoints respond correctly
```

### Feature Verification

```
1. Understand requirements:
   - What should it do?
   - What are the acceptance criteria?
   - What are edge cases?

2. Test happy path:
   - Normal user flow works
   - Data saves correctly
   - UI updates properly

3. Test edge cases:
   - Empty states
   - Invalid input
   - Error scenarios

4. Test integration:
   - Works with existing features
   - No conflicts with other modules
```

### API Endpoint Verification

```bash
# Test GET endpoint
curl http://localhost:3000/api/providers

# Test POST endpoint
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"serviceId":"test","date":"2026-01-01"}'

# Verify response
# - Status code: 200/201 for success
# - Body contains expected data
# - No server errors in console
```

### Database Verification

```sql
-- Verify data exists
SELECT COUNT(*) FROM bookings;

-- Verify schema
.schema bookings

-- Check for orphaned records
SELECT * FROM bookings
WHERE serviceId NOT IN (SELECT id FROM services);
```

## Quality Gates

### Gate 1: Code Review
- [ ] Follows existing patterns
- [ ] No hardcoded data
- [ ] No hardcoded colors (`#hex`, `rgb()`, `rgba()`, `hsl()`, `white`/`black`) in HTML, JS, or component CSS files (`layout.css`, `components.css`, `services.css`, `booking.css`, `dashboard.css`, `community.css`). All colors must come from `public/css/variables.css` and `theme_custom_tokens` in SQLite `config` (managed via `#pane-admin-theme` in `acceso.html` / `dashboard.js` and injected by `theme.js`).
- [ ] Error handling present
- [ ] No console.logs (unless intentional)
- [ ] **Verificación de código limpia** con la skill `psicarte-verify-code` (estado general `pass`).

### Gate 2: Functionality
- [ ] Feature works as specified
- [ ] Edge cases handled
- [ ] No regressions

### Gate 3: Database
- [ ] Schema changes backward compatible
- [ ] Seed data works
- [ ] Queries are efficient

### Gate 4: Cleanup
- [ ] No background processes running
- [ ] No test artifacts left
- [ ] No debug code shipped
- [ ] **Protocolo Zero Waste cumplido**: Sin variables no usadas, código comentado, funciones huérfanas o archivos temporales de prueba.

## Decision Tree

```
Is this a BUG FIX verification?
  → Follow "Bug Fix Verification" procedure
  → Verify original bug is fixed
  → Test related features

Is this a FEATURE verification?
  → Follow "Feature Verification" procedure
  → Test happy path + edge cases
  → Verify integration

Is this a DEPLOYMENT validation?
  → Run full bootstrap test
  → Verify all critical paths
  → Check for cleanup issues

Is this a CODE REVIEW?
  → Follow "Quality Gates"
  → Check patterns and conventions
  → Verify no hardcoded data
```

## Failure Procedures

If verification fails:
1. Document exactly what failed
2. Take screenshot/copy error if possible
3. Do NOT mark as passed
4. Return to developer with clear failure details
5. Wait for re-verification request

**NEVER:**
- Skip a failing test
- Assume it will work in production
- Mark as passed without evidence
- Leave background processes running
