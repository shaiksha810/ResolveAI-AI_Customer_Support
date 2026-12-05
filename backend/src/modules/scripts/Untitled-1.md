backend-ts/
├── src/
│   ├── config/
│   │   └── app.config.ts ( Config — Application configuration )
│   │
│   ├── middleware/
│   │   └── requestLogger.ts ( Middleware — Request processing )
│   │
│   ├── modules/
│   │   └── tickets/
│   │       ├── ticket.types.ts      ( Types — Define our data structure )
│   │       ├── ticket.repository.ts ( Repository — Data access layer )
│   │       ├── ticket.service.ts    ( Service — Business logic layer )
│   │       ├── ticket.controller.ts ( Controller — HTTP request and response layer )
│   │       └── ticket.routes.ts     ( Routes — Endpoint registration )
│   │
│   ├── types/
│   │   └── api.types.ts (Shared types — API response structure)
│   │
│   ├── utils/
│   │   └── apiResponse.ts (Utils — Reusable helper functions)
│   │
│   ├── app.ts ( Connect everything in app.ts )
│   └── server.ts
│
├── .gitignore
├── package.json
└── tsconfig.json