# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Parcel Composer: a tool to build Bpost (Belgian postal) parcel batches from an address book and export them as a Bpost-compatible CSV. Kotlin/Quarkus backend + React/TypeScript SPA, served together via the Quinoa extension. Auth is Google OIDC.

## Commands

Backend (Gradle, JDK 25, Kotlin 2.5.0, Quarkus 4.0, Gradle 9.9):
- `./gradlew quarkusDev` — dev mode; Quinoa also starts the webui dev server (port 3000) and proxies to it. Dev UI at http://localhost:8080/q/dev/
- `./gradlew build` — full build (also builds the webui via Quinoa, installing Node 16.17.0) and runs tests; this is what CI runs
- `./gradlew test` — backend tests only
- `./gradlew test --tests "be.aufildemescoutures.address_book.AddressBookServiceTest"` — single test class (append `.methodName` for one method)
- `./gradlew build -Dquarkus.package.type=native` — native image (Dockerfiles in `src/main/docker/`)

Frontend (run from `src/main/webui/`, a CRA-style ejected webpack/jest setup):
- `npm start` / `npm run build` / `npm test` (scripts in `scripts/`)

## Architecture

- **Backend** (`src/main/kotlin/be/aufildemescoutures/parcel_composer/`), organised by feature:
  - `address_book/` — `Address`/`AddressBook` (Panache-Kotlin entities on MariaDB), `AddressDto` (the API model, with entity mappers), `AddressBookApi` (REST `/address-book`, `@Authenticated`), `AddressBookService` (transactional logic), `AddressLoader` (`/address-loader`, bulk import with `TRUNCATE_AND_LOAD` / `MERGE` strategies).
  - `user/` — `UserId` derived from the OIDC principal name; every address-book operation is scoped per user.
  - `infrastructure/` — `BpostApi` (exposes the configured default sender header CSV line).
  - All REST endpoints are under the `/api/` prefix (`quarkus.resteasy-reactive.path`).
- **Frontend** (`src/main/webui/src/`): React 18 + MUI + Redux Toolkit. `app/parcelComposerApi.ts` is the single RTK Query API (base URL `/api/`, attaches the OIDC bearer token from `app/oidc.tsx`); feature folders (`Address/`, `AddressBook/`, `Parcel/`) inject endpoints into it. `Parcel/ParcelBasketSlice.ts` holds the parcel basket. `Adapters/ToBpostCSV.ts` generates the Bpost CSV client-side (must be ISO-8859-1 encoded, with the sender header from `/api/bpost/sender_header`).
- **API contract (OpenAPI, code-first):** the API speaks DTOs (`AddressDto`, `LoadingResultDto`, `UserInfo`), never JPA entities. SmallRye OpenAPI generates the spec from them; it is committed as `src/main/openapi/openapi.yaml`, and the frontend types in `src/main/webui/src/app/api-types.ts` are generated from it (`Address.ts`, `UserApi.ts`, `AddressLoaderApi.ts` only alias them). Three guards: `OpenApiContractTest` (generated spec == committed spec), the `OpenApiContract.validator` RestAssured filter in API tests (real requests/responses match the spec), and a CI step (committed TS types == what the spec generates). After changing a DTO or endpoint:
  1. `UPDATE_OPENAPI_CONTRACT=true ./gradlew test --tests "be.aufildemescoutures.OpenApiContractTest"` (review the spec diff: it is the API change)
  2. `cd src/main/webui && npm run gen:api`, then fix whatever `tsc` reports
- Gotchas: the spec is generated from Java types, not from kotlinx.serialization (the actual serializer), so declare what the scanner cannot infer (e.g. `@APIResponse` for `@ResponseStatus(201)`, the `mp.openapi.schema.kotlin.time.Instant` mapping). `/q/openapi` is behind the global authenticated policy.

## Configuration notes

- `src/main/resources/application.properties`: `parcel-composer.bpost.default-sender-header` is set with fake values only for `%dev`/`%test`; production must supply it. OIDC server is Google; the DB is MariaDB (schema is `drop-and-create` in tests only).
- Serialization uses kotlinx.serialization (plus Jackson); Kotlin `allOpen` is configured for `@Path`, `@ApplicationScoped`, `@QuarkusTest`.
- CI: `.github/workflows/ci.yml` runs `./gradlew build`; `release.yml` builds and pushes the JVM Docker image to GHCR on release publish.
