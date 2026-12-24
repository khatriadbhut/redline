# Dev log

The submission form asks for `DEVLOG.md` and the brief asks for `BUILD_LOG.md`. They are the same thing, so the log is kept in one place: **[BUILD_LOG.md](BUILD_LOG.md)**.

Two other files go with it:

- [decisions.md](decisions.md): every decision, with who made it and why.
- [RETRO.md](RETRO.md): the hardest bug, what was reversed, and how AI tools were used.

CI runs lint, the type check and the tests on every push to `main`: [ci.yml](.github/workflows/ci.yml).
