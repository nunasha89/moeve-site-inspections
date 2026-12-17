# Security

Security rules for this repository. Marked blocks are maintained by Harness remediation. Text outside those blocks is left as written.


<!-- harness-remediation:sec-path-contain -->
### sec-path-contain — Contain file paths to their base directory

Routes that read files from request input (for example /api/report) resolve the name with path.resolve against the reports directory and reject anything outside it with 400. Apply the same resolve-and-contain check to any new file-serving route.
<!-- /harness-remediation -->
