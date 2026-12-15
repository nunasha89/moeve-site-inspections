# Security

Security rules for this repository. Marked blocks are maintained by Harness remediation. Text outside those blocks is left as written.


<!-- harness-remediation:sec-path-traversal -->
### sec-path-traversal — Confine user-supplied file names to their base directory

Resolve request-supplied file names against the absolute base directory (path.resolve) and reject with 400 unless the result stays inside it, as /api/report now does. Apply the same check to any new endpoint that reads files by name.
<!-- /harness-remediation -->
