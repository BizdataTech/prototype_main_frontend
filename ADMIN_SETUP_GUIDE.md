# Admin Panel Setup Guide

This guide sets up the current frontend admin panel in a local development environment. It assumes the backend repository/API is available separately.

## 1. What the admin frontend requires

The admin frontend is a Next.js App Router application that communicates with a separate backend through `NEXT_PUBLIC_BACKEND_URL`.

The backend must provide:

- Admin sign-in/sign-up/verify/logout endpoints
- Admin cookie/session creation and validation
- Product, category, brand, variant, attribute, collection, user, order, content-block, and home-section endpoints
- CORS and cookie settings that allow the frontend origin to send credentials
- Existing admin credentials or permission to create an admin account through the backend

The frontend does not create the database, backend models, API routes, or admin cookie/session.

## 2. Prerequisites

- Node.js and npm
- This frontend repository
- A running backend API
- Backend admin credentials, or backend permission to use `/admin/sign-up`
- A browser that accepts the backend authentication cookie

No specific Node.js version is declared in `package.json`, so use a Node.js version compatible with Next.js 16 and the installed dependencies.

## 3. Install frontend dependencies

From the frontend repository root:

```bash
npm install
```

The current project uses:

- Next.js 16
- React 19
- Axios
- React Hook Form
- Sonner
- Tailwind CSS 4
- Phosphor React
- FontAwesome

If `npm install` fails, use `npm install` again after confirming the Node/npm versions and network access. Do not use `npm audit fix` as a setup step.

## 4. Configure the backend URL

Create or update `.env` in the frontend repository root.

For a backend running on port 4000:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

For a deployed backend:

```env
NEXT_PUBLIC_BACKEND_URL=https://your-backend-domain.example
```

Rules:

- Do not add a trailing slash.
- The frontend builds URLs as `${NEXT_PUBLIC_BACKEND_URL}/api/...`.
- `NEXT_PUBLIC_BACKEND_URL` is public client-side configuration.
- Restart `npm run dev` after changing `.env`.
- If the backend is on a different origin, configure backend CORS and cookie settings for the frontend origin.

The current `.env` example in this workspace uses:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

The repository also contains client-side environment variables such as:

```env
NEXT_PUBLIC_WHATSAPP_NUMBER=919048499445
NEXT_PUBLIC_CURRENCY=AED
```

Those variables are for client features and are not required for admin authentication.

## 5. Backend/CORS/cookie requirements

The current admin code uses credentials on authentication and many admin API calls.

The backend must allow:

- Frontend origin, usually `http://localhost:3000` in local development
- Credentialed requests (`Access-Control-Allow-Credentials: true`)
- The frontend origin in CORS allow-list
- Admin cookie/session creation by sign-in
- Admin cookie/session reading by verify
- Cookie deletion by logout

The frontend calls:

```text
GET  /api/admin-users/verify
POST /api/admin-users/sign-in
POST /api/admin-users/sign-up
POST /api/admin-users/logout
```

The sign-in and verify calls use `withCredentials: true`.

For local frontend/backend on different ports, the browser treats them as different origins. Backend CORS and cookie configuration must support that. Depending on backend cookie settings, cross-origin cookies may require:

- `SameSite=None` plus `Secure` for HTTPS cross-site cookies
- An appropriate `SameSite` setting for same-site localhost ports
- A backend CORS allow-list containing the exact frontend origin
- Credentials enabled in CORS

Do not assume a cookie is working only because sign-in returned 200. Check the browser Application/Storage cookie panel and verify `/api/admin-users/verify`.

## 6. Start the backend

Start the backend using that repository's own setup instructions.

Before starting the frontend, confirm:

- Backend is running at `NEXT_PUBLIC_BACKEND_URL`
- `/api/admin-users/sign-in` exists
- `/api/admin-users/verify` exists
- Backend CORS allows `http://localhost:3000`
- Backend cookie/session settings allow credentials
- An admin account exists or sign-up is allowed

The frontend cannot repair missing backend routes or database records.

## 7. Start the frontend

From the frontend repository root:

```bash
npm run dev
```

Default frontend URL:

```text
http://localhost:3000
```

The dev server may choose another port if 3000 is occupied. Use the URL printed by Next.js and update backend CORS if it differs.

## 8. Create or obtain an admin account

There are two account paths.

### Existing admin account

Use the credentials supplied by the backend administrator.

### Create an account through the frontend

Visit:

```text
http://localhost:3000/admin/sign-up
```

The sign-up page posts:

```json
{
  "username": "...",
  "email": "...",
  "password": "..."
}
```

to:

```text
POST /api/admin-users/sign-up
```

The frontend sends credentials (`include`) but does not decide whether admin creation is authorized. The backend must allow sign-up and must enforce any required authorization/security policy.

If the backend does not allow public admin creation, create the account through the backend's own admin/bootstrap process or database tooling instead.

## 9. Sign in

Visit:

```text
http://localhost:3000/admin/sign-in
```

Enter admin email and password.

The frontend posts credentials to:

```text
POST /api/admin-users/sign-in
```

with `withCredentials: true`.

On success:

- Backend sets the authentication cookie/session
- Frontend shows a success toast
- Frontend redirects to `/admin/products`

On a 401 response:

- Frontend shows the backend error message

On other errors:

- The current sign-in page does not show a generic error toast
- Check browser Network/Console output and backend logs

## 10. Verify authentication

After sign-in, the frontend's admin provider calls:

```text
GET /api/admin-users/verify
```

with credentials.

The provider:

- Starts `adminUser` as `null`
- Sets it to `res.data.user` on verification success
- Sets it to `false` on any verification error
- Redirects false users to `/admin/sign-in`
- Renders nothing while verification is pending

If `/admin/products` stays blank:

1. Check Network for `/api/admin-users/verify`.
2. Confirm the response status and `res.data.user`.
3. Confirm the backend cookie exists.
4. Confirm CORS credentials and cookie settings.
5. Confirm frontend/backend origins and ports.

If the browser is redirected to sign-in:

- The verify request failed
- The cookie may be missing/expired
- CORS/cookie settings may reject credentials
- Backend verification may reject the session

## 11. Current admin routes

The admin layout is mounted by `app/(admin)/layout.jsx`.

| Route | Purpose |
|---|---|
| `/admin` | Redirects to `/admin/products`. |
| `/admin/products` | Product list/import/export/delete/bulk-delete. |
| `/admin/products/product-management?id=<id>` | Create/update product. |
| `/admin/categories` | Category list/delete/bulk-delete. |
| `/admin/categories/category-management?action=create` | Create category. |
| `/admin/categories/category-management?action=update&category_id=<id>` | Update category. |
| `/admin/attribute-collections` | Attribute collection list/create. |
| `/admin/attribute-collections/collection?id=<id>` | Manage collection attributes/options. |
| `/admin/attributes` | Standalone attribute list. |
| `/admin/attributes/attribute-management?action=create` | Create standalone attribute. |
| `/admin/attributes/attribute-management?action=update&id=<id>` | Update standalone attribute. |
| `/admin/variants` | Global variant definitions. |
| `/admin/variants/variant-management?action=create` | Create global variant. |
| `/admin/variants/variant-management?action=update&id=<id>` | Update global variant. |
| `/admin/brands` | Brand list/create/update/delete. |
| `/admin/users` | Customer/client list/status/delete. |
| `/admin/orders` | Order list/filter/delete. |
| `/admin/orders/order-management?orderId=<id>` | Order detail/status update. |
| `/admin/home-layout` | Content blocks and ordered home sections. |
| `/admin/home-layout/section-management?type=<type>` | Create home section. |
| `/admin/home-layout/section-management?edit=<id>&type=<type>` | Update home section. |
| `/admin/sign-in` | Admin login. |
| `/admin/sign-up` | Admin account creation. |

The sidebar currently displays:

- Products
- Categories
- Attributes (`/admin/attribute-collections`)
- Variants
- Brands
- Users
- Home Layout
- Orders

Standalone `/admin/attributes` is not currently in the sidebar.

## 12. Backend endpoints the admin uses

All paths below are relative to `NEXT_PUBLIC_BACKEND_URL`.

Authentication/admin:

```text
GET    /api/admin-users/verify
POST   /api/admin-users/sign-in
POST   /api/admin-users/sign-up
POST   /api/admin-users/logout
GET    /api/admin-users/clients
PATCH  /api/admin-users/clients/<id>/status
DELETE /api/admin-users/clients/<id>
```

Products:

```text
GET    /api/products?filter=admin-products&current_page=<page>
GET    /api/products/<id>?admin=true
POST   /api/products
PATCH  /api/products/<id>
DELETE /api/products/<id>
POST   /api/products/bulk-delete
POST   /api/products/import
GET    /api/products/export
GET    /api/products/export?ids=<ids>
GET    /api/products/export?type=Simple
GET    /api/products/export?type=Variable
GET    /api/products/export?category=<id>
GET    /api/products?filter=admin-products-category&category=<id>
```

Categories:

```text
GET    /api/auto-categories/<id>
GET    /api/auto-categories?filter=all&current_page=<page>
GET    /api/auto-categories?filter=level
GET    /api/auto-categories?filter=parent&level=<level>
GET    /api/auto-categories?filter=title&title=<title>&actual_title=<actualTitle>
GET    /api/auto-categories?filter=product-category
GET    /api/auto-categories?filter=section-block
POST   /api/auto-categories
PUT    /api/auto-categories/<id>
DELETE /api/auto-categories/<id>
POST   /api/auto-categories/bulk-delete
DELETE /api/categories
GET    /api/categories/<id>/attribute-collections
```

Brands, variants, attributes, collections:

```text
GET    /api/brands
GET    /api/brands/<id>
POST   /api/brands
PATCH  /api/brands/<id>
DELETE /api/brands/<id>

GET    /api/variants
GET    /api/variants/<id>
POST   /api/variants
PUT    /api/variants/<id>
DELETE /api/variants/<id>

GET    /api/attributes
GET    /api/attributes/<id>
POST   /api/attributes
PUT    /api/attributes/<id>
DELETE /api/attributes/<id>

GET    /api/attribute-collections
GET    /api/attribute-collections/<id>
POST   /api/attribute-collections
DELETE /api/attribute-collections/<id>
GET    /api/attribute-collections/category
POST   /api/attribute-collections/<collectionId>
PATCH  /api/attribute-collections/<collectionId>/<attributeId>
DELETE /api/attribute-collections/<collectionId>/<attributeId>
```

Orders:

```text
GET    /api/admin/orders
GET    /api/admin/orders?status=<status>&search=<search>&startDate=<date>&endDate=<date>
GET    /api/admin/orders/<id>
PUT    /api/admin/orders/<id>/status
DELETE /api/admin/orders/<id>
```

Home layout:

```text
GET    /api/content-blocks
GET    /api/content-blocks/<id>
POST   /api/content-blocks
PATCH  /api/content-blocks/<id>

GET    /api/home-sections
GET    /api/home-sections/<id>
POST   /api/home-sections
PUT    /api/home-sections/<id>
PUT    /api/home-sections/reorder
DELETE /api/home-sections/<id>
GET    /api/home-sections/references/<type>
PUT    /api/home-sections/<id>/banners
DELETE /api/home-sections/<id>/banners/<dbIndex>
```

For exact request payloads and response fields, use `ADMIN_PANEL_OVERVIEW.md` and the frontend hook/page files.

## 13. Run production build

Before handing off or deploying:

```bash
npm run build
```

Then:

```bash
npm run start
```

The production build requires the same `NEXT_PUBLIC_BACKEND_URL` configuration that the browser will use.

Run lint:

```bash
npm run lint
```

The repository currently has existing lint/build warnings or failures in some areas. Record the exact command output before and after a change rather than assuming the current baseline is clean.

## 14. Add a new admin page

1. Create the page under `app/(admin)/admin/<page-name>/page.jsx`.
2. Add supporting components/hooks in the same feature folder.
3. Use the backend URL from `process.env.NEXT_PUBLIC_BACKEND_URL`.
4. Use `withCredentials: true` for authenticated backend calls.
5. Add a route entry to `data/adminRouteData.js` if it should appear in the sidebar or use page title/breadcrumb metadata.
6. Set `sidebar: true` only if it should appear in the sidebar.
7. Set `slug` to the final pathname segment expected by `useRoute`.
8. Test auth redirect, loading, empty, error, create/update/delete, and browser back/forward behavior.

Important:

- `adminRouteData.js` is not route generation.
- `useRoute.js` currently matches only the last pathname segment.
- A route without metadata may have an undefined page title/icon or null breadcrumb entry.
- Standalone `/admin/attributes` is currently not in `adminRouteData`.
- Actual variant-management route is `/admin/variants/variant-management`, while route metadata currently contains `/admin/variant-management`.

## 15. Common setup problems

### Sign-in succeeds but verify fails

- Check `/api/admin-users/verify` response.
- Confirm browser cookie exists.
- Confirm CORS credentials.
- Confirm cookie SameSite/Secure/domain settings.
- Confirm frontend origin is allowed.
- Confirm backend verifies the same cookie/session it creates.

### Browser redirects to `/admin/sign-in`

- Admin verify failed.
- Cookie missing, expired, rejected, or not sent.
- Backend CORS/cookie settings are wrong.
- Backend verify endpoint returned an error.

### Requests fail with CORS

- Add exact frontend origin to backend CORS allow-list.
- Enable credentials.
- Use exact protocol/host/port.
- Restart backend after CORS changes.

### Requests fail with Network Error

- Confirm backend is running.
- Confirm `NEXT_PUBLIC_BACKEND_URL`.
- Confirm no trailing slash mismatch.
- Confirm port and protocol.
- Check backend logs.

### `/admin/products` stays blank

- Admin provider is waiting for verify.
- Check `/api/admin-users/verify`.
- Check browser Console/Network.
- Confirm backend response contains `res.data.user`.

### Page title/breadcrumb missing

- `useRoute.js` uses last-segment matching.
- Route metadata entry may be missing.
- `adminRouteData.js` may contain a wrong path.
- Standalone attributes are currently missing from metadata.

### Import/export/download fails

- Check backend export/import endpoints.
- Confirm browser download response type.
- Confirm selected product IDs/category IDs.
- Confirm backend authentication cookie is sent.

### Category/product create/update fails

- Inspect `FormData` fields in `useProducts.js` or `useCategories.js`.
- Confirm backend field names and required values.
- Confirm image file handling.
- Confirm category/brand/variant IDs.
- Check backend validation response.

## 16. Handoff checklist

Before handing the admin frontend to another developer:

- Backend URL configured
- Backend running and reachable
- CORS credentials configured
- Admin cookie/session working
- Admin account available
- Sign-in redirects to `/admin/products`
- Verify succeeds on refresh
- Logout redirects to `/admin/sign-in`
- Products/categories/brands/users/orders/home-layout reachable
- Standalone attributes decision made
- Route metadata mismatch decision made
- Build/lint baseline recorded
- Backend schema/controller contracts verified
- Exact deployment cookie/SameSite/Secure settings documented
