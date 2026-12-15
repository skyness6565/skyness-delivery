<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture

- Public shipment tracking uses a validated TanStack server function and a narrowly granted database lookup function, so visitors can retrieve one shipment's safe tracking fields without receiving table read access.
- The admin area lives under `src/routes/_authenticated/admin*` and renders without the visitor header and footer; the root layout hides them for `/admin`, `/auth` and `/reset-password`, so visitor navigation never links into admin.
- Admin access is a row in `user_roles` checked by `has_role`; admin server functions run as the signed-in caller so row-level security, not the page guard, decides who may read or create shipments.
- Shipments are created through the `create_shipment` database function, which generates the tracking code and first tracking event in one transaction, so a shipment never exists without a code.
- Visitor tracking reads `get_shipment_tracking`; `track_shipment` is deprecated and kept only so older deployments keep working.
- The admin role is granted by a signup trigger that matches the owner's email inside the database, never by client code or a first-come rule, so nobody else can claim it.
- Shipment status changes use an admin-only security-invoker RPC that updates progress and appends history atomically; deletion uses an admin-only RPC and cascades to tracking events, so no orphan history remains.
- Keep shipment status input options in `src/lib/shipment-status.ts` synchronized with the database RPC's accepted statuses, so management controls and tracking stages agree.
- Keep the browser icon as a square PNG in public/favicon.png and link it in the root head; do not restore favicon.ico, so clients use the company's package mark.
