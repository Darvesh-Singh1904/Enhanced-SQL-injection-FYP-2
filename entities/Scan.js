// Local Scan entity store.
// This file mimics async CRUD calls so the UI can run before a real backend exists.

const scans = [
  {
    id: "SCAN-1042",
    target_url: "https://demo-shop.local/products?id=12",
    parameter_name: "id",
    detection_methods: ["boolean", "error", "response"],
    confidence_score: 96,
    result: "vulnerable",
    severity: "High",
    status: "completed",
    evidence: {
      boolean_variation: "true",
      error_pattern: "SQL syntax error near 'OR 1=1'",
      timing_anomaly: "false",
      methods_confirmed: 3,
      total_methods: 3
    },
    created_date: "2026-06-14T02:44:00.000Z"
  },
  {
    id: "SCAN-1041",
    target_url: "https://research-portal.local/search?q=test",
    parameter_name: "q",
    detection_methods: ["boolean", "response"],
    confidence_score: 81,
    result: "inconclusive",
    severity: "Medium",
    status: "completed",
    evidence: {
      boolean_variation: "true",
      error_pattern: "none",
      timing_anomaly: "false",
      methods_confirmed: 2,
      total_methods: 3
    },
    created_date: "2026-06-13T18:12:00.000Z"
  }
];

const wait = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 180));

export const Scan = {
  async list(sort = "-created_date", limit = 50) {
    const sorted = [...scans].sort((a, b) => {
      if (sort === "-created_date") return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      if (sort === "created_date") return new Date(a.created_date).getTime() - new Date(b.created_date).getTime();
      return 0;
    });
    return wait(sorted.slice(0, limit));
  },
  async get(id) {
    return wait(scans.find((scan) => scan.id === id) ?? null);
  },
  async create(payload) {
    const nextScan = {
      id: `SCAN-${1043 + scans.length}`,
      created_date: new Date().toISOString(),
      confidence_score: 0,
      result: "running",
      severity: "Low",
      status: "running",
      ...payload
    };
    scans.unshift(nextScan);
    return wait(nextScan);
  },
  async update(id, payload) {
    const index = scans.findIndex((scan) => scan.id === id);
    if (index === -1) return wait(null);
    scans[index] = { ...scans[index], ...payload };
    return wait(scans[index]);
  },
  async delete(id) {
    const index = scans.findIndex((scan) => scan.id === id);
    if (index !== -1) scans.splice(index, 1);
    return wait({ success: true });
  }
};
