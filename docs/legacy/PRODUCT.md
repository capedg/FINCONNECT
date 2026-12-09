# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Tenant organizations (the paying customer):** consulting firms and advisory practices in Latin America. Their administrators set up the platform, configure professionals and services, and manage daily operations.

**Professionals / Consultores:** the people delivering the service within an organization. They interact through their own agenda and availability views.

**Clients (usuarios finales):** people who discover and book appointments through a public booking page, or manage existing bookings through the client portal. No account required to book.

**Superadmin (platform operator):** the Fincconet team, managing organizations, billing plans, and platform health.

## Product Purpose

Fincconet is a multi-tenant SaaS platform that gives consulting firms and professional advisory organizations their own white-labeled scheduling infrastructure. An organization gets a public booking page at `/reservar/{slug}`, a complete internal management suite (professionals, services, availability, appointments), and a client-facing portal — all under their own brand identity. Success means an organization can run its full client-appointment operation inside Fincconet without needing a separate scheduling tool, CRM, or availability manager.

## Positioning

Unlike general-purpose scheduling tools (Calendly, Acuity), Fincconet is built for organizations, not individuals. Each tenant gets a complete internal operation — multiple professionals, multiple services with pricing and modality, configurable availability blocks, and an appointment history — rather than a single person's calendar link. The platform is built in Spanish, localized for the Latin American consulting market, and designed for the multi-professional firm rather than the solo practitioner.

## Operating Context

1. **Superadmin** creates organizations and assigns plans. Plans define capacity limits (max professionals, services, appointments/month).
2. **Org admin** configures the organization: adds professionals (linked to services), sets availability schedules and blocks, and manages existing clients.
3. **Clients** land on `reservar/{slug}`, pick a service and professional, choose an available slot, and confirm — no account required.
4. **Professionals** log in to view their agenda and manage their own availability.
5. **Org admin** monitors the dashboard: today's appointments, upcoming confirmed bookings, and aggregate stats.

## Capabilities and Constraints

- **Multi-tenancy:** each `Organization` has its own slug, logo, primary color, and scoped data (professionals, services, clients, appointments).
- **Plans:** `Plan` entities define `max_usuarios`, `max_profesionales`, `max_servicios`, `max_citas_mes`. Enforcement is the org admin's responsibility today (plan limits are stored but not yet hard-enforced in routes).
- **Appointment lifecycle:** `confirmada`, `cancelada`, and other states; supports reschedule and status update flows.
- **Service modality:** each service has a `modalidad` field (undecided values — in-person, virtual, etc.).
- **Auth:** login accepts email or `nombre` (full name) as identifier; registration uses a 2-step (client) or 3-step (professional) stepper.
- **Roles:** `superadmin`, `admin`, `professional`, `client` (also `user` treated as client).
- **Locale:** `es` (Colombian locale `es_CO` for Faker). All UI copy and validation messages in Spanish.
- **Stack:** Laravel 12 · PHP 8.2 · React 18 · Inertia.js · Tailwind CSS · Vite · SQLite (local dev).
- **Undecided:** hard plan-limit enforcement, email notification triggers, payment integration.

## Brand Commitments

- **Product name:** Fincconet. (The `.env` APP_NAME still reads "Consultorias" — needs updating.)
- **Language:** Spanish-first. All user-facing copy, error messages, and validation in Spanish.

## Evidence on Hand

- Full codebase at `C:\xampp\htdocs\Consultoria-main` (Laravel + React/Inertia).
- Auth surfaces (landing, login, register stepper) built and styled.
- Models: `Organization`, `User`, `Professional`, `Client`, `Service`, `Appointment`, `Availability`, `Plan`.
- Routes cover public booking, org-admin panel, professional agenda, client appointments, and superadmin management.
- No real production data, testimonials, or screenshots on file yet.

## Product Principles

1. **The organization owns its brand.** Fincconet is infrastructure; the tenant's name, logo, and color are what clients see on the booking page.
2. **Role-appropriate views.** Superadmin, org admin, professional, and client see completely different UIs — each person only has the tools their job actually needs.
3. **Friction-free public booking.** Clients should reach a confirmed appointment in as few steps as possible, with no account required.
4. **Plans as a growth path.** Capacity limits are structural — they incentivize organizations to graduate to larger plans as they scale.
5. **Spanish-first, LATAM-centered.** Copy, flows, and conventions match the Latin American consulting market, not a US SaaS template.

## Accessibility & Inclusion

No specific standard established. Spanish language is the primary inclusion lever for the target market.
