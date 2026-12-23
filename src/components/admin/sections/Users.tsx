"use client";
import {confirmHold} from "../Motion";
import { Pencil, Trash2 } from "lucide-react";
import {AdminSelect} from "@/components/ui/Select";

import { useEffect, useState } from "react";
import { adminApi, ApiError, useAdminUser, type AdminUserRecord } from "../api";
import {
  Button,
  Drawer,
  EmptyState,
  Field,
  Icon,
  Loading,
  PageHeader,
  SectionCard,
  StatusBadge,
  fieldCls,
} from "../ui";
import { getAdminPageCopy } from "@/lib/i18n/admin/index";
import { useAdminLocale } from "@/lib/i18n/admin/use-admin-locale";
import { formatAdminDate } from "@/lib/i18n/admin/format-date";

const chipCls =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-foreground";
const chipDangerCls =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/70 bg-surface-elevated/40 text-foreground-soft transition-colors hover:border-error/50 hover:bg-error/10 hover:text-error";

type Role = "ADMIN" | "EDITOR" | "FREELANCER";

export default function Users() {
  const locale = useAdminLocale();
  const copy = getAdminPageCopy("users", locale);
  const ut = (key: string, fallback: string) => copy.labels[key] || fallback;
  const me = useAdminUser();
  const [rows, setRows] = useState<AdminUserRecord[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<AdminUserRecord | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [draft, setDraft] = useState({ name: "", email: "", password: "", role: "EDITOR" as Role });

  const load = async () => {
    try {
      const r = await adminApi.usersList();
      setError("");
      setRows(r.data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ut("loadError", "Failed to load users."));
    }
  };

  useEffect(() => {
    const labels = getAdminPageCopy("users", locale).labels;
    adminApi
      .usersList()
      .then((r) => {
        setError("");
        setRows(r.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : labels.loadError || "Failed to load users."));
  }, [locale]);

  function openAdd() {
    setEditing(null);
    setFieldErrors({});
    setDraft({ name: "", email: "", password: "", role: "EDITOR" });
    setShowDrawer(true);
  }

  function openEdit(u: AdminUserRecord) {
    setEditing(u);
    setFieldErrors({});
    setDraft({ name: u.name, email: u.email, password: "", role: u.role });
    setShowDrawer(true);
  }

  async function save() {
    const name = draft.name.trim();
    const email = draft.email.trim();
    if (!name || !email) {
      setFieldErrors({ ...(name ? {} : { name: ut("nameRequired", "Full name is required.") }), ...(email ? {} : { email: ut("emailRequired", "Email is required.") }) });
      setError(ut("required", "Name and email are required."));
      return;
    }
    if (!editing && draft.password.length < 8) {
      setFieldErrors({ password: ut("passwordError", "Password must be at least 8 characters.") });
      setError(ut("passwordError", "Password must be at least 8 characters."));
      return;
    }
    if (editing && draft.password && draft.password.length < 8) {
      setFieldErrors({ password: ut("passwordError", "Password must be at least 8 characters.") });
      setError(ut("passwordError", "Password must be at least 8 characters."));
      return;
    }

    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      if (editing) {
        await adminApi.userUpdate(editing.id, {
          name,
          email,
          role: draft.role,
          ...(draft.password ? { password: draft.password } : {}),
        });
      } else {
        await adminApi.userCreate({ name, email, password: draft.password, role: draft.role });
      }
      setShowDrawer(false);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ut("saveError", "Failed to save user."));
    } finally {
      setBusy(false);
    }
  }

  async function remove(u: AdminUserRecord) {
    if (!await confirmHold(`${ut("remove", "Remove user")}: ${u.name}? ${ut("removeConfirm", "They will no longer be able to sign in.")}`)) return;
    try {
      await adminApi.userDelete(u.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : ut("removeError", "Failed to remove user."));
    }
  }

  if (!rows && !error) return <Loading label={ut("loading", "Loading team…")} />;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={ut("eyebrow", "System")}
        title={ut("title", "Users")}
        description={ut("description", "People who can sign in and manage the platform. Editors can edit content; admins also manage users and system settings.")}
        action={
          <Button onClick={openAdd}>
            <Icon name="plus" /> {ut("add", "Add user")}
          </Button>
        }
      />

      {error && <div className="rounded border border-error/30 bg-error/10 px-4 py-3 text-[12px] text-error">{error}</div>}

      <SectionCard title={`${(rows || []).length} ${ut("users", "users")}`}>
        {!rows ? (
          <Loading label={ut("loading", "Loading team…")} />
        ) : rows.length === 0 ? (
          <EmptyState icon="users" title={ut("noUsers", "No users yet")} body={ut("noUsersBody", "Add the first person who can manage the platform.")} action={<Button onClick={openAdd}><Icon name="plus" />{ut("add", "Add user")}</Button>} />
        ) : (
          <div className="divide-y divide-border/60">
            {rows.map((u) => {
              const isSelf = me?.id === u.id;
              return (
                <div key={u.id} className="flex flex-wrap items-center gap-2 px-3 py-3 sm:flex-nowrap sm:gap-4 sm:px-[19px]">
                  <div className="grid h-[34px] w-[34px] place-items-center rounded-full bg-accent-dim text-[11px] font-bold text-accent-soft">
                    {u.name
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0 basis-[calc(100%-52px)] sm:flex-1">
                    <div className="flex items-center gap-2">
                      <strong className="truncate text-[13px] text-foreground">{u.name}</strong>
                      {isSelf && <StatusBadge tone="green">{ut("you", "you")}</StatusBadge>}
                    </div>
                    <span className="block break-all text-[11px] text-muted">{u.email}</span>
                  </div>
                  <StatusBadge tone={u.role === "ADMIN" ? "blue" : "gray"}>{u.role.toLowerCase()}</StatusBadge>
                  <span className="hidden text-[11px] text-muted-more sm:block">
                    {formatAdminDate(u.created_at, locale)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      className={chipCls}
                      onClick={() => openEdit(u)}
                      aria-label={`Edit ${u.name}`}
                      title={ut("edit", "Edit user")}
                    >
                      <Pencil size={15}/>
                    </button>
                    {!isSelf && (
                      <button
                        className={chipDangerCls}
                        onClick={() => remove(u)}
                        aria-label={`${ut("remove", "Remove user")} ${u.name}`}
                        title={ut("remove", "Remove user")}
                      >
                        <Trash2 size={15}/>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      <Drawer
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
        eyebrow={editing ? ut("editUser", "Edit user") : ut("newUser", "New user")}
        title={editing ? editing.name : ut("addMember", "Add team member")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowDrawer(false)}>
              {ut("cancel", "Cancel")}
            </Button>
            <Button onClick={save} disabled={busy}>
              {busy ? ut("saving", "Saving…") : ut("save", "Save")}
            </Button>
          </>
        }
      >
        <Field required error={fieldErrors.name} label={ut("fullName", "Full name")}>
          <input
            className={fieldCls}
            value={draft.name}
            required aria-invalid={Boolean(fieldErrors.name)} onChange={(e) => { setFieldErrors((current) => ({ ...current, name: "" })); setDraft((d) => ({ ...d, name: e.target.value })); }}
            placeholder="Amina Bensaid"
          />
        </Field>
        <Field required error={fieldErrors.email} label={ut("email", "Email")}>
          <input
            className={fieldCls}
            value={draft.email}
            required type="email" aria-invalid={Boolean(fieldErrors.email)} onChange={(e) => { setFieldErrors((current) => ({ ...current, email: "" })); setDraft((d) => ({ ...d, email: e.target.value })); }}
            placeholder="amina@qodily.dz"
            autoComplete="off"
          />
        </Field>
        <Field label={ut("role", "Role")}>
          <AdminSelect
            className={fieldCls}
            value={draft.role}
            onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value as Role }))}
          >
            <option value="EDITOR">{ut("roleEditor", "Editor — campaigns only")}</option>
            <option value="ADMIN">{ut("roleAdmin", "Admin — full operational access")}</option>
            <option value="FREELANCER">{ut("roleFreelancer", "Freelancer — assigned work only")}</option>
          </AdminSelect>
        </Field>
        <Field
          required={!editing}
          error={fieldErrors.password}
          label={editing ? ut("newPassword", "New password") : ut("password", "Password")}
          hint={editing ? ut("leaveBlank", "Leave blank to keep current") : ut("minPassword", "Minimum 8 characters")}
        >
          <input
            className={fieldCls}
            required={!editing}
            type="password"
            value={draft.password}
            aria-invalid={Boolean(fieldErrors.password)} onChange={(e) => { setFieldErrors((current) => ({ ...current, password: "" })); setDraft((d) => ({ ...d, password: e.target.value })); }}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </Field>
      </Drawer>
    </div>
  );
}
