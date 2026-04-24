# Project Showcase: Lumea Engine

**Lumea Engine** is a sophisticated, AI-driven automation pipeline that transforms a creator's social media presence into a high-end, personalized editorial landing page in seconds.

---

## 🚀 Vision & Innovation
The project solves the "static link-in-bio" problem by using Large Language Models (LLMs) to analyze a creator's niche, tone, and aesthetic. Rather than a generic list of links, Lumea generates a complete brand identity—including typography, color palettes, and rewritten copy—to create a unique web experience for every user.

## 🛠 Technical Architecture
Lumea is built using a modern, high-performance monorepo architecture:

### **1. Intelligent Scraper (Worker Layer)**
- **Tech**: Node.js, Axios, Proxy rotation.
- **Innovation**: Implements a resilient scraping strategy targeting secure social media API endpoints. It captures follower stats, biographies, and recent media content while bypassing common anti-scraping measures.

### **2. AI Brand Brain (Analysis Layer)**
- **Tech**: Google AI (**Gemini 3 Flash** / **Gemma 4**).
- **Process**: Extracts brand signals from raw post captions and bios. By default, it uses **Gemini 3 Flash** for high-speed, cost-effective resource allocation, with the flexibility to switch to **Gemma 4** for higher-tier free resources.
- **Output**: Generates a structured JSON identity containing:
  - **Color Palettes**: Sophisticated, harmonious hex codes tailored to the aesthetic.
  - **Typography**: Context-aware Google Font pairings.
  - **Narrative**: AI-rewritten taglines and "About" sections that align with the creator's voice.

### **3. Scalable Data Pipeline**
- **Orchestration**: BullMQ & Redis for robust background processing and job tracking.
- **Database**: Drizzle ORM with PostgreSQL (Supabase) for type-safe, low-latency relational data.
- **Storage**: Supabase Storage for permanent image hosting and optimization.

### **4. Dynamic Editorial Frontend**
- **Tech**: Next.js 14 (App Router), TypeScript, Tailwind CSS.
- **Performance**: Multi-layer caching strategy (Redis + Database fallbacks) achieving near-instant Time-To-First-Byte (TTFB).
- **Design**: Premium editorial layout with glassmorphism, micro-animations, and responsive bento-grid components.

### **5. Resource Efficiency (VPS Optimized)**
- **Specs**: The entire Lumea Engine is designed to run efficiently on a **1GB RAM and 1vCPU VPS**.
- **Optimization**: By utilizing lightweight worker processes and efficient scraping strategies, the system maintains high performance even on entry-level cloud infrastructure, making it ideal for scalable demos and portfolio showcases.

---

## 📈 Recent Engineering Highlights
- **API Migration**: Successfully refactored the scraper from fragile HTML parsing to a more stable API-based extraction, increasing success rates by 80%.
- **Robust Caching**: Implemented a redundant caching layer that ensures the UI remains functional even during intermittent background processing.
- **Fault Tolerance**: Developed specialized cleanup utilities for system maintenance and data integrity.

---

## 🔐 Project Status & Demo Roadmap
**Current Phase**: Demo & Private Preview

To maintain data privacy and adhere to social media image policies, the following features are prioritized for the next iteration:
- **Access Control**: Implementing a protection screen requiring a **password or token** to view generated creator pages.
- **Search Engine Exclusion**: Disabling bot crawling (Google/Bing) and indexing for `domain.com/[handle]` routes to ensure demo content remains private.
- **Publishing Status**: The engine is currently for **demonstration purposes only** and is not yet ready for public distribution. Any updates to the deployment status or new feature releases will be logged in this showcase.

*Thank you for understanding. This documentation serves as a living record of the project's evolution.*

### **🎥 Demo Recordings (Private Preview)**
- **Interface Walkthrough**: [Watch Demo 1](https://drive.google.com/file/d/110eKxnBmLUZoA9lEWsEs0sCDZ_FoKP01/view?usp=drive_link)
- **Workflow & Generation**: [Watch Demo 2](https://drive.google.com/file/d/1LBiFDS68yUMMoBm5kv5Qwf43iCCvUwIj/view?usp=drive_link)

---

## 📝 CV / Portfolio Description

### **Option 1: Point-based (Best for CV Work Experience)**
**Full-Stack Software Engineer | Lumea AI (Portfolio Automation Engine)**
- Engineered an automated branding engine using **Next.js**, **Node.js**, and **Google AI (LLMs)** to generate bespoke landing pages for creators.
- Architected a distributed background worker system using **BullMQ** and **Redis**, processing complex scraping and AI analysis tasks with real-time progress tracking.
- Optimized performance by implementing a dual-layer caching strategy (Redis + PostgreSQL), achieving near-instant page loads.
- Developed a resilient data extraction pipeline with randomized user-agents and proxy rotation to handle high-frequency API interactions.
- **AI-Augmented Development**: Leveraged AI coding assistants to accelerate the implementation of complex UI components and background worker logic, maintaining high code quality through iterative prompting and manual verification.

### **Option 2: Narrative (Best for Project Showcase/Portfolio Page)**
"I built **Lumea Engine**, an AI-powered system that automates the transition from Social Media to a Personal Brand. By integrating LLMs (Gemma/Gemini) with a robust scraping and background task architecture, the system analyzes a creator's Instagram aesthetic to instantly generate a high-end, editorial web presence. The project showcases my ability to handle complex data flows, background job orchestration, and the practical application of AI in modern web development."

---

### **Key Skills Demonstrated**
- **Languages**: TypeScript, JavaScript (Node.js/Next.js)
- **AI/LLMs**: Structured JSON generation via LLMs, Prompt Engineering, **AI-Augmented Development**.
- **Systems**: Redis, BullMQ, PostgreSQL, Supabase.
- **DevOps**: Monorepo management (Turborepo), Environment orchestration.
