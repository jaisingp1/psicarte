const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Estructura de respuesta por defecto
const response = {
  status: "pass",
  packageManager: "npm",
  installed: [],
  createdConfigFiles: [],
  eslint: {
    status: "skipped",
    errors: 0,
    warnings: 0,
    fixed: 0,
    issues: []
  },
  typescript: {
    status: "skipped",
    errors: 0,
    issues: []
  },
  html: {
    status: "skipped",
    errors: 0,
    issues: []
  },
  summary: "",
  nextAction: "none"
};

// Función auxiliar para ejecutar comandos de forma segura capturando stdout
function runCommand(cmd, options = {}) {
  try {
    return execSync(cmd, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      ...options
    });
  } catch (error) {
    return error.stdout || '';
  }
}

// Función auxiliar para verificar si un comando existe en el PATH
function commandExists(cmd) {
  try {
    const checkCmd = process.platform === 'win32' ? `where ${cmd}` : `which ${cmd}`;
    execSync(checkCmd, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

try {
  const rootDir = process.cwd();
  const args = process.argv.slice(2);
  const isTargeted = args.length > 0;

  // 1. Detectar package manager
  if (fs.existsSync(path.join(rootDir, 'pnpm-lock.yaml'))) {
    response.packageManager = "pnpm";
  } else if (fs.existsSync(path.join(rootDir, 'yarn.lock'))) {
    response.packageManager = "yarn";
  } else if (fs.existsSync(path.join(rootDir, 'package-lock.json'))) {
    response.packageManager = "npm";
  } else {
    response.packageManager = "npm"; // fallback
  }

  // 2. Verificar/Crear package.json
  const packageJsonPath = path.join(rootDir, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    runCommand('npm init -y');
    response.createdConfigFiles.push('package.json');
  }

  // Leer package.json para verificar dependencias
  let packageJson = {};
  try {
    packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  } catch (e) {
    throw new Error(`No se pudo parsear package.json: ${e.message}`, { cause: e });
  }

  const devDeps = packageJson.devDependencies || {};
  const deps = packageJson.dependencies || {};
  const allDeps = { ...deps, ...devDeps };

  const requiredDeps = [
    'eslint',
    '@eslint/js',
    'typescript-eslint',
    'eslint-plugin-html',
    'html-validate',
    'typescript',
    'globals'
  ];

  const missingDeps = requiredDeps.filter(dep => !allDeps[dep]);

  // 3. Instalar dependencias faltantes
  if (missingDeps.length > 0) {
    let installCmd = '';
    if (response.packageManager === 'pnpm') {
      installCmd = `pnpm add -D ${missingDeps.join(' ')}`;
    } else if (response.packageManager === 'yarn') {
      installCmd = `yarn add -D ${missingDeps.join(' ')}`;
    } else {
      installCmd = `npm install -D ${missingDeps.join(' ')}`;
    }

    try {
      execSync(installCmd, { stdio: ['ignore', 'ignore', 'pipe'] });
      response.installed.push(...missingDeps);
    } catch (installError) {
      throw new Error(`Fallo al instalar dependencias (${missingDeps.join(', ')}): ${installError.stderr || installError.message}`, { cause: installError });
    }
  }

  // 4. Crear archivos de configuración si faltan
  // ESLint
  const eslintConfigFiles = [
    'eslint.config.js',
    'eslint.config.mjs',
    'eslint.config.cjs',
    '.eslintrc.js',
    '.eslintrc.json',
    '.eslintrc.yml',
    '.eslintrc.yaml',
    '.eslintrc'
  ];
  const hasEslintConfig = eslintConfigFiles.some(file => fs.existsSync(path.join(rootDir, file)));

  if (!hasEslintConfig) {
    const eslintConfigContent = `import js from "@eslint/js";
import tseslint from "typescript-eslint";
import html from "eslint-plugin-html";
import globals from "globals";

export default [
  {
    ignores: ["node_modules/**", "dist/**", "build/**", ".git/**", "database.sqlite"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser
      }
    }
  },
  {
    files: ["**/*.js", "**/*.mjs", "**/*.cjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-unused-vars": "off"
    }
  },
  {
    files: ["public/**/*.js", "public/**/*.html"],
    rules: {
      "no-undef": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "off"
    }
  },
  {
    files: ["**/*.html"],
    plugins: {
      html
    },
    settings: {
      "html/html-extensions": [".html"]
    }
  }
];
`;
    fs.writeFileSync(path.join(rootDir, 'eslint.config.mjs'), eslintConfigContent, 'utf8');
    response.createdConfigFiles.push('eslint.config.mjs');
  }

  // html-validate
  const htmlValidateConfigFiles = [
    '.htmlvalidate.json',
    '.htmlvalidate.js',
    '.htmlvalidate.cjs',
    'htmlvalidate.config.js'
  ];
  const hasHtmlValidateConfig = htmlValidateConfigFiles.some(file => fs.existsSync(path.join(rootDir, file)));

  if (!hasHtmlValidateConfig) {
    const htmlValidateConfigContent = `{
  "extends": ["html-validate:recommended"],
  "rules": {
    "trailing-slash": "off"
  }
}
`;
    fs.writeFileSync(path.join(rootDir, '.htmlvalidate.json'), htmlValidateConfigContent, 'utf8');
    response.createdConfigFiles.push('.htmlvalidate.json');
  }

  // 5. Ejecutar ESLint
  const eslintExtensions = ['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.html'];
  const eslintFiles = isTargeted ? args.filter(file => eslintExtensions.includes(path.extname(file))) : [];

  let eslintOutput = '';
  if (isTargeted && eslintFiles.length === 0) {
    response.eslint.status = "skipped";
  } else {
    response.eslint.status = "pass";
    const targets = isTargeted ? eslintFiles.map(f => `"${f}"`).join(' ') : '"**/*.{js,mjs,cjs,ts,mts,cts,html}"';
    
    // Ejecutar Fix automático primero
    runCommand(`npx eslint ${targets} --fix`);

    // Ejecutar Validación Final
    eslintOutput = runCommand(`npx eslint ${targets} --format=json`);
  }
  
  if (eslintOutput.trim()) {
    try {
      const eslintResults = JSON.parse(eslintOutput);
      let errors = 0;
      let warnings = 0;
      const issues = [];

      eslintResults.forEach(result => {
        const relativePath = path.relative(rootDir, result.filePath);
        result.messages.forEach(msg => {
          if (msg.severity === 2) {
            errors++;
          } else if (msg.severity === 1) {
            warnings++;
          }

          issues.push({
            file: relativePath.replace(/\\/g, '/'),
            line: msg.line || 0,
            column: msg.column || 0,
            severity: msg.severity === 2 ? "error" : "warning",
            ruleId: msg.ruleId || "unknown",
            message: msg.message
          });
        });
      });

      response.eslint.errors = errors;
      response.eslint.warnings = warnings;
      response.eslint.issues = issues;

      if (errors > 0) {
        response.eslint.status = "fail";
        response.status = "fail";
      }
    } catch (parseError) {
      response.eslint.status = "fail";
      response.status = "fail";
      response.eslint.issues.push({
        file: "eslint-execution",
        line: 0,
        column: 0,
        severity: "error",
        ruleId: "execution-error",
        message: `Error al parsear salida de ESLint: ${parseError.message}. Salida: ${eslintOutput.substring(0, 200)}`
      });
    }
  }

  // 6. Ejecutar TypeScript (tsc --noEmit)
  const hasTsConfig = fs.existsSync(path.join(rootDir, 'tsconfig.json'));
  const hasTsFiles = isTargeted ? args.some(file => /\.(ts|tsx|mts|cts)$/.test(file)) : true;

  if (hasTsConfig && (!isTargeted || hasTsFiles)) {
    response.typescript.status = "pass";
    
    // Ejecutar tsc
    let tscOutput = '';
    try {
      tscOutput = execSync('npx tsc --noEmit', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (tscError) {
      tscOutput = tscError.stdout || tscError.stderr || '';
    }

    if (tscOutput.trim()) {
      const lines = tscOutput.split('\n');
      const issues = [];
      let errors = 0;

      const tscRegex = /^([^(]+)\((\d+),(\d+)\):\s+error\s+(TS\d+):\s+(.+)$/;

      lines.forEach(line => {
        const match = line.match(tscRegex);
        if (match) {
          errors++;
          issues.push({
            file: path.relative(rootDir, match[1].trim()).replace(/\\/g, '/'),
            line: parseInt(match[2], 10),
            column: parseInt(match[3], 10),
            severity: "error",
            ruleId: match[4],
            message: match[5].trim()
          });
        } else if (line.trim()) {
          if (!line.includes('Found') && !line.includes('error')) {
            issues.push({
              file: "tsconfig.json",
              line: 0,
              column: 0,
              severity: "error",
              ruleId: "TS-compile",
              message: line.trim()
            });
          }
        }
      });

      response.typescript.errors = errors;
      response.typescript.issues = issues;

      if (errors > 0 || issues.length > 0) {
        response.typescript.status = "fail";
        response.status = "fail";
      }
    }
  } else {
    response.typescript.status = "skipped";
    response.typescript.issues.push({
      file: "tsconfig.json",
      line: 0,
      column: 0,
      severity: "warning",
      ruleId: "tsconfig-missing",
      message: "No se encontró tsconfig.json. Se omitió la validación detallada de TypeScript por compilador."
    });
  }

  // 7. Ejecutar HTML Validation (html-validate)
  const findHtmlFiles = () => {
    const getHtmlFiles = (dir, list = []) => {
      if (!fs.existsSync(dir)) return list;
      const files = fs.readdirSync(dir);
      for (const file of files) {
        if (file === 'node_modules' || file === '.git' || file === 'dist' || file === 'build') continue;
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
          getHtmlFiles(filePath, list);
        } else if (file.endsWith('.html')) {
          list.push(filePath);
        }
      }
      return list;
    };
    return getHtmlFiles(rootDir);
  };

  const htmlFiles = findHtmlFiles();
  const targetedHtmlFiles = isTargeted ? args.filter(file => file.endsWith('.html')) : htmlFiles;

  if (targetedHtmlFiles.length > 0) {
    response.html.status = "pass";
    const htmlTargets = isTargeted ? targetedHtmlFiles.map(f => `"${f}"`).join(' ') : '"**/*.html"';
    const htmlOutput = runCommand(`npx html-validate --format json ${htmlTargets}`);

    if (htmlOutput.trim()) {
      try {
        const htmlResults = JSON.parse(htmlOutput);
        let errors = 0;
        const issues = [];

        htmlResults.forEach(result => {
          const relativePath = path.relative(rootDir, result.filePath);
          result.messages.forEach(msg => {
            if (msg.severity === 2) {
              errors++;
            }
            issues.push({
              file: relativePath.replace(/\\/g, '/'),
              line: msg.line || 0,
              column: msg.column || 0,
              severity: msg.severity === 2 ? "error" : "warning",
              ruleId: msg.ruleId || "unknown",
              message: msg.message
            });
          });
        });

        response.html.errors = errors;
        response.html.issues = issues;

        if (errors > 0) {
          response.html.status = "fail";
          response.status = "fail";
        }
      } catch (parseError) {
        response.html.status = "fail";
        response.status = "fail";
        response.html.issues.push({
          file: "html-validate-execution",
          line: 0,
          column: 0,
          severity: "error",
          ruleId: "execution-error",
          message: `Error al parsear salida de html-validate: ${parseError.message}. Salida: ${htmlOutput.substring(0, 200)}`
        });
      }
    }
  } else {
    response.html.status = "skipped";
  }

  // 8. Resumen y siguiente acción
  if (response.status === "pass") {
    response.summary = "Todas las validaciones pasaron exitosamente.";
    response.nextAction = "none";
  } else {
    let summaryParts = [];
    if (response.eslint.status === "fail") {
      summaryParts.push(`ESLint detectó ${response.eslint.errors} errores`);
    }
    if (response.typescript.status === "fail") {
      summaryParts.push(`TypeScript compilador detectó ${response.typescript.errors} errores`);
    }
    if (response.html.status === "fail") {
      summaryParts.push(`html-validate detectó ${response.html.errors} errores`);
    }
    response.summary = `Validación fallida: ${summaryParts.join(', ')}.`;
    response.nextAction = "Corregir los errores reportados en la salida JSON.";
  }

} catch (globalError) {
  response.status = "fail";
  response.summary = `Error crítico de ejecución: ${globalError.message}`;
  response.nextAction = "Verificar configuración del entorno de Node o dependencias.";
}

// Imprimir únicamente el JSON estructurado
console.log(JSON.stringify(response, null, 2));
process.exit(response.status === "pass" ? 0 : 1);
