# Module: Advertisements

## Status

Planned — not implemented.

## Purpose

Manage and display sidebar and banner advertisements on the public website.

## Ad Slots

| Slot ID | Location | Description |
|---|---|---|
| `sidebar` | Right sidebar | Block ad on article and listing pages |
| `banner` | Below header or above footer | Full-width banner ad |

## Backend Files (Planned)

```text
apps/api/src/advertisements/
├── advertisements.module.ts
├── advertisements.controller.ts
├── advertisements.service.ts
├── entities/advertisement.entity.ts
└── dto/
```

## API Endpoints

### Public

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/ads/:slot` | Get active ad for slot (sidebar/banner) |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/admin/ads` | List all ads |
| POST | `/api/v1/admin/ads` | Create ad |
| PUT | `/api/v1/admin/ads/:id` | Update ad |
| DELETE | `/api/v1/admin/ads/:id` | Delete ad |
| PATCH | `/api/v1/admin/ads/:id/toggle` | Activate/deactivate |

## Advertisement Entity Fields

| Field | Type | Notes |
|---|---|---|
| id | UUID | |
| name | string | Internal label |
| slot | enum | SIDEBAR, BANNER |
| content | text | HTML snippet or ad code |
| imageUrl | string | Optional image ad |
| linkUrl | string | Optional click-through URL |
| isActive | boolean | |
| startDate | timestamp | Optional schedule start |
| endDate | timestamp | Optional schedule end |
| createdAt | timestamp | |
| updatedAt | timestamp | |

## Business Rules

- BR-006: Inactive ads do not render on public site
- Only one active ad per slot at a time (or rotate — configurable)
- Scheduled ads outside date range treated as inactive
- Ad rendering must not break mobile layout

## Frontend Components

| Component | File |
|---|---|
| SidebarAd | `components/ads/SidebarAd.tsx` |
| BannerAd | `components/ads/BannerAd.tsx` |

## Related Documents

- [public-website.md](./public-website.md)
- [admin.md](./admin.md)

## Acceptance Criteria

- [ ] Sidebar and banner slots render on public pages
- [ ] Inactive ads do not display
- [ ] Admin can create, edit, activate/deactivate ads
- [ ] Mobile layout not broken by ad content
