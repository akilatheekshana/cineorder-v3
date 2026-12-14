# R170 — Conditional owner approval of Linux-only persistent administration

Owner decision: "I approve Linux-only persistent offline administration, provided I can use it without additional cost. Preserve Windows browser compatibility, independent security review and all other acceptance requirements. Continue from R169."

## Scope and status
- Conditional scope approval recorded. Native Windows persistent administration is outside the newly approved target scope; retain the existing fail-closed guard and Windows rejection regression. Windows in-memory administration and ordinary public-site browser compatibility remain unchanged. Historical requirements and evidence are retained.
- Free candidate for owner access: standard Ubuntu LTS on WSL 2 on the existing Windows 11 machine, no paid subscription, additional hosting or hardware authorized. Availability on the owner's device is unverified. Do not activate Ubuntu Pro or paid products.
- WSL 2 is a candidate, not accepted as a security boundary. Windows host and owner must be trusted. Use Linux-native storage under the Linux user's home filesystem, never /mnt/c or a Windows-mounted/shared directory for the private workspace, backup or receipts. Windows access to the distribution and root/administrator powers are not prevented by Linux mode bits. No protection from a compromised host is claimed.
- No change to runtime guards, role checks, existing test requirements, staging build command, production, D1, account activation, or commercial rights. No acceptance waiver.

## First owner step (read-only)
Open PowerShell on Windows and run:
```powershell
wsl --status
wsl --list --verbose
```
Share output (redact personal identifiers if present). Do not install, change permissions, delete distributions, move files or enter credentials in chat. If unavailable, review the official free installation path and obtain owner agreement before changes.

## Acceptance sequence (pending, not executed)
1. Confirm WSL 2/free standard Ubuntu installation and existing host resources. If WSL unavailable or incompatible with the threat model, choose another no-cost trusted Linux environment, not a paid VM by default.
2. Check supported Linux Node version, actual native filesystem and non-root user. Inspect existing safe ancestor permissions using the runtime guard; create only fresh synthetic test directories. Do not chmod existing shared directories or use Windows metadata options as substitutes for the security boundary.
3. Run complete private regression at exact source revision; retain count, exit status, hashes, environment details and explicit skips. Exercise independent review, synthetic cross-user denial and positive controls with consented distinct identities, link/reparse equivalents, locks, interrupted operations and sealed backup/restore. Never use actual personal data in hostile fixtures. If WSL cannot satisfy the threat model, reject it for persistent administration.
4. Confirm owner can reopen and recover the workspace in the free environment, review independent security evidence, and record explicit acceptance. Phase 06-C.4 remains blocked pending this acceptance. D1 provisioning remains separately gated by actual plan/quota and explicit approval. Earlier rights, factual, browser/device, and production gates remain.
5. R169 remains most recent complete private regression evidence (36 passed, 1 Windows-only skip, 0 failed); R165 remains deployed staging. This documentation-only revision does not invalidate the covered source fingerprint and makes no claim of additional tests.

## Official references checked for the candidate
- https://learn.microsoft.com/en-us/windows/wsl/install
- https://learn.microsoft.com/en-us/windows/wsl/basic-commands
- https://ubuntu.com/download
- https://ubuntu.com/download/wsl
- https://learn.microsoft.com/en-us/windows/wsl/file-permissions
- https://learn.microsoft.com/en-us/windows/wsl/filesystems
- https://learn.microsoft.com/en-us/windows/wsl/faq
