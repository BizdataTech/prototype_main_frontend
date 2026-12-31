# Admin Panel Handoff Overview

This document describes the admin panel as it exists in the current frontend workspace. It is intended to let a new developer continue the work without reconstructing the application from scratch.

## 1. Admin panel purpose

The admin panel is a cookie-authenticated management UI for the e-commerce frontend. It currently manages:

- Products, product imports/exports, categories, brands, users, and orders
- Global variants and standalone attributes
- Attribute collections and category-linked attribute collections
- Home-page content blocks and ordered home-page sections
- Admin sign-in/sign-up and admin cookie verification/logout
- Order notifications in the sidebar

The frontend does not own the database. Most records are loaded from, created in, updated in, or deleted from the backend through `NEXT_PUBLIC_BACKEND_URL`.

## 2. Current route map

The application route group is `app/(admin)`. The admin-auth route group is `app/(admin-auth)`.

| URL | File | Main responsibility |
|---|---|---|
| `/admin` | `app/(admin)/admin/page.jsx` | Redirects to `/admin/products`. |
| `/admin/sign-in` | `app/(admin-auth)/admin/sign-in/page.jsx` | Admin login; posts credentials and receives an HTTP-only cookie. |
| `/admin/sign-up` | `app/(admin-auth)/admin/sign-up/page.jsx` | Creates an admin account. |
| `/admin/products` | `app/(admin)/admin/products/page.jsx` | Product list, search/pagination, delete/bulk delete, import/export. |
| `/admin/products/product-management?id=<id>` | `app/(admin)/admin/products/product-management/page.jsx` | Create or update a product. Without `id`, create mode; with `id`, update mode. |
| `/admin/categories` | `app/(admin)/admin/categories/page.jsx` | Category list, pagination, search, bulk delete. |
| `/admin/categories/category-management?action=create` | `app/(admin)/admin/categories/category-management/page.jsx` | Create a category. |
| `/admin/categories/category-management?action=update&category_id=<id>` | same page | Update a category. |
| `/admin/attribute-collections` | `app/(admin)/admin/attribute-collections/page.jsx` | List/create attribute collections. |
| `/admin/attribute-collections/collection?id=<id>` | `app/(admin)/admin/attribute-collections/collection/page.jsx` | Manage attributes/options inside one collection. |
| `/admin/attributes` | `app/(admin)/admin/attributes/page.jsx` | Standalone attribute list and delete. |
| `/admin/attributes/attribute-management?action=create` | `app/(admin)/admin/attributes/attribute-management/page.jsx` | Create a standalone attribute. |
| `/admin/attributes/attribute-management?action=update&id=<id>` | same page | Update a standalone attribute. |
| `/admin/variants` | `app/(admin)/admin/variants/page.jsx` | Global variant definition list and delete. |
| `/admin/variants/variant-management?action=create` | `app/(admin)/admin/variants/variant-management/page.jsx` | Create a global variant definition. |
| `/admin/variants/variant-management?action=update&id=<id>` | same page | Update a global variant definition. |
| `/admin/brands` | `app/(admin)/admin/brands/page.jsx` | Brand list, create/update modal/form, delete. |
| `/admin/users` | `app/(admin)/admin/users/page.jsx` | Customer list, status toggle, delete. |
| `/admin/orders` | `app/(admin)/admin/orders/page.jsx` | Order list, filters, pagination, delete. |
| `/admin/orders/order-management?orderId=<id>` | `app/(admin)/admin/orders/order-management/page.jsx` | Order detail and order/payment status update. |
| `/admin/home-layout` | `app/(admin)/admin/home-layout/page.jsx` | Content blocks plus ordered home sections. |
| `/admin/home-layout/section-management?type=<type>` | `app/(admin)/admin/home-layout/section-management/page.jsx` | Create a home section. |
| `/admin/home-layout/section-management?edit=<id>&type=<type>` | same page | Update an existing home section. |

## 3. Route metadata and sidebar configuration

`data/adminRouteData.js` defines sidebar entries, page titles, icons, breadcrumbs, and route slugs.

Current sidebar entries:

1. Products
2. Categories
3. Attributes (`/admin/attribute-collections`)
4. Variants
5. Brands
6. Users
7. Home Layout
8. Orders

The standalone `/admin/attributes` page is **not** in `adminRouteData`, and the sidebar Attributes link points to `/admin/attribute-collections`, not `/admin/attributes`.

The route metadata also contains this mismatch:

- `adminRouteData` has `variant-management` with path `/admin/variant-management`.
- The actual page is `/admin/variants/variant-management`.
- The route metadata can still find the page title because `useRoute` compares only the last path segment (`variant-management`), but the breadcrumb path for that segment is wrong.

`app/(admin)/admin/useRoute.js`:

- Reads `usePathname()`.
- Splits the pathname and removes `admin`.
- Uses the last segment as `current_route`.
- Finds route metadata with `slug === current_route`.
- Builds breadcrumbs from every route segment.
- Logs route/breadcrumb values to the console.

Consequences:

- `/admin/attributes` has no page title or breadcrumb metadata.
- `/admin/attributes/attribute-management` has no page title metadata.
- A route with a missing metadata entry produces `undefined` title/icon or `null` breadcrumb entry.
- `useRoute` is not a full pathname matcher; it is a last-segment matcher.

## 4. Authentication and layout

### Admin provider

`app/(admin)/AdminContext.jsx`

- Creates `AdminContext`.
- `adminUser` starts as `null`.
- On mount, calls `GET /api/admin-users/verify` with `withCredentials: true`.
- Sets `adminUser` to `res.data.user` when valid.
- Sets `adminUser` to `false` on any error.
- Exposes `{ adminUser, setAdminUser }`.

The provider is mounted by `app/(admin)/layout.jsx`.

### Admin layout

`app/(admin)/AdminLayout.jsx`

- Reads `adminUser` from context.
- When `adminUser === false`, redirects to `/admin/sign-in`.
- While `adminUser === null`, renders nothing.
- When authenticated, renders:
  - `Toaster`
  - `Sidebar`
  - page title from `useRoute`
  - breadcrumbs from `useRoute`
  - current page children

The layout wraps all routes in `app/(admin)`, including `/admin` and admin pages.

### Sign-in

`app/(admin-auth)/admin/sign-in/page.jsx`

- Uses `react-hook-form`.
- Posts `{ email, password }` to `POST /api/admin-users/sign-in`.
- Uses `withCredentials: true`.
- On success, resets the form, shows a success toast, and redirects to `/admin/products`.
- On 401, shows the backend message.
- Other errors are not explicitly handled by a user-facing toast.

### Sign-up

`app/(admin-auth)/admin/sign-up/page.jsx`

- Uses `react-hook-form`.
- Posts `{ username, email, password }` to `POST /api/admin-users/sign-up`.
- Uses `credentials: "include"`.
- Handles 400 by showing `result.message`.
- Throws for other non-OK responses, then shows a generic account creation failure toast.

### Logout

`components/admin/Sidebar.jsx`

- Posts to `POST /api/admin-users/logout` with credentials.
- Sets `adminUser` to `null`.
- Redirects to `/admin/sign-in`.
- Shows a generic logout failure toast if the request fails.

## 5. Shared admin components

| File | Responsibility |
|---|---|
| `components/admin/Sidebar.jsx` | Sidebar links, active slug state, logout, order notification bell. |
| `components/admin/OrderNotificationBell.jsx` | Polls orders, compares against `admin_last_seen_order_time`, shows order notifications/dropdown. |
| `components/admin/AdminSectionTitle.jsx` | Page title/icon header. |
| `components/admin/AdminBreadCrumbs.jsx` | Breadcrumb rendering. |
| `components/admin/SearchSections.jsx` | Search input control used by list pages. |
| `components/admin/LoadingButton.jsx` | Submit button with loading text/spinner state. |
| `components/admin/LoadingRow.jsx` | Table loading row/skeleton. |
| `components/admin/TableEmptyRow.jsx` | Empty table row state. |
| `components/admin/ModalDeleteButton.jsx` | Confirmation modal/action for deletion. |
| `components/admin/InputLabel.jsx` | Form label/error wrapper. |
| `components/admin/ImageCropper.jsx` | Image selection/crop/upload UI used by products, brands, banners, and categories. |
| `components/admin/ShimmerContainer.jsx` | Shimmer/loading container. |
| `components/admin/AdminElseBlock.jsx` | Error/empty block used by product list. |

`app/(admin)/hooks/useMouseClick.js` is a global outside-click hook used by home-layout category UI.

## 6. Module-by-module current behavior

### Products

Files:

- `app/(admin)/admin/products/page.jsx`
- `app/(admin)/admin/products/Product.jsx`
- `app/(admin)/admin/products/useProducts.js`
- `app/(admin)/admin/products/product-management/page.jsx`
- `app/(admin)/admin/products/product-management/Attributes.jsx`
- `app/(admin)/admin/products/product-management/CategoryList.jsx`
- `app/(admin)/admin/products/product-management/getInputField.jsx`
- `app/(admin)/admin/products/product-management/ImageModal.jsx`
- `app/(admin)/admin/products/product-management/Images.jsx`
- `app/(admin)/admin/products/product-management/ProductVariantHandle.jsx`
- `app/(admin)/admin/products/product-management/Variants.jsx`

Product list behavior:

- Fetches admin product pages from `GET /api/products?filter=admin-products&current_page=<page>`.
- Supports search query.
- Supports individual delete and bulk delete.
- Supports product CSV import through `POST /api/products/import`.
- Supports export for selected products, all products, Simple products, Variable products, or category-selected products.
- Uses `Product.jsx` rows and shared loading/empty components.

Product create/update behavior:

- `product-management/page.jsx` reads `id` from search params.
- `useProducts(id)` loads one product with `GET /api/products/<id>?admin=true`.
- Loads all global variants with `GET /api/variants`.
- Loads category choices with `GET /api/auto-categories?filter=product-category`.
- Loads brands with `GET /api/brands`.
- Loads category-linked attribute collections with `GET /api/categories/<categoryId>/attribute-collections`.
- General fields are `product_title`, `description`, `price`, `sale_price`, `stock`, `product_type`, `sku`, `status`.
- `product_type` is Simple or Variable.
- Variable products use `activeAttributes`, `selectedValues`, generated `variations`, and variation-specific fields.
- Category-linked attributes are kept as a separate original feature.
- Create sends `POST /api/products` with `FormData`.
- Update sends `PATCH /api/products/<id>` with `FormData`.
- Image handling is split across `Images.jsx` and `ImageModal.jsx`.
- `Variants.jsx` and `ProductVariantHandle.jsx` handle global variant selection and variation generation.

Important product data states in `useProducts.js`:

- `generalData`
- `selectedCategory`
- `selectedBrand`
- `categories`
- `brands`
- `images`
- `errors`
- `attributes`
- `attributeValues`
- `allAvailableVariants`
- `activeAttributes`
- `variations`
- `product`
- `updateData`

### Categories

Files:

- `app/(admin)/admin/categories/page.jsx`
- `app/(admin)/admin/categories/useCategories.js`
- `app/(admin)/admin/categories/category-management/page.jsx`
- `app/(admin)/admin/categories/category-management/AttributeSection.jsx`
- `app/(admin)/admin/categories/category-management/VariantSection.jsx`

Category list behavior:

- Fetches `GET /api/auto-categories?filter=all&current_page=<page>`.
- Supports pagination.
- Supports category delete and bulk delete.
- `deleteAll` calls `DELETE /api/categories`.
- Category rows are rendered directly in `page.jsx`.

Category create/update behavior:

- `category-management/page.jsx` reads `action` and `category_id`.
- `useCategories()` reads the same search params.
- Update fetches `GET /api/auto-categories/<category_id>`.
- Category fields: `title`, `level`, `parent`, `slug`, `description`, `status`, `image`, `variants`.
- `actualCategoryTitle` and `categoryTitle` are separate values used for duplicate/title checks.
- `selectedLevel` and `selectedParent` control hierarchy.
- `fetchLevels()` calls `GET /api/auto-categories?filter=level`.
- `fetchVariants()` calls `GET /api/variants`.
- Parent choices call `GET /api/auto-categories?filter=parent&level=<level>`.
- Title checks call `GET /api/auto-categories?filter=title&title=<title>&actual_title=<actualTitle>`.
- Create uses `POST /api/auto-categories`.
- Update uses `PUT /api/auto-categories/<id>`.
- `AttributeSection.jsx` loads category attribute collections from `GET /api/attribute-collections/category`.
- `VariantSection.jsx` assigns global variants to a category.

Category image handling:

- `handleImageFile()` stores a browser object URL preview.
- `imageFile` is sent through `FormData`.
- Existing `image` is kept for update mode.

### Attribute collections

Files:

- `app/(admin)/admin/attribute-collections/page.jsx`
- `app/(admin)/admin/attribute-collections/useAttributeCollection.js`
- `app/(admin)/admin/attribute-collections/components/Register.jsx`
- `app/(admin)/admin/attribute-collections/components/TableRow.jsx`
- `app/(admin)/admin/attribute-collections/collection/page.jsx`
- `app/(admin)/admin/attribute-collections/collection/useCollection.js`
- `app/(admin)/admin/attribute-collections/collection/components/Attribute.jsx`
- `app/(admin)/admin/attribute-collections/collection/components/AttributeList.jsx`
- `app/(admin)/admin/attribute-collections/collection/components/CreateButton.jsx`
- `app/(admin)/admin/attribute-collections/collection/components/Form.jsx`
- `app/(admin)/admin/attribute-collections/collection/components/Options.jsx`

Behavior:

- Collection list loads `GET /api/attribute-collections`.
- `Register.jsx` creates a collection with `POST /api/attribute-collections`, then redirects to its collection page.
- `TableRow.jsx` deletes a collection with `DELETE /api/attribute-collections/<id>`.
- Collection detail reads `GET /api/attribute-collections/<id>`.
- `Form.jsx` creates/updates collection attributes/options.
- `Attribute.jsx` deletes an attribute inside a collection.
- `Options.jsx` manages option values.
- `AttributeList.jsx` renders collection attributes.
- `CreateButton.jsx` opens/starts creation UI.

This is separate from standalone `/admin/attributes`.

### Standalone attributes

Files:

- `app/(admin)/admin/attributes/page.jsx`
- `app/(admin)/admin/attributes/useAttributes.js`
- `app/(admin)/admin/attributes/attribute-management/page.jsx`

Behavior:

- List loads `GET /api/attributes`.
- Create/update uses `POST /api/attributes` or `PUT /api/attributes/<id>`.
- Update loads `GET /api/attributes/<id>`.
- Delete uses `DELETE /api/attributes/<id>`.
- The create/update page reads `action` and `id`.
- The standalone attributes page is not represented in `adminRouteData` or sidebar.

### Global variants

Files:

- `app/(admin)/admin/variants/page.jsx`
- `app/(admin)/admin/variants/useVariants.js`
- `app/(admin)/admin/variants/VariantRow.jsx`
- `app/(admin)/admin/variants/variant-management/page.jsx`

Behavior:

- List loads `GET /api/variants`.
- Create/update uses `POST /api/variants` or `PUT /api/variants/<id>`.
- Update loads `GET /api/variants/<id>`.
- Delete uses `DELETE /api/variants/<id>`.
- A variant definition contains a title/color plus possible values.
- Product create/update fetches all variants and uses them for WooCommerce-style variable product attributes.
- Category create/update also fetches variants and assigns selected variants.

### Brands

Files:

- `app/(admin)/admin/brands/page.jsx`
- `app/(admin)/admin/brands/useBrand.js`
- `app/(admin)/admin/brands/Brand.jsx`
- `app/(admin)/admin/brands/BrandForm.jsx`

Behavior:

- List loads `GET /api/brands`.
- Create/update form loads one brand with `GET /api/brands/<id>`.
- Create sends `POST /api/brands` with `FormData`.
- Update sends `PATCH /api/brands/<id>` with `FormData`.
- Delete uses `DELETE /api/brands/<id>`.
- `BrandForm.jsx` includes image crop/upload handling.
- `Brand.jsx` renders a brand row and delete action.

### Users

Files:

- `app/(admin)/admin/users/page.jsx`
- `app/(admin)/admin/users/useUsers.js`
- `app/(admin)/admin/users/User.jsx`

Behavior:

- List loads `GET /api/admin-users/clients`.
- `User.jsx` toggles status through `PATCH /api/admin-users/clients/<id>/status`.
- Delete uses `DELETE /api/admin-users/clients/<id>`.
- The page is for customer/client accounts, not admin account creation.
- Admin account creation is handled by `/admin/sign-up`.

### Orders

Files:

- `app/(admin)/admin/orders/page.jsx`
- `app/(admin)/admin/orders/useOrders.js`
- `app/(admin)/admin/orders/order-management/page.jsx`

Behavior:

- List loads `GET /api/admin/orders?status=<...>&search=<...>&startDate=<...>&endDate=<...>`.
- Status filter is "All" by default or a selected order status.
- Search, start date, and end date are appended as query params.
- `useOrders()` has current/total page state, but the current list request does not append `current_page`.
- `updateOrder()` sends `PUT /api/admin/orders/<id>/status` with `{ orderStatus, paymentStatus }`.
- `deleteOrder()` sends `DELETE /api/admin/orders/<id>`.
- Order detail loads `GET /api/admin/orders/<id>`.
- Order detail updates status/payment status with `PUT /api/admin/orders/<id>/status`.
- `OrderNotificationBell.jsx` polls `GET /api/admin/orders` and compares returned order times with `admin_last_seen_order_time`.

### Home layout

Files:

- `app/(admin)/admin/home-layout/page.jsx`
- `app/(admin)/admin/home-layout/Contents.jsx`
- `app/(admin)/admin/home-layout/Sections.jsx`
- `app/(admin)/admin/home-layout/components/Category.jsx`
- `app/(admin)/admin/home-layout/modals/BlockModal.jsx`
- `app/(admin)/admin/home-layout/modals/useModal.js`
- `app/(admin)/admin/home-layout/section-management/page.jsx`
- `app/(admin)/admin/home-layout/section-management/homebanner/Banner.jsx`
- `app/(admin)/admin/home-layout/section-management/homebanner/Section.jsx`
- `app/(admin)/admin/home-layout/section-management/product-listing/Section.jsx`

Home layout page behavior:

- `Contents.jsx` loads content blocks with `GET /api/content-blocks`.
- `BlockModal.jsx` creates/updates a content block.
- `Category.jsx` loads category choices for section-block product selection.
- `Sections.jsx` loads ordered home sections with `GET /api/home-sections`.
- Sections are sorted by `order`.
- Delete uses `DELETE /api/home-sections/<id>`.
- Toggle active uses `PUT /api/home-sections/<id>` with `{ active }`.
- Reorder uses `PUT /api/home-sections/reorder` with ordered IDs.
- Section types currently recognized by labels:
  - `hero_banner`
  - `mid_page_banner`
  - `product_listing`

Content block behavior:

- List: `GET /api/content-blocks`
- Detail: `GET /api/content-blocks/<id>`
- Create: `POST /api/content-blocks`
- Update: `PATCH /api/content-blocks/<id>`
- Content blocks are product batches labelled as trending/new arrivals/featured/etc.

Section create/update behavior:

- `section-management/page.jsx` reads `type` and `edit`.
- `homebanner/Section.jsx` handles home banner creation/update.
- `homebanner/Banner.jsx` handles individual banner references and image crop.
- `product-listing/Section.jsx` handles product listing section creation/update.
- Existing section loads `GET /api/home-sections/<id>`.
- References load `GET /api/home-sections/references/<type>`.
- Create uses `POST /api/home-sections`.
- Update uses `PUT /api/home-sections/<id>`.
- Banner delete uses `DELETE /api/home-sections/<id>/banners/<dbIndex>`.
- Banner update uses `PUT /api/home-sections/<id>/banners`.
- `useModal.js` loads products for category selections with `GET /api/products?filter=admin-products-category&category=<id>`.

## 7. API endpoint map

All URLs below are relative to `NEXT_PUBLIC_BACKEND_URL`.

### Authentication/admin users

- `GET /api/admin-users/verify`
- `POST /api/admin-users/sign-in`
- `POST /api/admin-users/sign-up`
- `POST /api/admin-users/logout`
- `GET /api/admin-users/clients`
- `PATCH /api/admin-users/clients/<id>/status`
- `DELETE /api/admin-users/clients/<id>`

### Products

- `GET /api/products?filter=admin-products&current_page=<page>`
- `GET /api/products/<id>?admin=true`
- `POST /api/products`
- `PATCH /api/products/<id>`
- `DELETE /api/products/<id>`
- `POST /api/products/bulk-delete`
- `POST /api/products/import`
- `GET /api/products/export`
- `GET /api/products/export?ids=<ids>`
- `GET /api/products/export?type=Simple`
- `GET /api/products/export?type=Variable`
- `GET /api/products/export?category=<id>`
- `GET /api/products?filter=admin-products-category&category=<id>`

### Categories

- `GET /api/auto-categories/<id>`
- `GET /api/auto-categories?filter=all&current_page=<page>`
- `GET /api/auto-categories?filter=level`
- `GET /api/auto-categories?filter=parent&level=<level>`
- `GET /api/auto-categories?filter=title&title=<title>&actual_title=<actualTitle>`
- `GET /api/auto-categories?filter=product-category`
- `GET /api/auto-categories?filter=section-block`
- `POST /api/auto-categories`
- `PUT /api/auto-categories/<id>`
- `DELETE /api/auto-categories/<id>`
- `POST /api/auto-categories/bulk-delete`
- `DELETE /api/categories`
- `GET /api/categories/<id>/attribute-collections`

### Brands

- `GET /api/brands`
- `GET /api/brands/<id>`
- `POST /api/brands`
- `PATCH /api/brands/<id>`
- `DELETE /api/brands/<id>`

### Variants

- `GET /api/variants`
- `GET /api/variants/<id>`
- `POST /api/variants`
- `PUT /api/variants/<id>`
- `DELETE /api/variants/<id>`

### Standalone attributes

- `GET /api/attributes`
- `GET /api/attributes/<id>`
- `POST /api/attributes`
- `PUT /api/attributes/<id>`
- `DELETE /api/attributes/<id>`

### Attribute collections

- `GET /api/attribute-collections`
- `GET /api/attribute-collections/<id>`
- `POST /api/attribute-collections`
- `DELETE /api/attribute-collections/<id>`
- `GET /api/attribute-collections/category`
- `POST /api/attribute-collections/<collectionId>`
- `PATCH /api/attribute-collections/<collectionId>/<attributeId>`
- `DELETE /api/attribute-collections/<collectionId>/<attributeId>`

### Orders

- `GET /api/admin/orders`
- `GET /api/admin/orders?status=<status>&search=<search>&startDate=<date>&endDate=<date>`
- `GET /api/admin/orders/<id>`
- `PUT /api/admin/orders/<id>/status`
- `DELETE /api/admin/orders/<id>`

### Home layout

- `GET /api/content-blocks`
- `GET /api/content-blocks/<id>`
- `POST /api/content-blocks`
- `PATCH /api/content-blocks/<id>`
- `GET /api/home-sections`
- `GET /api/home-sections/<id>`
- `POST /api/home-sections`
- `PUT /api/home-sections/<id>`
- `PUT /api/home-sections/reorder`
- `DELETE /api/home-sections/<id>`
- `GET /api/home-sections/references/<type>`
- `PUT /api/home-sections/<id>/banners`
- `DELETE /api/home-sections/<id>/banners/<dbIndex>`

## 8. Data contracts and state shapes

The backend is the source of truth. The following shapes are the frontend's current expectations.

### Product

General fields:

- `_id`
- `product_title`
- `description`
- `price`
- `sale_price`
- `stock`
- `product_type`: `Simple` or `Variable`
- `sku`
- `status`
- `category`
- `brand`
- `images`
- `attributes`
- `attributeValues`
- `variations`

Variable product state:

- `allAvailableVariants`: global variant definitions from `/api/variants`
- `activeAttributes`: `{ variantId, title, color, values, selectedValues, usedForVariations }`
- `variations`: generated rows containing selected attribute combinations and variation-specific fields

### Category

- `_id`
- `title`
- `level`
- `parent`
- `slug`
- `description`
- `status`
- `image`
- `variants`
- `attributeCollection`

### Variant definition

- `_id`
- `title`
- `color`
- `values`: array of possible values

### Standalone attribute

The frontend sends/reads an attribute payload through `/api/attributes`. The exact backend fields should be verified in `useAttributes.js` and the attribute-management page before adding fields.

### Attribute collection

- `_id`
- collection name/title fields
- attributes array
- each attribute contains options/values

The exact collection payload should be verified in `collection/components/Form.jsx`, `Options.jsx`, and `useCollection.js`.

### Brand

- `_id`
- brand title/name fields
- logo/image

The exact payload should be verified in `BrandForm.jsx`.

### Client/user

- `_id`
- account identity fields
- status

The exact fields are rendered in `User.jsx`.

### Order

The order list/detail UI expects:

- `_id`
- customer/contact fields
- order items
- totals
- order status
- payment status
- dates

The exact shape should be verified in `orders/page.jsx` and `orders/order-management/page.jsx`.

### Content block

- `_id`
- title/label
- slug
- product batch/reference fields

The exact payload is controlled by `BlockModal.jsx`.

### Home section

- `_id`
- `section_type`
- `order`
- `active`
- section-specific banner/product listing configuration

## 9. Data flow

### Authentication flow

1. `AdminProvider` mounts.
2. `GET /api/admin-users/verify` runs with credentials.
3. Valid cookie -> `adminUser` receives backend user.
4. Invalid/missing cookie -> `adminUser` becomes `false`.
5. `AdminLayout` redirects false users to `/admin/sign-in`.
6. Authenticated users see the sidebar and current page.
7. Logout posts to the backend, clears context, and redirects.

### List page flow

1. Page or custom hook initializes state.
2. Page calls a backend endpoint.
3. Response is stored in component/hook state.
4. Shared loading/empty/table components render states.
5. Create/update/delete action calls the backend.
6. Page refetches or updates local state.

### Product create/update flow

1. `product-management/page.jsx` reads `id`.
2. `useProducts(id)` loads product, variants, categories, brands, and category attributes.
3. Form state is populated from `generalData`, category/brand selection, attributes, and variations.
4. Submit builds `FormData`.
5. Create uses POST or update uses PATCH.
6. Success redirects to `/admin/products`.

### Category create/update flow

1. `category-management/page.jsx` reads `action/category_id`.
2. `useCategories()` loads existing category for update.
3. It loads levels, parents, global variants, and title checks.
4. Submit creates/updates category through auto-category endpoints.
5. Attribute and variant sections assign category-linked data.

### Home layout flow

1. `/admin/home-layout` loads content blocks and home sections.
2. Content block modal creates/updates product batches.
3. Section list supports delete/toggle/reorder.
4. Section management reads `type` or `edit`.
5. Banner or product-listing editor loads existing section/reference data.
6. Submit creates or updates `/api/home-sections`.

## 10. Styling and framework

- Next.js App Router
- React 19
- Next.js 16
- Tailwind CSS 4 through PostCSS
- `axios` for most authenticated API calls
- `fetch` in category/product list/import paths
- `react-hook-form` for forms
- `sonner` for toasts
- `phosphor-react` for icons
- FontAwesome loaded through existing CSS/classes
- `SWR` is installed but not the primary admin data pattern
- `zod`/resolver are installed; admin forms do not consistently use them

Main style files:

- `app/(admin)/admin.css`
- `app/(admin-auth)/admin/authenticate.css`
- Tailwind utility classes throughout admin components/pages

## 11. Current handoff caveats

These are code-level facts a successor should verify before changing behavior.

1. `adminRouteData.js` is incomplete for standalone attributes.
2. The sidebar Attributes entry points to attribute collections, while standalone attributes have a separate route.
3. `variant-management` metadata path is `/admin/variant-management`, but the actual route is `/admin/variants/variant-management`.
4. `useRoute.js` only matches the last URL segment. It does not use the full route path.
5. `useRoute.js` logs route/breadcrumb values to the console.
6. `AdminContext` catches every verify error and sets `adminUser` to false. It does not distinguish network failures from invalid cookies.
7. Sign-in only shows a 401 message; other errors are silently/not explicitly handled.
8. Logout catches errors and shows a generic toast, but the catch logs `err.response?.data?.message`.
9. `useOrders()` has current/total page state and page controls, but `getAllOrders()` does not append `current_page`.
10. `getAllOrders()` sets `orders` to `[]` on error, which hides the distinction between empty results and failed requests.
11. Product and category hooks contain console logging and broad catch behavior; verify backend error contracts before refactoring.
12. `useProducts.js` is a large stateful hook with both category-linked attributes and WooCommerce-style global variants.
13. Category create/update uses `fetch` without credentials in several paths; verify whether the backend requires cookies.
14. Product create/update uses `FormData`; inspect `useProducts.js` submit logic before changing field names.
15. The exact backend schemas for attributes, collections, brands, orders, and content blocks should be verified against backend controllers/models.
16. `/admin/sign-up` is a public route in this frontend route group, but backend authorization for admin creation must be verified.
17. `adminRouteData` route metadata is not used to generate routes; it is used for sidebar/title/breadcrumb display.
18. `AdminLayout` returns nothing while auth verification is pending, so the page appears blank until verification completes.
19. `OrderNotificationBell` uses localStorage key `admin_last_seen_order_time`; the last-seen timestamp is local browser state.
20. `Sidebar` initializes `currentSlug` once with `useState(slug)` and updates on link click, but browser back/forward pathname changes may not update the state. Verify active highlighting behavior.

## 12. Full current file inventory

### Admin route group

- `app/(admin)/layout.jsx` - mounts `AdminProvider` and `AdminLayout`.
- `app/(admin)/AdminContext.jsx` - admin auth context.
- `app/(admin)/AdminLayout.jsx` - auth gate/sidebar/title/breadcrumb wrapper.
- `app/(admin)/admin.css` - admin-wide CSS.
- `app/(admin)/hooks/useMouseClick.js` - outside-click hook.
- `app/(admin)/admin/page.jsx` - redirects to products.
- `app/(admin)/admin/useRoute.js` - route title/breadcrumb helper.

### Products files

- `admin/products/page.jsx`
- `admin/products/Product.jsx`
- `admin/products/useProducts.js`
- `admin/products/product-management/page.jsx`
- `admin/products/product-management/Attributes.jsx`
- `admin/products/product-management/CategoryList.jsx`
- `admin/products/product-management/getInputField.jsx`
- `admin/products/product-management/ImageModal.jsx`
- `admin/products/product-management/Images.jsx`
- `admin/products/product-management/ProductVariantHandle.jsx`
- `admin/products/product-management/Variants.jsx`

### Categories files

- `admin/categories/page.jsx`
- `admin/categories/useCategories.js`
- `admin/categories/category-management/page.jsx`
- `admin/categories/category-management/AttributeSection.jsx`
- `admin/categories/category-management/VariantSection.jsx`

### Attribute collection files

- `admin/attribute-collections/page.jsx`
- `admin/attribute-collections/useAttributeCollection.js`
- `admin/attribute-collections/components/Register.jsx`
- `admin/attribute-collections/components/TableRow.jsx`
- `admin/attribute-collections/collection/page.jsx`
- `admin/attribute-collections/collection/useCollection.js`
- `admin/attribute-collections/collection/components/Attribute.jsx`
- `admin/attribute-collections/collection/components/AttributeList.jsx`
- `admin/attribute-collections/collection/components/CreateButton.jsx`
- `admin/attribute-collections/collection/components/Form.jsx`
- `admin/attribute-collections/collection/components/Options.jsx`

### Standalone attribute files

- `admin/attributes/page.jsx`
- `admin/attributes/useAttributes.js`
- `admin/attributes/attribute-management/page.jsx`

### Variant files

- `admin/variants/page.jsx`
- `admin/variants/useVariants.js`
- `admin/variants/VariantRow.jsx`
- `admin/variants/variant-management/page.jsx`

### Brand files

- `admin/brands/page.jsx`
- `admin/brands/useBrand.js`
- `admin/brands/Brand.jsx`
- `admin/brands/BrandForm.jsx`

### User files

- `admin/users/page.jsx`
- `admin/users/useUsers.js`
- `admin/users/User.jsx`

### Order files

- `admin/orders/page.jsx`
- `admin/orders/useOrders.js`
- `admin/orders/order-management/page.jsx`

### Home layout files

- `admin/home-layout/page.jsx`
- `admin/home-layout/Contents.jsx`
- `admin/home-layout/Sections.jsx`
- `admin/home-layout/components/Category.jsx`
- `admin/home-layout/modals/BlockModal.jsx`
- `admin/home-layout/modals/useModal.js`
- `admin/home-layout/section-management/page.jsx`
- `admin/home-layout/section-management/homebanner/Banner.jsx`
- `admin/home-layout/section-management/homebanner/Section.jsx`
- `admin/home-layout/section-management/product-listing/Section.jsx`

### Admin auth files

- `app/(admin-auth)/admin/sign-in/page.jsx`
- `app/(admin-auth)/admin/sign-up/page.jsx`
- `app/(admin-auth)/admin/authenticate.css`
- `app/(admin-auth)/components/Label.jsx`

### Shared admin components

- `components/admin/Sidebar.jsx`
- `components/admin/OrderNotificationBell.jsx`
- `components/admin/AdminSectionTitle.jsx`
- `components/admin/AdminBreadCrumbs.jsx`
- `components/admin/SearchSections.jsx`
- `components/admin/LoadingButton.jsx`
- `components/admin/LoadingRow.jsx`
- `components/admin/TableEmptyRow.jsx`
- `components/admin/ModalDeleteButton.jsx`
- `components/admin/InputLabel.jsx`
- `components/admin/ImageCropper.jsx`
- `components/admin/ShimmerContainer.jsx`
- `components/admin/AdminElseBlock.jsx`

### Route/config files

- `data/adminRouteData.js`
- `app/(admin)/admin/useRoute.js`

## 13. Recommended continuation order

1. Confirm backend schemas/controllers for attributes, collections, brands, orders, and content blocks.
2. Decide whether standalone `/admin/attributes` should appear in the sidebar or remain a hidden advanced page.
3. Fix `adminRouteData` for standalone attributes and the actual variant-management path.
4. Replace `useRoute` with full-path matching or explicit route records.
5. Add explicit error states for auth verify, sign-in, orders, products, and category requests.
6. Verify pagination for orders and product/category list endpoints.
7. Add focused tests for route metadata, auth redirect, product create/update payload, category create/update payload, and order status updates.
8. Only then refactor large hooks (`useProducts`, `useCategories`) into smaller data/form modules.
