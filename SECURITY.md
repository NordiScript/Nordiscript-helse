# Security Policy

## Reporting a Vulnerability

We take security seriously at NordiScript. If you discover a security vulnerability, please report it responsibly.

### How to Report

**DO NOT** create a public GitHub issue for security vulnerabilities.

Instead, please email us at: **security@nordiscript.no**

Include the following information:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fixes (optional)

### Response Timeline

| Action | Timeline |
|--------|----------|
| Initial acknowledgment | Within 48 hours |
| Status update | Within 7 days |
| Resolution target | Within 30 days (critical), 90 days (other) |

## Security Measures

### Code Security

- **Static Analysis**: GitHub CodeQL scans for vulnerabilities on every push and PR
- **Dependency Scanning**: Dependabot monitors and updates vulnerable packages
- **NPM Audit**: Automated security audits run on all pull requests
- **Dependency Review**: PRs are blocked if they introduce high-severity vulnerabilities

### Application Security

- **Authentication**: Secure authentication via Supabase Auth
- **Row Level Security (RLS)**: Database-level access control policies
- **Data Encryption**: All data encrypted in transit (TLS) and at rest
- **Input Validation**: Server-side validation using Zod schemas
- **CORS Policies**: Strict cross-origin resource sharing configuration

### Infrastructure

- **Supabase**: Enterprise-grade PostgreSQL with automatic backups
- **Edge Functions**: Serverless functions with isolated execution
- **Environment Variables**: Secrets stored securely, never in code

### Healthcare-Specific (For Healthcare Persona)

- **Data Isolation**: Patient data strictly isolated per user
- **Audit Logging**: All access to sensitive data is logged
- **Session Security**: Automatic session expiration
- **No Data Retention**: Transcription data can be purged automatically

## Supported Versions

| Version | Supported |
|---------|-----------|
| Latest  | ✅ Yes    |
| Older   | ❌ No     |

We only provide security updates for the latest version. Please keep your deployment up to date.

## Security Best Practices for Users

1. **Use strong passwords** with your NordiScript account
2. **Enable 2FA** when available
3. **Don't share credentials** or access tokens
4. **Report suspicious activity** immediately
5. **Keep browsers updated** to the latest version

## Compliance

- GDPR compliant data handling
- Norwegian data protection regulations (Personopplysningsloven)
- Healthcare data handling guidelines (for healthcare users)

## Acknowledgments

We appreciate the security research community's efforts in helping keep NordiScript secure. Responsible disclosure is welcomed and will be acknowledged.

---

*Last updated: January 2025*
