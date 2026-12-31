import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DashboardLayout from "../client/src/components/DashboardLayout";

type AccessFixture = {
  isSuperAdmin: boolean;
  isCompanyAdmin: boolean;
  modules: string[];
};

type AccessQueryFixture = {
  data: AccessFixture | undefined;
  isLoading: boolean;
};

type AuthFixture = {
  loading: boolean;
  user: { name: string; role: "admin" | "user" };
};

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn<() => AuthFixture>(),
  accessMe: vi.fn<() => AccessQueryFixture>(),
  acceptInvitation: vi.fn(),
  navigate: vi.fn(),
  location: "/",
}));

vi.mock("@/_core/hooks/useAuth", () => ({ useAuth: mocks.useAuth }));
vi.mock("@/lib/trpc", () => ({
  trpc: {
    access: {
      me: { useQuery: mocks.accessMe },
      acceptInvitation: { useMutation: mocks.acceptInvitation },
    },
  },
}));
vi.mock("wouter", () => ({
  useLocation: () => [mocks.location, mocks.navigate] as const,
}));

const SUPER_ADMIN_LABEL = "Super Admin — gestione aziende";

function renderLayout() {
  const html = renderToStaticMarkup(
    createElement(DashboardLayout, {
      children: createElement("p", null, "Contenuto operativo di prova"),
    }),
  );
  const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
  expect(header, "deve renderizzare l’header reale").toBeDefined();
  const headerHtml = header!;
  const buttons = headerHtml.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];
  const notifications = buttons.filter((button) => button.includes('aria-label="Notifiche"'));
  const account = buttons.filter((button) => button.includes('aria-label="Apri pagina Account"'));

  expect(notifications).toHaveLength(1);
  expect(account).toHaveLength(1);
  expect(headerHtml.indexOf(notifications[0])).toBeLessThan(headerHtml.indexOf(account[0]));
  expect(headerHtml).toContain('alt="Fallinity"');
  expect(headerHtml).toContain("FALLINITY");
  expect(html).toContain("Contenuto operativo di prova");
  expect(html).not.toContain("Modalità Super Admin");
  expect(html).not.toMatch(/>\s*Aziende\s*<\//);
  expect(html, "nessuna barra deve separare header e contenuto").toMatch(/<\/header>\s*<main\b/);

  return { html, header: headerHtml, buttons, notifications: notifications[0] };
}

function expectSuperAdminCommand() {
  const rendered = renderLayout();
  const commands = rendered.buttons.filter((button) => button.includes(`aria-label="${SUPER_ADMIN_LABEL}"`));
  expect(commands).toHaveLength(1);
  const command = commands[0];
  expect(command).toContain('type="button"');
  expect(command).toContain(`title="${SUPER_ADMIN_LABEL}"`);
  expect(command).toMatch(/>\s*S\.A\.\s*<\/button>$/);
  expect(rendered.html.match(/aria-label="Super Admin — gestione aziende"/g)).toHaveLength(1);
  expect(
    rendered.header.slice(0, rendered.header.indexOf(rendered.notifications)).trimEnd(),
    "S.A. deve essere immediatamente prima della campanella nello stesso header",
  ).toMatch(new RegExp(`${command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
}

function expectNoSuperAdminCommand() {
  const { html } = renderLayout();
  expect(html).not.toContain(SUPER_ADMIN_LABEL);
  expect(html).not.toMatch(/>\s*S\.A\.\s*<\//);
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.location = "/";
  mocks.useAuth.mockReturnValue({ loading: false, user: { name: "Utente prova", role: "user" } });
  mocks.accessMe.mockReturnValue({
    data: { isSuperAdmin: false, isCompanyAdmin: false, modules: ["azienda.stalla"] },
    isLoading: false,
  });
  mocks.acceptInvitation.mockReturnValue({ isPending: false, mutate: vi.fn() });

  const storage = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    get length() { return storage.size; },
    clear: () => storage.clear(),
    getItem: (key: string) => storage.get(key) ?? null,
    key: (index: number) => Array.from(storage.keys())[index] ?? null,
    removeItem: (key: string) => { storage.delete(key); },
    setItem: (key: string, value: string) => { storage.set(key, value); },
  } satisfies Storage);
  // Vitest usa la trasformazione JSX classica: espone React reale senza mockare i componenti.
  vi.stubGlobal("React", React);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DashboardLayout: comando Super Admin nell’header reale", () => {
  it("mostra S.A. accanto alle notifiche solo per il super admin, senza barra aggiuntiva", () => {
    mocks.accessMe.mockReturnValue({
      data: { isSuperAdmin: true, isCompanyAdmin: false, modules: ["azienda.stalla"] },
      isLoading: false,
    });
    expectSuperAdminCommand();
  });

  it("non mostra S.A. a un amministratore aziendale non super, anche con ruolo locale admin", () => {
    mocks.useAuth.mockReturnValue({ loading: false, user: { name: "Super Admin", role: "admin" } });
    mocks.accessMe.mockReturnValue({
      data: { isSuperAdmin: false, isCompanyAdmin: true, modules: [] },
      isLoading: false,
    });
    expectNoSuperAdminCommand();
  });

  it("non mostra S.A. a un dipendente e mantiene notifiche e Account", () => {
    expectNoSuperAdminCommand();
  });

  it.each([true, false])("non mostra S.A. con access undefined e isLoading=%s", (isLoading) => {
    mocks.useAuth.mockReturnValue({ loading: false, user: { name: "Super Admin", role: "admin" } });
    mocks.accessMe.mockReturnValue({ data: undefined, isLoading });
    expectNoSuperAdminCommand();
  });

  it("mantiene S.A., notifiche e Account anche nel percorso /super-admin", () => {
    mocks.location = "/super-admin";
    mocks.accessMe.mockReturnValue({
      data: { isSuperAdmin: true, isCompanyAdmin: true, modules: [] },
      isLoading: false,
    });
    expectSuperAdminCommand();
  });
});
