# Seeded issues (demo only)

| # | Where | Issue | Expected finder |
|---|-------|-------|-----------------|
| 1 | server.js, INTERNAL_API_KEY | Hardcoded credential (fake value) | Gitleaks, Semgrep |
| 2 | server.js, /api/ping | Command injection via exec with user input | Semgrep, Harness Code scanner |
| 3 | server.js, /api/report | Path traversal on file read | Semgrep |
| 4 | package.json, lodash 4.17.15 | Dependency with known vulnerabilities | OSV |
| 5 | Dockerfile | Runs as root on an old base image | Container scan |
| 6 | k8s/deployment.yaml | No securityContext | Policy / Semgrep |

Clean fixes: read the key from an environment variable, replace exec with execFile and validate the host, resolve the report path and check it stays inside reports/, upgrade lodash, add USER node, add a securityContext.
