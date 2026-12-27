---
title: "AASHRAY: Building an Intelligent Habitat Safety & Relocation Platform — And Winning 1st Position at the Hackathon"
slug: "aashray-habitat-safety-relocation-intelligence"
description: "How we built AASHRAY, a habitat safety and relocation intelligence platform for disaster planning, and won first place at a hackathon."
date: "2026-11-03"
author: "Piyush Singh"
tags:
  - disaster-management
  - geospatial
  - relocation-planning
  - hackathon
draft: false
repoUrl: "https://github.com/mayo-byte07/BUILDATHON-2K26"
liveUrl: "https://buildathon-2-k26.vercel.app"
---

## Prelude

**From a problem statement to an award-winning disaster management prototype.**

Some projects begin with an idea. Others begin with a problem that deserves a meaningful solution.

AASHRAY was built around one such challenge: how can we help identify vulnerable settlements, understand disaster-related risks, and make better-informed relocation decisions when communities are threatened by natural hazards?

I worked on **AASHRAY — Habitat Safety & Relocation Intelligence**, a disaster-management decision-support platform designed to bring settlement risk analysis, geospatial visualization, shelter assessment, and relocation planning into one unified interface.

What started as a hackathon challenge eventually became a project that secured **1st Position** at the hackathon.

### Table of contents

- [🚨 The problem](#the-problem-disaster-management-needs-better-decision-support)
- [🏡 Introducing AASHRAY](#our-solution-introducing-aashray)
- [🛠️ How we built it](#how-we-built-it)
- [🏆 The hackathon experience](#the-hackathon-experience-from-building-to-winning)
- [🧠 Challenges and key learnings](#challenges-and-key-learnings)
- [🔭 Current scope and future possibilities](#current-scope-and-future-possibilities)
- [💭 Final thoughts](#final-thoughts)

## The Problem: Disaster Management Needs Better Decision Support

Natural disasters such as floods and landslides can put entire communities at risk. Responding effectively requires more than identifying affected areas. Decision-makers also need to understand which settlements should receive priority, where potential relocation sites exist, and whether those sites can accommodate displaced populations.

However, these decisions often involve fragmented information and multiple considerations.

We wanted to explore how technology could bring these elements together through a single, accessible decision-support platform.

## Our Solution: Introducing AASHRAY

AASHRAY is a web-based Habitat Safety and Relocation Intelligence platform designed to support disaster-risk assessment and relocation planning.

Instead of treating disaster mapping, settlement assessment, and shelter planning as separate workflows, AASHRAY connects them through dedicated workspaces.

The platform includes:

- **Dashboard:** An overview of risk indicators, settlement information, capacity summaries, and priority snapshots.
- **Risk Analysis:** Assessments that rank settlements according to illustrative hazard-related risk factors.
- **Interactive Map:** A geospatial interface with satellite-style and street-map views, settlement markers, and hazard-layer controls.
- **Settlement Management:** Searchable and filterable settlement records with risk-related information.
- **Relocation Planner:** A capacity-constrained allocation system that distributes relocation demand across eligible candidate sites.
- **Shelter Assessment:** Screening of candidate relocation sites using capacity and resource-related checks.
- **AI Copilot:** A rule-based assistant that answers questions using the available sample records.
- **Reports:** Structured JSON reports generated from assessments and relocation plans.
- **Data Sources:** A workspace for monitoring configured data-provider status.
- **Settings:** Application preferences and configuration.

## How We Built It

One of our main goals was to move beyond a static dashboard and create a prototype with separate, functional workspaces.

The application follows a frontend-and-API architecture.

### 1. Frontend and User Experience

We developed a responsive interface with a dedicated page for every major section. Each workspace has its own hash-based route, allowing users to navigate between views while preserving navigation through browser refresh and back/forward controls.

The interactive map plays an important role in the application. Users can explore settlement markers, candidate relocation sites, and different hazard layers through a unified visualization.

### 2. Backend and API Architecture

We implemented an API layer to handle settlement information, risk assessments, candidate-site data, relocation planning, screening, and report generation.

Some of the core API operations include:

- `GET /api/v1/settlements` — Retrieve and filter settlement records.
- `POST /api/v1/assessments/run` — Generate a risk assessment.
- `GET /api/v1/sites` — Retrieve candidate relocation sites.
- `POST /api/v1/relocations/plan` — Generate a capacity-constrained relocation plan.
- `POST /api/v1/sites/:id/assess` — Screen a candidate site.
- `POST /api/v1/copilot/query` — Query the rule-based assistant.
- `POST /api/v1/reports/generate` — Generate structured reports.

The relocation engine uses an important capacity constraint:

**Effective Capacity = Minimum of Land, Housing, Water, and Sanitation Capacity**

This prevents the planner from considering only the number of available houses while overlooking other essential resources.

It also tracks remaining capacity and unallocated demand, making the planning output more informative.

### 3. Database and Authentication

The expanded version includes Supabase integration for authentication and user-scoped persistence.

The database schema includes profiles, assessments, relocation plans, and reports. Row Level Security policies are designed to ensure users can access only their own application records.

We also kept sensitive credentials on the server side rather than exposing them through frontend environment variables.

### 4. Technology Stack

The project combines modern web development technologies:

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS
- **Backend:** Node.js and Express
- **Database and Authentication:** Supabase and PostgreSQL
- **Mapping:** Interactive online basemaps and geospatial visualization
- **API Design:** RESTful endpoints
- **Additional Capabilities:** Report generation, rule-based assistance, and data-provider adapters

## The Hackathon Experience: From Building to Winning

A hackathon is not just about writing code. It is about understanding a problem, making architectural decisions, coordinating implementation, and turning an idea into something that can be demonstrated.

AASHRAY challenged us to think about disaster management from a broader perspective.

We focused on making the platform easy to navigate, connecting its different workspaces, and demonstrating how risk assessment and relocation planning could work together.

Every feature had a purpose: the map helped visualize the scenario, settlement assessment helped prioritize attention, and the relocation planner demonstrated how capacity constraints could influence planning decisions.

Eventually, our work was recognized, and **we secured 1st Position in the hackathon!**

That achievement made the experience even more memorable. It was rewarding to see an idea developed under hackathon constraints turn into a project that could communicate a meaningful technical solution.

## Challenges and Key Learnings

Building AASHRAY helped me understand several important aspects of engineering:

**System architecture:** Designing multiple workspaces and connecting them through a coherent API structure.

**Geospatial visualization:** Presenting location-based information in a way that makes complex scenarios easier to understand.

**Backend logic:** Working with assessment workflows, resource constraints, allocation logic, and structured API responses.

**Data security:** Understanding authentication, database permissions, and Row Level Security.

**Product thinking:** Designing features around a real-world problem rather than simply building interfaces.

Most importantly, this experience reinforced the importance of communicating technical limitations honestly.

## Current Scope and Future Possibilities

AASHRAY is a hackathon MVP and decision-support prototype, not a production-ready disaster prediction or emergency response system.

Its settlement and candidate-site records are illustrative demo data. Official government hazard feeds and verified shelter inventories are not currently connected. The Copilot is rule-based rather than a connected generative AI service, and the map markers do not represent officially verified hazard boundaries.

There is significant potential to take the project further through:

- Integration with verified government disaster and weather data.
- Real geospatial datasets and PostGIS-based spatial analysis.
- More advanced flood and landslide risk models.
- Verified shelter inventory and infrastructure information.
- Improved optimization algorithms for relocation planning.
- More comprehensive audit trails and administrative access controls.

The long-term vision is to evolve AASHRAY into a more reliable and data-driven platform for supporting disaster preparedness and relocation decisions.

## Final Thoughts

AASHRAY was more than another hackathon submission for me. It was an opportunity to approach a real-world challenge through software engineering, build a complete working prototype, and understand how different technologies can come together to create something meaningful.

Winning **1st Position** made the experience special, but the biggest takeaway was the process of turning a complex problem into a structured technical solution.

I am proud of what we built, what we learned, and the recognition we earned along the way.

**Build with purpose. Solve real problems. Keep learning.**


## Project Links

- [Live AASHRAY app](https://buildathon-2-k26.vercel.app)
- [Main repository](https://github.com/mayo-byte07/BUILDATHON-2K26)
- [Earlier project version](https://github.com/mayo-byte07/AashrayV2)
- [Portfolio](https://mayoportfolio.vercel.app)

Both repositories represent the same AASHRAY project and its development iterations.

