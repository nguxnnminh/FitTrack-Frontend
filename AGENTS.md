# AGENTS.md - FitTrack Development Rules

**Status: APPROVED by the project owner on 2026-12-25. This paired revision and SPEC.md supersede the previous development baseline. Decisions listed as open in SPEC.md require separate confirmation during Sprint 0. All action-specific approval gates remain in force.**

## 1. Project

FitTrack: personal workout and nutrition web app with AI-assisted features. Primary audience: USER; ADMIN does essential account and catalog maintenance only. Solo greenfield internship project. **Hard deadline: 2027-02-20**; it overrides the roadmap estimate. Deliver a working, tested, documented core deployed to production first; AI and visual extras come later.

**Read the authoritative, approved SPEC.md before feature work (location in Section 3).** It defines UC1–UC9, domain rules, priorities, and the roadmap. This approved pair is the governing project baseline. Do not guess business requirements or implement a decision still marked open.

## 2. Stack and Architecture

- Backend: Java, JDK 25, Spring Boot, REST. Modular monolith: one application, packages by business domain, explicit boundaries, no circular dependencies.
- Frontend: ReactJS with JavaScript, responsive web. Database: MySQL only.
- No TypeScript, Next.js, other database, microservices, Kafka, Kubernetes or unneeded infrastructure without approval. No complexity for hypothetical scale.
- Use tools and dependencies compatible with the actual project versions.

## 3. Repositories and Commands

Approved target layout (create repositories and files only when authorized):

    FitTrack/
    ├── fittrack-backend/       # independent Git repository
    │   ├── AGENTS.md
    │   ├── README.md
    │   └── docs/
    │       ├── SPEC.md          # authoritative shared specification
    │       ├── use-cases/
    │       ├── architecture/
    │       └── api/
    └── fittrack-frontend/      # independent Git repository
        ├── AGENTS.md
        ├── README.md
        └── docs/               # frontend-specific documentation

- Keep exactly two separate remotes; no enclosing Git repository or third documentation repository.
- Place a file named exactly AGENTS.md at each repository root: synchronized common rules at the same approved revision plus repository-specific commands and guidance. Other shared documents have one authoritative source in the backend; repository-specific documents may exist in either repository.
- Read SPEC.md relative to the repository root: backend `docs/SPEC.md`; frontend `../fittrack-backend/docs/SPEC.md` when both repositories are available as siblings. Record the approved specification revision in the implementation plan. In an isolated workspace, request access to the approved backend revision or an owner-provided read-only snapshot. Do not independently edit a snapshot, assume access, or start feature work against missing/stale specification or API contracts.
- Synchronize common AGENTS.md rules when changes are approved; never maintain competing authoritative specifications.

Verified Sprint 0 commands (Windows PowerShell, from the relevant repository root):

| Task | Backend | Frontend |
| --- | --- | --- |
| Install | `.\mvnw.cmd -version` initializes Maven Wrapper 3.9.14. The first build resolves project dependencies. | `npm.cmd ci --no-fund --no-audit` |
| Run locally | `java -jar target/fittrack-backend-0.0.1-SNAPSHOT.jar --spring.profiles.active=dev --server.address=127.0.0.1` after build and dev password setup | `node node_modules/vite/bin/vite.js --strictPort` |
| Build | `.\mvnw.cmd -DskipTests package` | `npm.cmd run build` |
| Test | `.\mvnw.cmd test` with `FITTRACK_TEST_DB_PASSWORD` set in the current process | `npm.cmd test` |
| MySQL for tests | MySQL 8.4 at `127.0.0.1:3306`, dedicated schema and account `fittrack_test`, Flyway migration V1. See backend `README.md` for setup. | Frontend unit tests use simulated HTTP responses. Browser integration uses the backend `dev` profile and `fittrack_dev`. |

Sprint 0 is Week 1. Before Sprint 0 acceptance, record and verify the actual commands for each repository and the MySQL test setup; put runnable instructions in the appropriate README.md and keep this table consistent. Do not mark initialization ready while mandatory environment or command checks are unresolved.

## 4. Git

- `main`: stable. `develop`: only with explicit approval.
- `feature/ucN.M-name`: one approved business UC. `fix/ucN.M-description`: post-integration fix. `hotfix/description`: urgent production fix.
- Same UC ID and name across affected repositories; no branches in unaffected ones; no unrelated features on one branch. Group related CRUD.
- Trace specs, APIs, tests, commits and reports by UC ID.
- Check repository, branch and working tree first. Preserve unrelated work; no unauthorized reset, clean or overwrite.
- Small, truthful English commits: `feat(uc5.1): record workout sets`.
- Never commit credentials, personal configuration or private test data.

## 5. Workflow (Superpowers)

1. Read AGENTS.md, SPEC, approved requirements, repo status and relevant skills.
2. Brainstorm: rules, alternatives, risks, acceptance criteria.
3. Design the simplest solution (UX, data, API, authorization). **Get owner approval before code.**
4. Plan tasks by UC and repository, with dependencies and verification.
5. On the authorized feature branch, apply TDD to testable new business logic: failing test, implementation, passing test, refactor.
6. Debug systematically: reproduce, find root cause, fix narrowly, add a regression test. Never disable safeguards or rewrite unrelated accepted features.
7. Review, then run real build, tests, integration and regression checks.
8. Update docs, report actual results and limitations, request acceptance.
9. Push, merge or advance only when authorized.

## 6. Code Rules

**Language**

- Identifiers, API fields, database names and branches in English. Talk to the owner in Vietnamese; state assumptions, open decisions, deviations, test results and limitations.
- USER and ADMIN UI in natural Vietnamese, including validation, errors, empty states and accessibility labels. No raw errors or placeholders. No i18n framework or English mode just for this.
- Exercise names may stay English; translate instructions, muscle/equipment labels and safety notes. Keep names and IDs consistent; add Vietnamese search aliases where useful.
- RPE, BF%, kcal, protein may stay, with Vietnamese explanations. Use Vietnamese food names where appropriate, originals where accuracy needs them.

**Backend**

- No business logic in controllers. Use DTOs; never expose JPA entities. Server-side validation, service-level transactions, consistent error handling.
- Keep a shared API contract (OpenAPI when appropriate). On change, sync clients, tests and docs. No silent breaking changes.

**Database**

- Version-controlled migrations once a tool is approved; never edit an applied one.
- Proper types, constraints and indexes; document units, precision and rounding.
- Preserve history when catalogs or plans change. Keep planned and actual separate; no duplicate totals.

**Frontend**

- Follow the shared FitTrack design system once defined and approved in Sprint 0; reusable components when justified.
- Desktop, tablet, mobile. Keyboard navigation, visible focus, clear forms; loading, empty, error and success states.
- Fast set/rep/weight/RPE and meal logging, easy GIF access. Simple ADMIN tables and forms.
- Do not duplicate authoritative business logic or rely on UI hiding for permissions.

## 7. Security and Privacy

- Least privilege. Enforce authentication, authorization and resource ownership at the backend.
- No plaintext passwords; no committed credentials, tokens or keys. Spring Security, secure hashing, session/token protection, failed-login limits, revocation.
- Validate input; protect against XSS, SQL injection and relevant CSRF.
- Never log passwords, tokens, keys or private user data. Minimize collection and external transmission.
- Test accounts and synthetic data only. Never use production data for testing, or send secrets or personal data to external tools without authorization and necessity.
- ADMIN has no blanket access to private health logs.
- Never weaken security to pass tests or speed up a demo.

## 8. Testing

- Unit tests for business logic; slice and integration tests for REST, MySQL (not only in-memory substitutes), security and ownership, including cross-user access denial and invalid or boundary input.
- Cover the domain cases listed in SPEC, USER flows on desktop/tablet/mobile, essential ADMIN flows, Vietnamese text and wrapping, and regressions.
- Report PASSED, FAILED or NOT RUN from real execution, with commands and environment. Never fabricate results.
- Prefer risk-based coverage over coverage percentages.

## 9. Environments and Release

- Separate dev/test/production configuration, credentials and databases. Document environment variables with safe examples. Production and AI keys stay server-side.
- Simple approved hosting, HTTPS, health and error monitoring without private data.
- Before release verify builds, migrations, startup, database connectivity and essential flows; record deployed revisions. Deploy only verified functionality after approval, then run authorized non-destructive smoke checks.
- Have a rollback plan for application versions and database compatibility; back up before risky migrations or releases and verify practical recovery.

## 10. Documentation and Reporting

- AGENTS.md in English; business, design, API, test, deployment and user documents in Vietnamese unless requested otherwise.
- Each UC records actors, goal, pre/postconditions, main, alternative and exception flows, fields, validation, authorization, acceptance criteria and tests.
- Statuses: DESIGN, AWAITING APPROVAL, IN PROGRESS, NOT TESTED, TESTED, ACCEPTED; track backend, frontend and integration separately.
- Sprint report: done/remaining UC IDs, repositories/branches, demo evidence, run and unrun tests, problems, assumptions, next plan. On slips, propose cutting P1/P2 or rescheduling.

## 11. Skills

| Skill | Use |
| --- | --- |
| Superpowers | Shared workflow |
| spring-boot-skill | Backend, REST, JPA |
| spring-boot-testing | Backend and MySQL tests |
| ui-ux-pro-max | Design system, layouts, forms |
| vercel-react-best-practices | React/JavaScript only; ignore Next.js, SSR, Server Components |
| web-design-guidelines | Accessibility and UI review |
| playwright | Browser interaction and workflow verification; confirm any test-runner dependency separately before installation |
| security-best-practices | JavaScript/React review only; not for Java or Spring Security |

- For Spring Security, use official docs for the actual version.
- React Composition Patterns only for a demonstrated problem. No Frontend Design, Impeccable, Taste Skill, Agent Browser or broader Spring bundles.
- Load only relevant skills; no duplicates or automatic install/update.
- Before install or update: audit official source, pinned commit SHA, SKILL.md, references, scripts, hooks, license, network permissions and Codex CLI compatibility; get approval; use skill-installer at repository scope. Never run unaudited remote scripts.

Conflict priority: owner instructions > AGENTS.md (development rules) > approved specifications, including SPEC.md (business scope) > Superpowers > domain skills. Do not treat workflow guidance or a skill as permission to change approved business scope. If documents conflict materially or a decision is open, describe it, propose the smallest solution, and ask before affected work.

## 12. Approval Required

Get explicit owner approval before:

- Implementing unapproved features or changing accepted behavior beyond an agreed fix.
- Changing scope, architecture or stack; adding major dependencies.
- Installing or updating skills; using extra agents or worktrees.
- Creating or changing remotes; pushing, merging, force-pushing, deleting branches, deploying.
- Material public API contract changes or changes to approved acceptance criteria/test requirements.
- Handling production data, restoring it, or destructive database operations.
- Moving to the next phase before acceptance.

Approving this document and SPEC.md does not authorize initializing repositories, installing skills, writing code or any remote/production operation.

## 13. Definition of Done

- Approved acceptance criteria met; functionality and required full-stack integration verified across affected repositories.
- All mandatory tests must actually run and pass. An unexecuted mandatory check blocks acceptance; failure or omission cannot be reported as a pass.
- Optional unexecuted tests are recorded as NOT RUN with reasons, risks, and owner acceptance of the limitation. Any legitimate change to mandatory acceptance criteria requires explicit owner approval and updated specifications before acceptance; never waive essential security, ownership, or core integration checks to meet the deadline.
- Security, ownership and access-denial checks complete.
- Docs, API contracts and test reports in sync.
- Defects, risks and limitations reported truthfully.
- **Owner explicitly accepts the feature.**