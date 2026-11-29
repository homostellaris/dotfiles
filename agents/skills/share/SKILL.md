---
name: share
description: Share HTML reports, visualizers, visual plans, and multi-file task dashboards on your private Tailscale network using the Shadcn house style.
---

# StarPortal (Share Skill): Tailscale Artifact & Dashboard Sharing

Use this skill when you need to publish standalone HTML reports, visual plans, symbol diffs, UI prototypes, or multi-file task dashboards for review on mobile (WhatsApp) or desktop over your private Tailnet (`https://omarchy.tail29c7da.ts.net/`).

> [!IMPORTANT]
> **Strict Boundary & Project Independence**:
> The `house-style` component library applies **EXCLUSIVELY** to standalone HTML artifacts and task dashboards hosted in `$XDG_PUBLICSHARE_DIR` (defaulting to `~/Public/`).
> When authoring or editing code inside actual application repositories (e.g. `~/code/homostellaris/*`):
> - **NEVER** import or inject `house-style.css` or `house-style.js` into project source code.
> - **ALWAYS** adhere strictly to that specific project's own styling approach, design tokens, and local component libraries.

---

## 1. CLI Commands

The `starportal` command (also aliased as `share`, `host-report`, and `serve-report`) is globally installed in `~/.local/bin/starportal`.

### A. Sharing a Single File
```bash
share /tmp/my-report.html --name banerry-analysis
```
* Copies the file to `~/Public/banerry-analysis.html` (or `$XDG_PUBLICSHARE_DIR/banerry-analysis.html`).
* Updates the central portal at `https://panther.tail29c7da.ts.net/` and tasks dashboard at `/tasks/`.
* Outputs the live MagicDNS URL.

### B. Sharing a Multi-Artifact Task Dashboard ($SPEC_ID Folder)
```bash
share --task <spec_id> \
      --title "Feature Title" \
      --project <project_name> \
      --status "PLAN REVIEW|IN_PROGRESS|PR_OPEN|VERIFIED|DEPLOYED" \
      --visual-plan <path/to/visual-plan.html> \
      --written-plan <path/to/plan.md> \
      --spec <path/to/spec.md> \
      --pr-url <github_pr_url> \
      --pr-number <number> \
      --symboldiff <path/to/symboldiff.html>
```
* Creates `~/Public/<spec_id>/` (or `$XDG_PUBLICSHARE_DIR/<spec_id>/`) with an interactive, tabbed `index.html` Task Dashboard.
* Copies the visual plan, written plan, spec, and symbol diff into that folder.
* Adds a grouped entry to the Tasks Dashboard (`https://panther.tail29c7da.ts.net/tasks/`).

### C. Checking Status
```bash
share --status
```

---

## 2. House Style Architecture (Basecoat UI Framework)

We follow the **[Basecoat UI framework](https://basecoatui.com/)** architecture — the documented community standard for framework-agnostic, HTML-first implementations of **[shadcn/ui](https://ui.shadcn.com/)**.

When generating standalone HTML pages or visual plans:

1. **Link the global theme & controller**:
   ```html
   <link rel="stylesheet" href="/_style/house-style.css">
   <script src="/_style/house-style.js" defer></script>
   ```

2. **Use the standardized Shadcn component classes**:
   * Header: `<header class="header-shell">...`
   * Container: `<main class="container">...`
   * Cards: `<div class="card"><div class="card-header"><h3 class="card-title">...`
   * Segmented Tabs: `<div data-tabs class="tabs-wrapper"><div class="tabs-list"><button class="tabs-trigger active" data-tab-target="tab-id">...`
   * Buttons: `<button class="btn btn-primary">...`
   * Badges: `<span class="badge badge-success">...`
   * Tables: `<div class="table-container"><table class="table">...`
   * WhatsApp Action: `<a href="https://wa.me/447812754124?text=approve%20$SPEC_ID" class="btn btn-primary">💬 Approve on WhatsApp</a>`

For full copy-paste component templates and markup patterns, consult [references/COMPONENTS.md](references/COMPONENTS.md).

---

## 3. Customizing & Swapping Themes from Shadcn Registry

Because the system strictly uses the **Shadcn Design Token Schema** (`--background`, `--foreground`, `--card`, `--primary`, `--ring`, `--radius`), you can instantly change the look and feel of all shared dashboards and artifacts at any time.

### How to Apply a Theme from the [Shadcn Directory / Registry](https://ui.shadcn.com/docs/directory)

1. Pick any palette or preset from [ui.shadcn.com/themes](https://ui.shadcn.com/themes) or community registries (e.g. Zinc, Slate, Neutral, Violet, Rose, Sunset).
2. Copy the CSS variables block:
   ```css
   :root {
     --background: #090d16;
     --foreground: #f8fafc;
     --card: #0f172a;
     --primary: #38bdf8;
     --muted: #1e293b;
     --border: #1e293b;
     --radius: 0.5rem;
     /* ...any shadcn theme variables */
   }
   ```
3. Update `dotfiles/agents/styles/house-style.css` and deploy (`share --status` or `install.sh`).
4. **Instant Propagation**: Because all task dashboards, visual plans, and reports link to `/_style/house-style.css`, updating this single file automatically restyles **every past and future artifact on Tailscale** without modifying individual HTML files!

