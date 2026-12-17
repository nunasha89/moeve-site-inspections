# Security

Security rules for this repository. Marked blocks are maintained by Harness remediation. Text outside those blocks is left as written.


<!-- harness-remediation:sec-path-confine-reports -->
### sec-path-confine-reports — Confine report paths to the reports directory

Request-supplied file names must be resolved against the fixed reports directory with path.resolve and rejected unless the result stays under that directory plus a path separator. Non-string and NUL-containing names are rejected before any file read.
<!-- /harness-remediation -->
