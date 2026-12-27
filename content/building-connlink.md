---
title: "ConnLink: Building Link-in-Bio Platform"
slug: "building-connlink"
description: "How I built ConnLink (Conn), an open-source link-in-bio platform with Next.js, Supabase, Google OAuth 2.0, and Razorpay—and scaled it through GSSoC 2026."
date: "2026-09-24"
author: "Piyush Singh"
tags:
  - nextjs
  - supabase
  - gssoc2026
draft: false
liveUrl: "https://conn-delta.vercel.app"
repoUrl: "https://github.com/mayo-byte07/Conn"
---

## Prelude

What if your link-in-bio page gave you control over the design, the code, and the way your audience connects with you?

That question became **ConnLink**. What started as a simple prototype in Roorkee grew into an open-source project with **40+ contributors**. Here’s the story behind it.

> **ConnLink in a nutshell** — A customizable, open-source home for your links, with live previews, QR codes, analytics, and creator payments.

### Table of contents

- [🚀 Motivation](#motivation)
- [🚀 My idealized link-in-bio](#my-idealized-link-in-bio)
- [🚀 The implementation](#the-implementation)
- [🚀 Shipping, deploying, and scaling with open source](#shipping-deploying-and-scaling-with-open-source)
- [🚀 Example use case](#example-use-case)
- [🚀 Disclaimer](#disclaimer)

### 🔗 Project links

- [Live app on Vercel](https://conn-delta.vercel.app)
- [GitHub repository](https://github.com/mayo-byte07/Conn)
- [Portfolio](https://mayoportfolio.vercel.app)

---

## 💡 Motivation

If you've ever tried setting up a proper link-in-bio page for your socials, you know the usual drill: you sign up for a popular tool, drop in four links, click a button to customize your theme or see basic click stats, and immediately hit a monthly paywall.

I thought that was a little absurd.

> It's a page of links, not enterprise ERP software.

So, I looked around at alternatives and kept noticing the same patterns:

- Basic customization locked behind recurring subscriptions.
- Bloated pages that take way too long to load on mobile.
- Closed-source platforms where you can't inspect, tweak, or self-host your own page.
- Zero built-in support for regional creator payments if you're building out of India.

This made me want to build an open-source tool to fix that—something fast, clean, and actually owned by the people using it. That project became **ConnLink** (or just **Conn**), started out of Roorkee, Uttarakhand.

---

## 🎯 My idealized link-in-bio

Below is a small glimpse into my brainstorming before putting the stack together:

- **Easy to use**
  - Sensible default themes out of the box.
  - One-click onboarding instead of a 10-field signup form.
  - Real-time live preview while you edit.
- **Actually useful beyond a list of buttons**
  - Link categorization so pages don't turn into link soup.
  - QR code generation for offline sharing and events.
  - Built-in click analytics.
  - Creator monetization support via Razorpay.
- **Built to stay fast and maintainable**
  - Fast public profile loads.
  - Analytics writes never block or break the visitor's redirect.
  - Clean, open-source codebase that new contributors can spin up locally without guessing.

---

## 🛠️ The implementation

ConnLink didn't start as a polished full-stack setup. The early prototype was plain HTML, CSS, and JavaScript hooked up to a Node.js and Express backend with Supabase PostgreSQL. That got the idea working fast, and then we moved the frontend over to Next.js, React, TypeScript, and Tailwind CSS so the dashboard, live preview, and routing stayed manageable as features piled up.

To keep things readable for external contributors, the project splits cleanly into modular areas:

```text
Conn/
├── app/          # Next.js pages, public profile routes, and dashboard views
├── components/   # Reusable UI blocks (link cards, live preview, QR view, themes)
├── api/          # Backend routes via Node.js/Express (auth, links, analytics, payments)
├── lib/          # Supabase PostgreSQL client, auth helpers, and config utilities
└── README.md     # Setup docs so contributors can run it locally
```

The core data flow breaks down into four pieces:

### 1. Authentication

ConnLink offers Google sign-in to keep onboarding simple for creators.

### 2. Link & profile management

Every user manages their profile, theme selection, and categorized links from a single dashboard with a real-time live preview right beside it. Each link entry keeps the model simple:

```ts
interface LinkItem {
  id: string;
  title: string;
  url: string;
  category: string; // keeps profiles grouped instead of one flat list
  clicks: number; // tracked for creator analytics
  isActive: boolean; // toggle visibility without deleting the link
}
```

### 3. QR codes, analytics, and themes

Once links are saved in **Supabase PostgreSQL**, the public profile route pulls the user's active links, groups them by category, applies the selected theme, and makes a shareable **QR code** available out of the box. Click tracking is kept lightweight so visitors get redirected immediately—if a tracking write ever hiccups, we err on the side of safety and still let the user reach the destination URL. A broken counter shouldn't break someone's portfolio link.

### 4. Monetization with Razorpay

Since a lot of creators and student builders in India want to accept payments directly instead of bolting on three extra checkout services, we wired in **Razorpay** payment workflows right alongside the standard link-in-bio features.

---

## 📱 Example use case

Let's say I'm a college developer or creator sharing one link across Instagram, X, LinkedIn, and event slides. I sign in on ConnLink, pick a theme, categorize my links (Projects, Socials, Contact), and drop the generated URL—or QR code—into my bio and pitch decks.

Now, when someone opens that page, three things happen depending on what they tap:

1. **Standard link tap** — ConnLink logs the click for your analytics and sends the visitor straight to your portfolio, GitHub, or blog.
2. **Offline / event scan** — Someone scans your ConnLink QR code on a poster or slide and lands directly on the mobile-friendly public page with your links already grouped by category.
3. **Monetization flow** — If you've attached a paid link or creator offering, **Razorpay** handles the checkout flow without forcing you to duct-tape an external payment page onto a static bio.

And if you're the type who wants a feature that doesn't exist yet? Since the repo is open source, you don't have to beg a SaaS support desk or upgrade a tier—you can just fork it and open a PR.

---

## 🚀 Shipping, deploying, and scaling with open source

Getting ConnLink out into the world took more than pushing code to `main`.

First, I had to clean up the repo so other people could actually work on it. That meant tightening up `README.md` with clear local setup steps, keeping API routes and Supabase schemas organized, and separating frontend configuration from backend secrets so contributors could run the project locally without hitting dead ends on missing environment variables.

Second, we configured deployment on **Vercel**, which is where the live app sits today at [`conn-delta.vercel.app`](https://conn-delta.vercel.app) (and linked out from [`mayoportfolio.vercel.app`](https://mayoportfolio.vercel.app)).

Third, we didn't build it alone for long. ConnLink welcomed **40+ contributors**, and the real stress test came during **GirlScript Summer of Code (GSSoC) 2026**, where I served as a Project Admin for the `mayo-byte07/Conn` repository. Reviewing PRs from external contributors helped improve the codebase and docs through better structure, clearer issue descriptions, and proper onboarding.

> **A milestone worth celebrating** — 40+ contributors, 84+ forks, and the GitHub Starstruck badge. 🌟

At this point, we're looking into formally registering ConnLink as a **Private Limited (Pvt Ltd)** company in India and applying for **Startup Uttarakhand** recognition.

---

## Disclaimer

ConnLink is an actively evolving open-source project. If you fork it, self-host it, or wire up your own payment flows, you are responsible for configuring your own Supabase, Google OAuth 2.0, and Razorpay credentials securely. Use at your own risk—bugs happen, PRs and issues are always welcome on [GitHub](https://github.com/mayo-byte07/Conn).
