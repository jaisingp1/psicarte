---
name: psicarte-debugging
description: Debugging procedures and diagnostic tools for PsicArte. Use when investigating errors, analyzing issues, tracing bugs, or diagnosing unexpected behavior in the application.
---

# PsicArte Debugging

Systematic debugging procedures for the PsicArte application.

## When to use this skill

- **CRITICAL**: An error, Stack Trace, or Exception is provided in the chat.
- Code is not behaving as expected
- Frontend React component or hooks are throwing errors or warning messages
- Express server route or controller fails or crashes
- Investigating errors or unexpected behavior in the Khipu payment integration
- Cleaning up after testing or development
- Removing deprecated or unused files
- Verifying fixes are complete
- Trigger keywords: debug, error, bug, fix, issue, broken, not working, cleanup, test files, delete, Stack Trace, Exception, TypeError, ReferenceError, compile error, TypeScript error, console log

### MANDATORY RULES

- **Immediate Activation**: If the user provides a code stack trace or an error log, you **MUST** immediately activate this skill before attempting any other code changes. **DO NOT** skip to proposing a fix without explicitly mentioning that you are activating the debugging workflow.
- **Mandatory Acknowledgment**: You must acknowledge the error and state that you are entering "Debugging Mode" following the `psicarte-debugging` protocol.
- **Root Cause Isolation**: Do not propose a fix without first identifying the exact line and file where the error originated.
- **Execution by Objectives**: Follow the strict cycle: 1. Write failing test or establish reproduction, 2. Verify failure, 3. Fix with minimum change, 4. Verify pass.
- **Surgical Fixes**: Touches only what is necessary to fix the bug. No drive-by refactors.
- **Zero Junk Policy**: You MUST delete any temporary test/debug files after the fix is verified.
- **Khipu Reference**: Before diagnosing or proposing changes to any Khipu integration issue, read the complete project reference [api pagos instantaneaos.md](../../../Implementacion%20de%20pago/api%20pagos%20instantaneaos.md) and compare it with the current implementation.

## Debugging Principles

### 1. Reproduce First
**Never fix what you can't reproduce.**

If you can't reproduce the issue:
- Get more details from user
- Check environment differences
- Verify data state
- Ask for screenshots/console output

### 2. Isolate the Problem
**Find the smallest reproduction case.**

- Does it happen with all data or specific data?
- Does it happen on all browsers or specific ones?
- Does it happen at specific times or always?
- What changed recently?

### 3. Check the Obvious First
**Most bugs are simple mistakes.**

Common issues in PsicArte:
- Typos in API endpoints
- Missing database columns
- Undefined variables
- Async/await issues
- CORS errors

### 4. Log Strategically
**Add logs that explain WHY, not just WHAT.**

```javascript
// Bad
console.log('data:', data);

// Good
console.log('Booking conflict check:', {
  providerId,
  date,
  existingBookings: existing.length,
  hasConflict: existing.length > 0
});
```

## Diagnostic Tools

### Browser Console

**Check for:**
- JavaScript errors (red)
- Network failures (failed requests)
- CORS errors
- Undefined references

**How to check:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Check Network tab for failed requests

### Server Console

**Check for:**
- Unhandled errors
- Database query failures
- Missing endpoints (404)
- Validation errors

**Location:** Terminal where `npm start` is running

### Network Tab

**Check for:**
- Failed API calls (status 4xx/5xx)
- Missing responses
- Slow requests
- Incorrect payloads

### Database State

**Check current data:**
```sql
-- Connect to database
sqlite3 database.sqlite

-- List tables
.tables

-- Check specific table
.schema bookings

-- Query data
SELECT * FROM bookings WHERE id = 'specific-id';
```

## Common Issues & Solutions

### Issue: "Cannot read property of undefined"

**Causes:**
- Missing data from API
- Incorrect variable name
- Async data not loaded yet

**Debug steps:**
1. Check if API returns data
2. Check variable names match
3. Check async/await usage
4. Add console.log before error

### Issue: API returns 404

**Causes:**
- Endpoint doesn't exist in server.js
- Typo in URL
- Wrong HTTP method

**Debug steps:**
1. Check server.js for endpoint
2. Verify URL spelling
3. Check HTTP method (GET/POST)
4. Test with curl

### Issue: Database error

**Causes:**
- Schema mismatch
- Invalid SQL syntax
- Missing table/column

**Debug steps:**
1. Check schema.sql
2. Verify table structure
3. Test SQL query directly
4. Check database.js initialization

### Issue: Data not saving

**Causes:**
- Validation failing silently
- Missing required fields
- Database constraint violation

**Debug steps:**
1. Check server console for errors
2. Verify request payload
3. Check database constraints
4. Test with minimal data

### Issue: UI not updating

**Causes:**
- DOM manipulation error
- Event listener not attached
- State not updated
- CSS hiding element

**Debug steps:**
1. Check browser console
2. Verify element exists in DOM
3. Check event binding
4. Inspect CSS rules

## Debugging Procedures

### Procedure 1: Error Investigation

```
1. Get error details:
   - Exact error message
   - Screenshot if possible
   - Steps to reproduce

2. Locate error source:
   - Check browser console
   - Check server console
   - Check network tab

3. Trace the flow:
   - Frontend → API → Database
   - Identify where it fails

4. Identify root cause:
   - Read relevant code
   - Check recent changes
   - Verify assumptions

5. Document findings:
   - What was the error
   - What caused it
   - How to fix it
```

### Procedure 2: Performance Issue

```
1. Identify slow operation:
   - Which action is slow?
   - How slow is it?
   - When did it start?

2. Measure baseline:
   - Time the operation
   - Check network latency
   - Check database queries

3. Identify bottleneck:
   - Is it frontend rendering?
   - Is it API response time?
   - Is it database query time?

4. Optimize:
   - Frontend: reduce DOM manipulation
   - API: optimize query
   - Database: add index if needed
```

### Procedure 3: Data Issue

```
1. Verify data exists:
   - Check database directly
   - Query via API
   - Check seed data

2. Check data integrity:
   - Foreign keys valid?
   - Required fields present?
   - Data types correct?

3. Trace data flow:
   - How was data created?
   - Where is it read?
   - How is it displayed?

4. Fix data:
   - Correct invalid data
   - Update seed if needed
   - Add validation
```

## Debugging Tools

### Quick Commands

```bash
# Start server with logs
npm start

# Test API endpoint
curl http://localhost:3000/api/endpoint

# Check database
sqlite3 database.sqlite "SELECT * FROM table"

# Kill all node processes (Windows)
taskkill /F /IM node.exe

# Check if port is in use
netstat -ano | findstr :3000
```

### Code Inspection

```javascript
// Add temporary debug logging
console.log('DEBUG: variable_name =', variable_name);

// Check function execution
console.log('Function called with:', { param1, param2 });

// Trace API calls
console.log('API request:', { url, method, body });
```

### Database Queries

```sql
-- Check table structure
.schema table_name

-- Count records
SELECT COUNT(*) FROM table_name;

-- Find specific record
SELECT * FROM table_name WHERE column = 'value';

-- Check for duplicates
SELECT column, COUNT(*) FROM table_name GROUP BY column HAVING COUNT(*) > 1;
```

## Decision Tree

```
Is the error in BROWSER CONSOLE?
  → Check frontend code (app.js)
  → Verify API calls
  → Check DOM manipulation

Is the error in SERVER CONSOLE?
  → Check server.js
  → Verify database queries
  → Check request handling

Is the error in NETWORK TAB?
  → Check API endpoint exists
  → Verify URL and method
  → Check request/response

Is the data INCORRECT?
  → Check database directly
  → Verify seed data
  → Trace data flow

Is the UI BROKEN?
  → Check browser console
  → Verify element exists
  → Check CSS rules
```

## Documentation Requirements

When debugging, document:

1. **Problem Statement**
   - What is the expected behavior?
   - What is the actual behavior?
   - When does it happen?

2. **Reproduction Steps**
   - Step-by-step instructions
   - Required data/state
   - Environment details

3. **Root Cause**
   - What code causes the issue?
   - Why does it fail?
   - What assumptions were wrong?

4. **Solution**
   - What was changed?
   - Why does this fix it?
   - Are there side effects?

## Prevention

After fixing a bug:
1. Add error handling to prevent similar issues
2. Add validation if data-related
3. Consider adding console.log for future debugging
4. Document the issue for future reference

**Never just fix and forget - understand why it happened.**
