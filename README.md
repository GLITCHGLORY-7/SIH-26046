# All India Institute of Ayurveda (AIIA) — Clinical Trials Management System (CTMS)

**Ministry of Ayush • Government of India**  
*National Center of Excellence in Clinical Ayurveda Research*  
**Problem Statement Reference:** PS SIH26046

[![Compliance - 21 CFR Part 11](https://img.shields.io/badge/Compliance-US_FDA_21_CFR_Part_11-042f2e.svg)](https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfcfr/CFRSearch.cfm?CFRPart=11)
[![Regulatory - CDSCO NDCTR 2019](https://img.shields.io/badge/Regulatory-CDSCO_NDCTR_2019_Rule_42-0f766e.svg)](https://cdsco.gov.in)
[![Standards - ICH GCP E6(R2)](https://img.shields.io/badge/Standards-ICH--GCP_E6(R2)-059669.svg)](https://www.ich.org)
[![Interoperability - HL7 FHIR R4](https://img.shields.io/badge/Interoperability-HL7_FHIR_Release_4-1d4ed8.svg)](https://hl7.org/fhir/R4/)
[![Data Standards - CDISC SDTM](https://img.shields.io/badge/Data_Standards-CDISC_SDTM_v1.7-6366f1.svg)](https://www.cdisc.org/standards/foundational/sdtm)
[![Frontend - React 19 & Vite](https://img.shields.io/badge/Frontend-React_19_|_TypeScript_|_Vite-334155.svg)](https://vitejs.dev)
[![Backend - FastAPI & Python](https://img.shields.io/badge/Backend-FastAPI_|_Python_3.12-334155.svg)](https://fastapi.tiangolo.com)

---

## Executive Summary

The **AIIA Clinical Trials Management System (CTMS)** is a standardized, regulatory-compliant digital platform developed for the **All India Institute of Ayurveda (AIIA)** under the **Ministry of Ayush**. 

Traditional Ayurvedic clinical research requires the systematic harmonization of classical holistic principles (*Tridosha*, *Prakriti*, *Agni*, polyherbal formulations) with contemporary Western Good Clinical Practice (GCP) rigor. This system bridges that divide by coupling dual-coded classical terminologies with cryptographic electronic signatures, 24-hour statutory adverse event dispatch workflows, and international healthcare interoperability standards.

---

## Architectural Differentiators

### 1. NAMASTE & WHO ICD-11 Dual-Coding Standard
* **Standardized Morbidities**: Automated registry cross-walking classical Ayurvedic diagnoses (*Amavata*, *Sandhigata Vata*, *Madhumeha*) to **National Ayush Morbidity & Standardized Terminology Electronic (NAMASTE)** portals and **WHO ICD-11 Traditional Medicine Module 2 (TM2)**.
* **Classical Polyherbal Registries**: Pre-configured formulation schemas linking botanical interventions (Shallaki, Dashamoola, Ashwagandha) with dosage schedules and batch accountability.

### 2. 21 CFR Part 11 Cryptographic Electronic Signatures
* **Non-Repudiation Signing Ceremony**: Formal dual-credential re-authentication requiring user password entry and explicit legal declaration (e.g., *Approval and Regulatory Clearance*, *Causality Review Verification*).
* **SHA-256 Digital Fingerprint**: Generates tamper-evident certificate digests (`SIG-SHA256-...`) embedded into protocol versions, ethics submissions, and safety notifications.
* **Append-Only Audit Ledger**: Immutable system audit trail tracking every clinical change, review milestone, and signature event with zero modification or deletion endpoints.

### 3. Statutory 24-Hour Expedited SAE Notice (CDSCO NDCTR 2019 Rule 42)
* **Automated Clocks**: Active countdown timers initiated upon Serious Adverse Event (SAE) intake.
* **Expedited Dispatch**: One-click electronic submission generating official statutory notices to the Drugs Controller General of India (DCGI) and Institutional Ethics Committee within the mandatory 24-hour window.
* **WHO-UMC Causality Scale**: Integrated Ayurvedic polyherbal pharmacovigilance causality assessment (*Certain*, *Probable*, *Possible*, *Unlikely*, *Unclassified*).

### 4. Healthcare Data Interoperability (HL7 FHIR R4 & CDISC SDTM)
* **HL7 FHIR Release 4**: Native REST resources for `Patient`, `Encounter`, `Condition`, `Medication`, `Observation`, and `Consent`.
* **CDISC SDTM v1.7**: Export engines generating standard regulatory tabulation domains:
  * `DM` — Core Subject Demographics
  * `SV` — Scheduled and Actual Protocol Visits
  * `AE` — Adverse Events Surveillance
  * `TS` — Trial Summary & Governance Metadata
  * `TV` — Trial Visits Schedule

### 5. Multi-Format HTML-to-Canvas PDF & JSON Export Engine
* **High-Definition Vector PDF**: Client-side document rasterization via HTML-to-Canvas and jsPDF, outputting print-ready multi-page A4 dossiers with official institutional letterheads, visit schedules, and certificate stamps.
* **RFC 8259 Compliant JSON**: Instant structured data exports for research study bundles, FHIR resource graphs, and trial protocols.

---

## System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│              Client Layer (React 19, TypeScript, TailwindCSS)           │
│  ┌───────────────────────┐  ┌─────────────────────┐  ┌────────────────┐ │
│  │ 1-Click Role Launcher │  │ Role & Matrix       │  │ HTML2Canvas    │ │
│  │ & Branded Login Portal│  │ Switcher (5 Roles)  │  │ PDF/JSON Engine│ │
│  └───────────────────────┘  └─────────────────────┘  └────────────────┘ │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / REST (JWT Bearer)
┌────────────────────────────────────▼────────────────────────────────────┐
│                    API Gateway & Application Layer                      │
│                           (FastAPI, Python 3.12)                        │
│  ┌─────────────────────────┐  ┌───────────────────┐  ┌────────────────┐ │
│  │ 21 CFR Part 11 Engine   │  │ CDSCO NDCTR 2019  │  │ Interop Engine │ │
│  │ Dual-Credential Verify  │  │ 24h SAE Dispatch  │  │ FHIR R4 / CDISC│ │
│  └─────────────────────────┘  └───────────────────┘  └────────────────┘ │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ SQLAlchemy ORM
┌────────────────────────────────────▼────────────────────────────────────┐
│                 Persistence & Compliance Ledger Layer                   │
│  ┌─────────────────────────┐  ┌───────────────────┐  ┌────────────────┐ │
│  │ Clinical Trials & Sites │  │ Participants & ICF│  │ Immutable Audit│ │
│  │ (PostgreSQL / SQLite)   │  │ Screening Register│  │ Log Ledger     │ │
│  └─────────────────────────┘  └───────────────────┘  └────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Stakeholder Workstations & Jurisdictions

The platform enforces strict regulatory segregation of duties across **5 Canonical Enterprise UI Roles** (with dynamic role-specific sidebars, tailored KPI dashboards, and an interactive **5-Role Architecture Matrix** modal) backed by **8 seeded RBAC roles** in the API:

| Canonical UI Role | Username | Seeded Email | Operational Scope & Jurisdictional Responsibility |
| :--- | :--- | :--- | :--- |
| **Researcher** | `researcher` | `dr.ananya@aiia.gov.in` | Trial analytics, multi-site enrollment monitoring, aggregated safety overview, and FHIR R4 / CDISC SDTM exports. |
| **Investigator** | `investigator` | `dr.sharma@aiia.gov.in` | Assigned participant cohorts, visits & clinical assessments, NAMASTE auto-coding, and AE/SAE recording. |
| **Coordinator** | `coordinator` | `coordinator.priya@aiia.gov.in` | Participant registration, eligibility screening, enrollment workflows, and visit/follow-up scheduling. |
| **Ethics Team** | `ethics` | `iec.chair@aiia.gov.in` | Ethics submission reviews, protocol/document oversight, compliance tracking, and 21 CFR Part 11 digital approvals. |
| **Administrator** | `admin` | `admin@aiia.gov.in` | User management, RBAC role & permission configuration, trials/sites governance, and immutable audit logs. |

Additional specialized backend API roles seeded in `init_db.py`: `monitor` (`CLINICAL_TRIAL_MONITOR`), `pharmacovigilance` (`PHARMACOVIGILANCE_OFFICER`), and `regulator` (`REGULATOR`).

---

## Deployment Guide

### Frontend Hosting on Vercel

The repository includes [`frontend/vercel.json`](./frontend/vercel.json) supporting automated SPA rewrites and Vite builds:

1. Import the repository into **[Vercel](https://vercel.com)**.
2. Set the **Root Directory** to `frontend` (Framework: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
3. Configure environment variable:
   * `VITE_API_BASE_URL`: URL of the deployed FastAPI backend (e.g., `https://your-backend.onrender.com/api/v1`).
4. Click **Deploy**.

### Backend Hosting (Render / Python)

1. Point your Python web service to `backend/` (or use root [`requirements.txt`](./requirements.txt)).
2. Start command:
   ```bash
   cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
3. The FastAPI startup hook automatically initializes and seeds the database if empty.

---

## Local Development Setup

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **Python**: v3.11 or higher
* **Package Managers**: npm, pip

### 1. Backend Service

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1       # Windows PowerShell
# source venv/bin/activate        # Linux / macOS

# Install dependencies
pip install -r requirements.txt

# Seed database with roles, permissions, and initial trial data
python -m app.database.init_db

# Launch FastAPI development server
uvicorn app.main:app --reload --port 8000
```
* **API Documentation (Swagger UI)**: `http://127.0.0.1:8000/docs`
* **Alternative Documentation (ReDoc)**: `http://127.0.0.1:8000/redoc`

### 2. Frontend Application

```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
* **Web Portal**: `http://127.0.0.1:5173`

---

## Evaluation Credentials

All seeded prototype accounts share the standardized evaluation password:

```text
Password@AIIA2026!
```

> **Evaluation Shortcut**: The landing page at `http://127.0.0.1:5173/login` features a **1-Click Role Showcase** allowing instant authentication as any of the 5 canonical UI roles (`researcher`, `investigator`, `coordinator`, `ethics`, `admin`). Additionally, the global header contains **`⚡ Switch Role`** and **`⚡ 5-Role Architecture`** controls to inspect and switch stakeholder perspectives dynamically without re-authenticating.

---

## Automated Verification Suite

The backend includes a `pytest` suite (`backend/tests/`) covering authentication, RBAC enforcement, 21 CFR Part 11 e-signatures, audit trails, trials, participants, ethics/regulatory workflows, safety/SAE tracking, and FHIR/CDISC exports:

```bash
cd backend
.\venv\Scripts\pytest.exe -q
```

* **Backend Tests**: `45 passed` across `test_auth.py`, `test_rbac.py`, `test_trial_rbac.py`, `test_participants.py`, `test_ethics_regulatory.py`, `test_safety.py`, `test_dashboard_kpis.py`, `test_audit.py`, `test_differentiators.py`, `test_fhir_cdisc.py`, and `test_e2e_full_lifecycle.py`.
* **Frontend Type-Check & Build**:
  ```bash
  cd frontend
  npm run build
  ```

---

## Regulatory Compliance & Statutory Standards

* **CDSCO New Drugs and Clinical Trials Rules (NDCTR) 2019**: Rule 42 statutory 24h reporting clocks, Institutional Ethics Committee registration criteria.
* **US FDA 21 CFR Part 11**: Electronic records, non-repudiation electronic signatures, password dual-authentication, and immutable chronological audit trails.
* **ICH-GCP E6(R2)**: Standardized protocol versioning, investigator brochures, participant screening logs, and Source Data Verification (SDV).
* **Ministry of Ayush Good Clinical Practice Guidelines**: Classical nomenclature harmonization (*Prakriti*, *Agni*, *Dosha*), safety evaluations of polyherbal formulations.

---

## License & Institutional Notice

Developed for the **Ministry of Ayush** and the **All India Institute of Ayurveda (AIIA)** for the Smart India Hackathon (Problem Statement SIH26046).  
Copyright © 2026 All India Institute of Ayurveda. All rights reserved.
