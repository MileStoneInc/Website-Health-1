import { Router, type IRouter } from "express";

const router: IRouter = Router();

const DOCS = {
  title: "DX Project Tracker REST API",
  description:
    "Programmatic access to the project tracker database. All write endpoints require an API key; read endpoints are public so the dashboard renders for visitors.",
  authentication: {
    description:
      "Send your API key on every write request. Either of these headers is accepted.",
    headers: {
      "x-api-key": "<your API_KEY>",
      Authorization: "Bearer <your API_KEY>",
    },
    errorCodes: {
      "401": "Missing API key header.",
      "403": "Invalid API key.",
    },
  },
  baseUrl: "/api",
  endpoints: [
    {
      method: "GET",
      path: "/healthz",
      auth: false,
      description: "Liveness probe.",
    },
    {
      method: "GET",
      path: "/sites",
      auth: false,
      description:
        "Returns all site records grouped by month: { 'Apr 2026': [...], 'May 2026': [...] }.",
    },
    {
      method: "POST",
      path: "/sites",
      auth: true,
      description: "Create a new site record.",
      body: { month: "string (e.g. 'May 2026')", data: "object" },
    },
    {
      method: "PUT",
      path: "/sites/:id",
      auth: true,
      description: "Replace a site record.",
      body: { month: "string (optional)", data: "object (required)" },
    },
    {
      method: "DELETE",
      path: "/sites/:id",
      auth: true,
      description: "Delete a site record.",
    },
    {
      method: "PATCH",
      path: "/sites/:id/signoff",
      auth: true,
      description: "Update one or more sign-off fields on a site.",
      body: {
        updates: [
          {
            scope: "'inline' | 'modal'",
            teamKey: "string",
            field: "'status' | 'signedBy' | 'remarks'",
            value: "string",
          },
        ],
      },
    },
    {
      method: "POST",
      path: "/seed",
      auth: true,
      description:
        "Seed the database from a payload of { month: rows[] }. No-op if data already exists.",
    },
    {
      method: "GET",
      path: "/orders",
      auth: false,
      description: "List all orders.",
    },
    {
      method: "POST",
      path: "/orders",
      auth: true,
      description: "Create an order.",
      body: {
        customerName: "string (required)",
        industry: "string",
        phase: "string",
        data: "object",
      },
    },
    {
      method: "PUT",
      path: "/orders/:id",
      auth: true,
      description: "Update an order.",
    },
    {
      method: "DELETE",
      path: "/orders/:id",
      auth: true,
      description: "Delete an order.",
    },
  ],
  examples: {
    curlListSites: "curl https://<host>/api/sites",
    curlCreateSite:
      "curl -X POST https://<host>/api/sites -H 'x-api-key: <key>' -H 'content-type: application/json' -d '{\"month\":\"May 2026\",\"data\":{\"wrikeId\":\"abc\",\"propertyName\":\"Demo\"}}'",
    curlDeleteSite:
      "curl -X DELETE https://<host>/api/sites/42 -H 'Authorization: Bearer <key>'",
  },
};

router.get("/docs", (_req, res) => {
  res.json(DOCS);
});

export default router;
