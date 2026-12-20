"use client";

import { Fragment, useState, useTransition } from "react";
import {
  Users,
  Search,
  Save,
  CheckCircle2,
  AlertCircle,
  Pencil,
  X,
} from "lucide-react";
import {
  getAdminEmployeesData,
  updateEmployeeAction,
} from "@/actions/admin";
import { RoleBadge } from "@/components/admin/StatusBadges";
import type { Office, Profile, UserRole } from "@/types/database";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "EMPLOYEE", label: "Pegawai (EMPLOYEE)" },
  { value: "SUPERVISOR", label: "Supervisor (SUPERVISOR)" },
  { value: "HR_ADMIN", label: "HR Admin (HR_ADMIN)" },
];

export function EmployeesManagerView({
  initialEmployees,
  initialOffices,
  isHrAdmin,
  initialError,
}: {
  initialEmployees: Profile[];
  initialOffices: Office[];
  isHrAdmin: boolean;
  initialError?: string;
}) {
  const [employees, setEmployees] = useState<Profile[]>(initialEmployees);
  const [offices, setOffices] = useState<Office[]>(initialOffices);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftDept, setDraftDept] = useState<string>("");
  const [draftOfficeId, setDraftOfficeId] = useState<string>("");
  const [draftRole, setDraftRole] = useState<UserRole>("EMPLOYEE");
  const [draftActive, setDraftActive] = useState<boolean>(true);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(
    initialError ? { type: "error", message: initialError } : null
  );
  const [isPending, startTransition] = useTransition();

  const officeNameById = new Map<string, string>(
    offices.map((o) => [o.id, o.name])
  );

  const startEdit = (emp: Profile) => {
    setEditingId(emp.id);
    setDraftDept(emp.department || "");
    setDraftOfficeId(emp.office_id || "");
    setDraftRole(emp.role);
    setDraftActive(emp.is_active);
    setFeedback(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleSave = (id: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateEmployeeAction({
        id,
        department: draftDept || null,
        office_id: draftOfficeId || null,
        role: draftRole,
        is_active: draftActive,
      });

      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }

      const fresh = await getAdminEmployeesData();
      setEmployees(fresh.employees);
      setOffices(fresh.offices);
      setEditingId(null);
      setFeedback({
        type: "success",
        message: "Data pegawai berhasil diperbarui.",
      });
    });
  };

  const q = searchQuery.trim().toLowerCase();
  const filtered = employees.filter(
    (emp) =>
      !q ||
      emp.full_name.toLowerCase().includes(q) ||
      emp.employee_id.toLowerCase().includes(q) ||
      (emp.department || "").toLowerCase().includes(q)
  );

  const editFormContent = (empId: string, scopePrefix: string) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
      <div>
        <label
          htmlFor={`${scopePrefix}-dept-${empId}`}
          className="block text-[11px] font-semibold text-ink-secondary mb-1"
        >
          Departemen / Divisi
        </label>
        <input
          id={`${scopePrefix}-dept-${empId}`}
          type="text"
          value={draftDept}
          onChange={(e) => setDraftDept(e.target.value)}
          placeholder="Contoh: Engineering"
          className="w-full px-3 h-9 rounded-lg bg-surface border border-border text-xs font-medium text-ink focus:border-accent"
        />
      </div>

      <div>
        <label
          htmlFor={`${scopePrefix}-office-${empId}`}
          className="block text-[11px] font-semibold text-ink-secondary mb-1"
        >
          Penempatan Kantor
        </label>
        <select
          id={`${scopePrefix}-office-${empId}`}
          value={draftOfficeId}
          onChange={(e) => setDraftOfficeId(e.target.value)}
          className="w-full px-3 h-9 rounded-lg bg-surface border border-border text-xs font-medium text-ink focus:border-accent"
        >
          <option value="">Default Kantor Utama</option>
          {offices.map((office) => (
            <option key={office.id} value={office.id}>
              {office.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`${scopePrefix}-role-${empId}`}
          className="block text-[11px] font-semibold text-ink-secondary mb-1"
        >
          Role Akses
        </label>
        <select
          id={`${scopePrefix}-role-${empId}`}
          value={draftRole}
          onChange={(e) => setDraftRole(e.target.value as UserRole)}
          className="w-full px-3 h-9 rounded-lg bg-surface border border-border text-xs font-medium text-ink focus:border-accent"
        >
          {ROLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`${scopePrefix}-active-${empId}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer"
        >
          <input
            id={`${scopePrefix}-active-${empId}`}
            type="checkbox"
            checked={draftActive}
            onChange={(e) => setDraftActive(e.target.checked)}
            className="h-4 w-4"
          />
          <span>Aktif</span>
        </label>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSave(empId)}
            disabled={isPending}
            className="h-9 px-3.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-fg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{isPending ? "..." : "Simpan"}</span>
          </button>
          <button
            type="button"
            onClick={cancelEdit}
            disabled={isPending}
            aria-label="Batal"
            className="h-9 w-9 rounded-lg border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-[-0.025em]">
            Manajemen Data Pegawai
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Atur departemen, penempatan kantor, role akses, dan status aktif ({employees.length} terdaftar)
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <label htmlFor="employees-search" className="sr-only">
            Cari pegawai
          </label>
          <Search className="h-3.5 w-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="employees-search"
            type="search"
            enterKeyHint="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, ID, atau divisi..."
            className="w-full pl-9 pr-3 h-9 text-xs bg-surface border border-border rounded-lg text-ink placeholder:text-ink-muted focus:border-accent transition-colors"
          />
        </div>
      </div>

      {!isHrAdmin && (
        <div className="p-3.5 rounded-lg bg-signal-warn-bg border border-signal-warn-border text-xs font-medium text-signal-warn">
          Mode baca saja: akun Anda berstatus Supervisor. Hanya role HR Admin yang dapat mengubah data pegawai.
        </div>
      )}

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live={feedback.type === "error" ? "assertive" : "polite"}
          className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-signal-ok-bg border-signal-ok-border text-signal-ok"
              : "bg-signal-danger-bg border-signal-danger-border text-signal-danger"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-2">
            <Users className="h-7 w-7 text-ink-muted" />
            <p className="text-sm font-semibold text-ink">
              Tidak ada pegawai ditemukan
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="employees-table-caption"
              className="hidden lg:block overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <caption id="employees-table-caption" className="sr-only">
                  Daftar pegawai terdaftar
                </caption>
                <thead>
                  <tr className="bg-surface-subtle/80 border-b border-border text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th scope="col" className="py-2.5 px-4">Pegawai</th>
                    <th scope="col" className="py-2.5 px-3">ID</th>
                    <th scope="col" className="py-2.5 px-3">Divisi</th>
                    <th scope="col" className="py-2.5 px-3">Kantor</th>
                    <th scope="col" className="py-2.5 px-3">Role</th>
                    <th scope="col" className="py-2.5 px-3">Status</th>
                    {isHrAdmin && <th scope="col" className="py-2.5 px-4 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle text-xs">
                  {filtered.map((emp) => {
                    const isEditing = editingId === emp.id;
                    return (
                      <Fragment key={emp.id}>
                        <tr
                          className={`transition-colors ${
                            isEditing
                              ? "bg-accent-soft/45"
                              : "hover:bg-surface-subtle/50"
                          }`}
                        >
                          <th scope="row" className="py-3 px-4 font-semibold text-ink text-[13px] text-left">
                            {emp.full_name}
                          </th>
                          <td className="py-3 px-3 font-mono text-ink-secondary">
                            {emp.employee_id}
                          </td>
                          <td className="py-3 px-3 text-ink-secondary">
                            {emp.department || "—"}
                          </td>
                          <td className="py-3 px-3 text-ink-secondary">
                            {emp.office_id
                              ? officeNameById.get(emp.office_id) || "Terpasang"
                              : "Default"}
                          </td>
                          <td className="py-3 px-3">
                            <RoleBadge role={emp.role} />
                          </td>
                          <td className="py-3 px-3">
                            {emp.is_active ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-signal-ok-bg text-signal-ok border border-signal-ok-border">
                                <span className="h-1.5 w-1.5 rounded-full bg-signal-ok" />
                                Aktif
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-signal-danger-bg text-signal-danger border border-signal-danger-border">
                                Nonaktif
                              </span>
                            )}
                          </td>
                          {isHrAdmin && (
                            <td className="py-3 px-4 text-right">
                              {!isEditing && (
                                <button
                                  type="button"
                                  onClick={() => startEdit(emp)}
                                  aria-label={`Edit data ${emp.full_name}`}
                                  className="h-8 px-2.5 rounded-lg border border-border bg-surface text-xs font-medium text-ink hover:bg-surface-subtle inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <Pencil className="h-3 w-3 text-accent" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                              )}
                            </td>
                          )}
                        </tr>
                        {isEditing && (
                          <tr className="bg-surface-subtle/60">
                            <td colSpan={isHrAdmin ? 7 : 6} className="px-4 py-4">
                              {editFormContent(emp.id, "desktop")}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked View */}
            <div className="lg:hidden divide-y divide-border-subtle">
              {filtered.map((emp) => {
                const isEditing = editingId === emp.id;
                return (
                  <div key={emp.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-ink">
                            {emp.full_name}
                          </p>
                          <RoleBadge role={emp.role} />
                          {!emp.is_active && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-signal-danger-bg text-signal-danger border border-signal-danger-border">
                              Nonaktif
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-secondary mt-1">
                          <span className="font-mono text-ink-muted">
                            {emp.employee_id}
                          </span>
                          {` • Divisi: ${emp.department || "-"}`}
                          {` • Kantor: ${
                            emp.office_id
                              ? officeNameById.get(emp.office_id) || "Terpasang"
                              : "Default"
                          }`}
                        </p>
                      </div>

                      {isHrAdmin && !isEditing && (
                        <button
                          type="button"
                          onClick={() => startEdit(emp)}
                          aria-label={`Edit data ${emp.full_name}`}
                          className="h-8 px-2.5 rounded-lg border border-border bg-surface text-xs font-medium text-ink hover:bg-surface-subtle flex items-center gap-1.5 shrink-0"
                        >
                          <Pencil className="h-3 w-3 text-accent" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    {isEditing && (
                      <div className="mt-4 pt-4 border-t border-border-subtle">
                        {editFormContent(emp.id, "mobile")}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
