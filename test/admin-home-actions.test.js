const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const functionSource = (name) => source.match(new RegExp(`^function ${name}\\([^]*?^}`, "m"))[0];
function panel(overrides = {}) {
  const state = { ...overrides };
  const view = { innerHTML: "" };
  const context = vm.createContext({
    state, $: () => view, $$: () => [], clearTimeout() {}, t: key => key, escapeHtml: String, formatDate: String,
    refreshIcons() {}, renderAdminLeads() {}, setAdminSection(section) { state.adminSection = section; },
  });
  vm.runInContext("let inquiryFilterTimer, inquiryFilterRevision=0, inquiryFilterResults=[];\n" +
    ["renderAdminTasks", "taskDueTime", "taskMatchesDueFilter", "openAdminMetric", "leadCategory", "clearInquiryContactFilters"].map(functionSource).join("\n"), context);
  return { state, view, ...context };
}

test("abrir asesorías nuevas desde Inicio descarta el filtro de una consulta anterior", () => {
  const ctx = panel({ leadFilter: "ai_validation", adminLeadStatusFilter: "closed", adminLeadPriorityFilter: "premium" });
  ctx.openAdminMetric("new-leads");
  assert.equal(ctx.state.adminSection, "leads");
  assert.equal(ctx.state.leadFilter, "all");
  assert.equal(ctx.state.adminLeadPriorityFilter, "all");
  assert.equal(ctx.state.adminLeadStatusFilter, "new");
  assert.equal(ctx.leadCategory("validar-precio"), "ai_validation");
  assert.equal(ctx.leadCategory("valuation"), "valuation");
  assert.equal(ctx.leadCategory("ayuda-guia"), "whatsapp_help");
});

test("los indicadores de tareas muestran los registros abiertos y vencidos correspondientes", () => {
  const ctx = panel({ taskFilter: "completed", tasks: [
    { id: "1", title: "Futura", status: "pending", dueDate: "2099-10-01" },
    { id: "2", title: "Atrasada", status: "in_progress", dueDate: "2001-10-01" },
    { id: "3", title: "Terminada", status: "completed", dueDate: "2001-10-01" },
  ] });
  ctx.openAdminMetric("tasks");
  assert.equal(ctx.state.adminSection, "tasks");
  assert.match(ctx.view.innerHTML, /Futura/);
  assert.match(ctx.view.innerHTML, /Atrasada/);
  assert.doesNotMatch(ctx.view.innerHTML, /Terminada/);
  ctx.openAdminMetric("overdue-tasks");
  assert.match(ctx.view.innerHTML, /Atrasada/);
  assert.doesNotMatch(ctx.view.innerHTML, /Terminada|Futura/);
});

test("las bandejas vacías permiten quitar el filtro y volver a todos los registros", () => {
  const state = {
    requests: [], guestSaleRequests: [], leads: [], lang: "es", leadFilter: "all",
    adminRequestFilter: "pending", adminGuestRequestFilter: "pending", adminLeadPriorityFilter: "all", adminLeadStatusFilter: "new",
  };
  const node = { innerHTML: "" };
  const ctx = vm.createContext({ state, $: () => node, $$: () => [], t: key => key, escapeHtml: String,
    inquiryFilterResults: null, leadStatusLabel: String, refreshIcons() {} });
  for (const [fn, group] of [["renderAdminRequests", "requests"], ["renderAdminGuestRequests", "guest-requests"], ["renderAdminLeads", "leads"]]) {
    vm.runInContext(functionSource(fn) + "\n" + fn + "()", ctx);
    assert.match(node.innerHTML, new RegExp(`data-clear-admin-drilldown="${group}"`));
    assert.match(node.innerHTML, /empty-state/);
  }
});

test("una tarea con fecha sin hora vence al final del día local y el recordatorio conserva su hora", () => {
  const ctx = panel();
  const now = new Date(2026, 11, 10, 12);
  const sameDay = { status: "pending", dueDate: "2026-12-10T00:00:00.000Z" };
  assert.equal(ctx.taskDueTime(sameDay.dueDate).getDate(), 10);
  assert.equal(ctx.taskDueTime(sameDay.dueDate).getHours(), 23);
  assert.equal(ctx.taskMatchesDueFilter(sameDay, "overdue", now), false);
  assert.equal(ctx.taskMatchesDueFilter(sameDay, "today", now), true);
  assert.equal(ctx.taskMatchesDueFilter(sameDay, "week", now), true);
  assert.equal(ctx.taskMatchesDueFilter({...sameDay, dueDate: new Date(2026, 11, 10, 8).toISOString()}, "overdue", now), true);
  assert.equal(ctx.taskMatchesDueFilter({...sameDay, status:"overdue"}, "open", now), true);
});

test("el panel obtiene los accesos de cada rol de la misma política que las rutas", () => {
  const { adminPanelAccess, internalRoleAllows } = require("../auth-utils");
  for (const role of ["viewer", "advisor", "editor", "marketing"]) {
    const user = {role: "admin", internalRole: role, permissions: []};
    const access = adminPanelAccess(user);
    for (const route of ["tasks", "contacts", "blog-automation", "files", "listing-drafts", "users"]) {
      for (const [mode, method] of [["read", "GET"], ["write", "POST"]]) {
        assert.equal(access[mode].includes(route), internalRoleAllows({path: "/api/admin/" + route, method}, user), role + " " + method + " " + route);
      }
    }
  }
  const delegated = adminPanelAccess({role: "admin", internalRole: "marketing", permissions:["requests:view"]});
  assert.ok(delegated.read.includes("requests"));
  assert.ok(!delegated.write.includes("requests"));
});
