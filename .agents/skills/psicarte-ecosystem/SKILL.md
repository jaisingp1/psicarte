---
name: psicarte-ecosystem
description: Central coordinator for all PsicArte skills. Routes tasks to the appropriate skill based on task type. Use when unsure which skill to apply, when asked about available skills, or when a task spans multiple skill areas.
---

# PsicArte Ecosystem Coordinator

Central brain that manages and coordinates all skills in the PsicArte project. Routes tasks to the appropriate skill based on task analysis.

## When to use this skill

- When unsure which skill to use for a task
- When asked "what skills are available?"
- When a task spans multiple skill areas
- When you need to coordinate multiple skills for a complex task
- Trigger keywords: ecosystem, coordinator, skills, available, which skill, route

## Available Skills

| Skill | Purpose | When to Use |
|-------|---------|-------------|
| `psicarte-coding` | Coding guidelines & best practices | Before any code modification |
| `psicarte-database-ops` | SQLite database management | Schema changes, queries, data operations |
| `psicarte-debugging` | Error investigation & debugging | When errors/stack traces occur |
| `psicarte-qa` | Quality assurance & verification | Testing fixes, validating delivery |
| `psicarte-ui-ux` | UI/UX, accessibility, and approved PsicArte brand palette | Frontend/CSS/HTML modifications and theme changes |
| `skill-creator` | Create/modify skills | New skill creation, skill optimization |
| `psicarte-verify-code` | Verify TypeScript, JavaScript, and HTML syntax/types | Before quality assurance (QA) or after coding |
| `psicarte-ecosystem` | This coordinator | Skill routing, ecosystem overview |

## How to use it

### Step 1: Analyze the Task

Read the user's request and identify:
1. **Primary domain**: What area does this task belong to?
2. **Complexity**: Is it a single-skill or multi-skill task?
3. **Keywords**: Match against skill trigger keywords

### Step 2: Route to Appropriate Skill

Use the decision tree below to select the right skill.

### Step 3: Execute and Coordinate

1. Load the selected skill using `skill({ name: "skill-name" })`
2. Follow the skill's instructions
3. If the task requires multiple skills, coordinate them sequentially

## Decision Tree

```
Is there an ERROR, STACK TRACE, or EXCEPTION?
  → Use: psicarte-debugging (IMMEDIATE activation)

Is the task about DATABASE operations (queries, schema, data)?
  → Use: psicarte-database-ops

Is the task about CREATING or MODIFYING a skill?
  → Use: skill-creator

Is the task about CSS, HTML, or FRONTEND styling?
  → Use: psicarte-ui-ux (MANDATORY for UI work)

Is the task about WRITING or MODIFYING code?
  → Use: psicarte-coding (MANDATORY first step)

Is the task about VERIFYING or TESTING a fix?
  → Use: psicarte-qa

Is the task about CHECKING or LINTING code (JS, TS, HTML)?
  → Use: psicarte-verify-code

Is the task about COORDINATING multiple skills?
  → Use: psicarte-ecosystem (this skill)

Is the task UNCLEAR or spans multiple areas?
  → Use: psicarte-ecosystem to analyze and route
```

## Coordination Rules

### Single Skill Tasks
1. Identify the primary skill needed
2. Load that skill
3. Execute according to its instructions

### Multi-Skill Tasks
1. Break down the task into subtasks
2. Identify which skill handles each subtask
3. Execute skills in logical order:
   - Database changes first (if any)
   - Skill modifications second (if any)
   - Final coordination/verification last

### Fallback Behavior
If no skill matches the task:
1. Explain what skills are available
2. Ask for clarification on what the user wants to accomplish
3. Suggest creating a new skill if the task is recurring

## Best Practices

- Always check this ecosystem first when unsure
- Don't load skills unnecessarily - only load when needed
- Coordinate, don't duplicate - use existing skills rather than reimplementing
- When in doubt, ask the user to clarify their goal

## Examples

### Example 1: Database Query
User: "How do I add a new column to the appointments table?"
→ Route: `psicarte-database-ops`
→ Action: Load psicarte-database-ops skill, follow schema modification procedures

### Example 2: Create New Skill
User: "I need a skill for generating reports"
→ Route: `skill-creator`
→ Action: Load skill-creator skill, follow skill creation process

### Example 3: Unclear Task
User: "Help me improve the system"
→ Route: `psicarte-ecosystem`
→ Action: Analyze what "improve" means, identify relevant skills, route accordingly

### Example 4: Code Modification
User: "Add a new field to the provider form"
→ Route: `psicarte-coding` first
→ Action:
  1. Load psicarte-coding to understand system architecture
  2. Map impact (server.js, app.js, database schema)
  3. Follow safety checklist before coding

### Example 5: Error Reported
User: "TypeError: Cannot read property 'id' of undefined at server.js:145"
→ Route: `psicarte-debugging` (IMMEDIATE)
→ Action:
  1. Enter Debugging Mode
  2. Isolate root cause at server.js:145
  3. Fix with minimum change
  4. Use psicarte-qa to verify fix

### Example 6: Verify Fix
User: "Test that the booking bug is fixed"
→ Route: `psicarte-qa`
→ Action:
  1. Follow Test-Fail-Fix-Pass cycle
  2. Document reproduction steps
  3. Verify fix works
  4. Check for regressions

### Example 7: UI Modification
User: "Add a new button to the booking form"
→ Route: `psicarte-ui-ux` + `psicarte-coding`
→ Action:
  1. Load psicarte-ui-ux for component patterns
  2. Load psicarte-coding for implementation
  3. Use existing button classes (.btn-primary)
  4. Ensure WCAG contrast compliance
  5. Test responsive design

### Example 8: Multi-Skill Task
User: "Create a skill that queries the database and generates a report"
→ Route: Coordinate `psicarte-database-ops` + `skill-creator`
→ Action:
  1. Use psicarte-database-ops to understand data structure
  2. Use skill-creator to build the new skill
  3. Register in ecosystem

### Example 9: Verify Code Syntax
User: "Check if the recent changes introduce any syntax or lint errors"
→ Route: `psicarte-verify-code`
→ Action:
  1. Load psicarte-verify-code skill
  2. Run the integrated verify.js script
  3. Parse the output JSON to check for "status": "pass"

## Ecosystem Health Checks

Periodically verify:
- All skills are properly structured (SKILL.md exists)
- **ALL skills are registered in this file** (critical)
- No duplicate skill responsibilities
- Skills are up to date with project needs
- Decision tree covers all registered skills
- Examples exist for each skill

**Red flag**: If a skill folder exists in `.agents/skills/` but is NOT in this table, it's a registration failure. Fix immediately.

## MANDATORY: Registration Rule

**EVERY new skill MUST be registered in this ecosystem file.**

This is not optional. If a skill exists but is not registered here:
- The coordinator cannot route to it
- Other skills cannot reference it
- The ecosystem becomes incomplete

## Naming Convention

**All new skills MUST follow this naming pattern:**
```
psicarte-NOMBRE
```

Examples:
- `psicarte-reports`
- `psicarte-auth`
- `psicarte-api`

This ensures consistency across the ecosystem and makes skills easily identifiable as part of PsicArte.

## Adding New Skills

When a new skill is created, you MUST complete ALL these steps:

### Step 1: Create the skill folder
```
.agents/skills/psicarte-NOMBRE/SKILL.md
```

### Step 2: Register in this ecosystem (MANDATORY)

Update the following sections in this file:

1. **Available Skills table** - Add new row:
```markdown
| `psicarte-NOMBRE` | Purpose description | When to use |
```

2. **Decision Tree** - Add routing rule if needed

3. **Examples** - Add usage example

### Step 3: Verify registration
- [ ] Skill appears in "Available Skills" table
- [ ] Decision tree includes routing logic
- [ ] At least one example exists
- [ ] No overlap with existing skills

### Step 4: Test routing
- Load this ecosystem skill
- Verify the new skill can be reached via decision tree
- Confirm description triggers correctly