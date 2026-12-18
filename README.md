<div align="center">

# Imagine It!

### Multi-Medium AI Product Consistency Studio

[![Live App](https://img.shields.io/badge/Launch_Live_App-Imagine_It!-f59e0b?style=for-the-badge&logo=sparkles&logoColor=000000)](https://ai.studio/apps/84439d51-efba-47ab-9fb1-be5d9c9cfbcc?fullscreenApplet=true)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=000000)
![Google Gemini](https://img.shields.io/badge/Google_Gemini_GenAI-4285F4?style=flat-square&logo=googlegemini&logoColor=white)

**One product. Every advertising medium. Strict visual consistency.**

[Open Imagine It! Online](https://ai.studio/apps/84439d51-efba-47ab-9fb1-be5d9c9cfbcc?fullscreenApplet=true)

</div>

---

## Overview

**Imagine It!** is a full-stack AI product advertising studio built to solve one of generative AI's toughest creative challenges: keeping a physical product's exact shape, materials, colors, and branding consistent across completely different advertising formats.

Instead of generating a product from scratch for every ad placement, the studio first locks in a **canonical master studio packshot** (or uses your uploaded product photo), then renders that exact product across billboards, broadsheet newspapers, subway posters, magazine spreads, social media flatlays, and custom mediums.

---

## Try It Online

No account or setup is required to explore the app right away:

- **Live Application:** [https://ai.studio/apps/84439d51-efba-47ab-9fb1-be5d9c9cfbcc?fullscreenApplet=true](https://ai.studio/apps/84439d51-efba-47ab-9fb1-be5d9c9cfbcc?fullscreenApplet=true)
- **Showcase Gallery (Instant, 0 Tokens):** Browse pre-rendered multi-medium product campaigns, inspect prompts, and test the split-slider comparator immediately.
- **Live Studio:** Create custom product campaigns with **2 free weekly image generations** out of the box, or connect your own Gemini API key (BYOK) for unlimited generations and access to additional models.

---

## Key Features

### Dual-Mode Studio Experience
- **Showcase Gallery:** Instantly explore fully rendered campaigns demonstrating strict product consistency with zero wait time and zero token usage.
- **Live Custom Studio:** Describe a product from scratch—or upload your own product photo—and generate coordinated ad placements across multiple formats.

### Canonical Identity Locking & Multi-Medium Generation
- **Master Packshot Anchor:** Establishes your product's silhouette, finish, materials, and logo markers before placing it into real-world environments.
- **8+ Advertising Mediums + Custom Scenes:** Generate placements for billboards, newspapers, subway lightboxes, magazine spreads, social posts, and user-defined custom mediums with tailored aspect ratios, lighting moods, and ad taglines.
- **AI Magic Polish:** Refines brief product ideas into structured design specifications, material palettes, visual anchors, and medium-specific slogans.

### Interactive Visual Inspection
- **Consistency Comparator:** Drag an interactive split-slider to compare any generated ad placement side-by-side against the master product reference.
- **Lightbox & Prompt Inspector:** View full-resolution renders and inspect the exact prompts used for each placement.

### Guest Saving & Firebase Cloud Sync
- **Instant Guest Persistence:** Save and reload campaign briefs locally in the browser without creating an account.
- **Google Sign-In & Cloud Firestore:** Sign in with Google to store and manage private campaign workspaces in Cloud Firestore across devices.
- **One-Click Local-to-Cloud Transfer:** Automatically detects locally saved guest campaigns after sign-in and migrates them into your private cloud workspace in a single click.

### Adaptive, Responsive Design
- **Light & Dark Studio Themes:** Seamless theme toggle persisted across sessions.
- **Mobile, Tablet & Foldable Ready:** Responsive layouts and overlay navigation designed to scale cleanly across phones, foldables, tablets, and widescreen monitors.

---

## Security & Public Sharing Architecture

Imagine It! is hardened for public portfolio and demo sharing:

| Safeguard | How It Works |
| :--- | :--- |
| **Zero Client-Side Secret Exposure** | All Gemini API calls run through a server-side Express proxy (`/api/*`). Server credentials never enter frontend code or production bundles. |
| **Strict BYOK Key Validation** | Bring-Your-Own-Key validation requires a client-supplied `x-gemini-api-key` header and never falls back to server credentials. |
| **Server-Side Quotas & Rate Limiting** | Public visitors receive 2 free weekly image generations enforced server-side via trusted client IP, HMAC-SHA256-signed `HttpOnly` cookies, IP burst rate limiting, a daily global circuit breaker, automatic failure refunds, and a server-enforced Lite model lock unless a personal key is provided. |
| **Products-Only Content Guardrails** | Enforces a strict products-and-objects-only policy using text filtering, uploaded image magic-byte verification (PNG/JPEG/WebP), and multimodal vision screening on custom uploaded photos. |
| **Hardened Cloud Firestore Rules** | Default-deny catch-all rules, verified-user isolation (`/users/{userId}/workspaces/{workspaceId}`), strict field allowlists and size bounds, server-timestamp enforcement (`request.time`), and salted SHA-256 owner verification so no personal emails appear in tracked source files. |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons, Vite |
| **Backend** | Node.js, Express |
| **AI & Multimodal Generation** | Google Gemini GenAI SDK (`@google/genai`) |
| **Authentication & Database** | Firebase Authentication (Google Sign-In), Cloud Firestore |

---

## Author

**Xavier Matos**
