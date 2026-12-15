# Security

This is a personal benchmark project. Nothing here runs as a hosted service, and the Terraform in
`infra/aws` has never been applied.

If you find a security issue (a leaked secret, an unsafe default in the Helm chart, the Terraform
or the CI workflow), please report it privately through GitHub's
[private vulnerability reporting](https://github.com/Ayoooub222/Threshold-measure-self-hosting/security/advisories/new) rather than in a public issue.

Secrets are never committed: API keys are read from a local `.env` file, which is git-ignored.
