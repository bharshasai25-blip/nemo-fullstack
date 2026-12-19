# Nemo mobile frontend

A feature-based React Native + Expo + TypeScript application using Expo Router. The frontend uses a warm, calm visual system with teal accents, rounded surfaces, generous spacing and clear labels for user-entered data.

## Frontend architecture

```text
mobile/
├── app/                         # Expo Router route files only
│   ├── _layout.tsx
│   ├── index.tsx                 # Session/profile route resolver
│   ├── welcome.tsx
│   ├── login.tsx
│   ├── signup.tsx
│   ├── onboarding.tsx
│   └── (tabs)/                   # Home, Activity, Plan, Nemo, Profile
├── src/
│   ├── components/common/        # Reusable cards, fields, buttons, states
│   ├── features/
│   │   ├── auth/                 # Welcome, signup and login
│   │   ├── onboarding/           # Progressive financial onboarding
│   │   ├── dashboard/            # Summary, breakdown and recent activity
│   │   ├── transactions/         # Add/list/delete transaction UI
│   │   ├── budgets/              # Monthly budgets
│   │   ├── savings/              # Savings goal UI
│   │   ├── statements/           # PDF/CSV picker and transaction review
│   │   ├── chat/                 # Nemo chat UI and reusable mascot
│   │   └── profile/              # Profile and account settings
│   ├── hooks/                    # Shared hooks
│   ├── services/                 # Typed API and authentication clients
│   ├── store/                    # Session provider
│   ├── theme/                    # Colours, spacing and typography
│   ├── types/                    # Domain types
│   ├── constants/                # Category lists
│   └── utils/                    # Currency/date helpers
├── lib/                          # Supabase client and compatibility exports
└── assets/                       # App imagery, fonts and animation assets
```

## Setup

```powershell
Copy-Item .env.example .env
npm install
npx expo start
```

Set these values in `mobile/.env`:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_API_URL` (for a physical phone, use the computer's LAN IP, not `localhost`)

Never put the Supabase service-role key in the mobile app.

## Backend endpoints used by this frontend

- `GET/PUT /api/profile`
- `GET /api/dashboard`
- `GET/POST /api/transactions`
- `DELETE /api/transactions/{id}`
- `GET/POST /api/budgets`
- `GET/POST /api/goals`
- `POST /api/chat`
- `POST /api/statements/upload`
- `GET /api/statements/{statement_id}`
- `POST /api/statements/{statement_id}/confirm`
- `POST /api/statements/{statement_id}/ignore`

## Current implementation boundaries

- Transaction editing is not shown because the current backend exposes create, list and delete only.
- Chat messages remain in local screen state; the backend currently does not expose conversation history endpoints.
- PDF/CSV selection, authenticated upload, extracted transaction review and user-confirmed import are implemented. Scanned-PDF OCR is not included.
- Budget limits can be created and listed. Nemo chat context includes deterministic monthly budget usage and savings-goal progress calculations.
- Notification permissions/push delivery and deployment setup remain future work.
- The dashboard uses recorded transactions and the entered monthly income; it is not a live bank balance.

## Quality checks

Run `npm run typecheck` after dependency installation. Run on Android/iOS devices and validate API calls against a configured FastAPI server and Supabase project before the demo.
