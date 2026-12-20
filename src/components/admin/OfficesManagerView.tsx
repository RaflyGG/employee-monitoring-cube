"use client";

import { useState, useTransition } from "react";
import {
  MapPin,
  Plus,
  Save,
  Crosshair,
  ExternalLink,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
} from "lucide-react";
import { getAdminOffices, upsertOfficeAction } from "@/actions/admin";
import type { Office } from "@/types/database";

export function OfficesManagerView({
  initialOffices,
  isHrAdmin,
  initialError,
}: {
  initialOffices: Office[];
  isHrAdmin: boolean;
  initialError?: string;
}) {
  const [offices, setOffices] = useState<Office[]>(initialOffices);
  const [editingId, setEditingId] = useState<string | null>(
    initialOffices[0]?.id || null
  );
  const [name, setName] = useState<string>(
    initialOffices[0]?.name || "Kantor Utama CUBE"
  );
  const [latitude, setLatitude] = useState<string>(
    initialOffices[0] ? String(initialOffices[0].latitude) : "-6.9703801"
  );
  const [longitude, setLongitude] = useState<string>(
    initialOffices[0] ? String(initialOffices[0].longitude) : "107.6302057"
  );
  const [radiusMeters, setRadiusMeters] = useState<string>(
    initialOffices[0] ? String(initialOffices[0].radius_meters) : "200"
  );
  const [workStart, setWorkStart] = useState<string>(
    initialOffices[0]?.work_start_time?.slice(0, 5) || "09:00"
  );
  const [workEnd, setWorkEnd] = useState<string>(
    initialOffices[0]?.work_end_time?.slice(0, 5) || "17:00"
  );
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(
    initialError ? { type: "error", message: initialError } : null
  );
  const [isPending, startTransition] = useTransition();

  const selectOffice = (office: Office) => {
    setEditingId(office.id);
    setName(office.name);
    setLatitude(String(office.latitude));
    setLongitude(String(office.longitude));
    setRadiusMeters(String(office.radius_meters));
    setWorkStart(office.work_start_time.slice(0, 5));
    setWorkEnd(office.work_end_time.slice(0, 5));
    setFeedback(null);
  };

  const prepareNewOffice = () => {
    setEditingId(null);
    setName("");
    setLatitude("");
    setLongitude("");
    setRadiusMeters("200");
    setWorkStart("08:00");
    setWorkEnd("17:00");
    setFeedback(null);
  };

  const fillWithCurrentGps = () => {
    if (!navigator.geolocation) {
      setFeedback({
        type: "error",
        message: "Browser tidak mendukung fitur Geolocation.",
      });
      return;
    }

    setIsLocating(true);
    setFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(7));
        setLongitude(pos.coords.longitude.toFixed(7));
        setIsLocating(false);
        setFeedback({
          type: "success",
          message: "Koordinat GPS saat ini berhasil diisi.",
        });
      },
      () => {
        setIsLocating(false);
        setFeedback({
          type: "error",
          message: "Gagal mengambil GPS. Pastikan izin lokasi browser aktif.",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsedLat = Number(latitude);
    const parsedLng = Number(longitude);
    const parsedRadius = Number(radiusMeters);

    startTransition(async () => {
      const res = await upsertOfficeAction({
        id: editingId || undefined,
        name,
        latitude: parsedLat,
        longitude: parsedLng,
        radius_meters: parsedRadius,
        work_start_time: workStart,
        work_end_time: workEnd,
      });

      if (res.error) {
        setFeedback({ type: "error", message: res.error });
        return;
      }

      const fresh = await getAdminOffices();
      setOffices(fresh.offices);
      if (res.office) {
        selectOffice(res.office);
      }
      setFeedback({
        type: "success",
        message: "Konfigurasi lokasi kantor berhasil disimpan.",
      });
    });
  };

  const hasValidPreview =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink tracking-[-0.025em]">
            Pengaturan Kantor &amp; Geofence
          </h1>
          <p className="text-xs text-ink-secondary mt-1">
            Tentukan titik koordinat GPS kantor, radius aman presensi, dan jam kerja
          </p>
        </div>

        {isHrAdmin && (
          <button
            type="button"
            onClick={prepareNewOffice}
            className="h-9 px-3.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-fg text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kantor</span>
          </button>
        )}
      </div>

      {!isHrAdmin && (
        <div className="p-3.5 rounded-lg bg-signal-warn-bg border border-signal-warn-border text-xs font-medium text-signal-warn">
          Mode baca saja: hanya role HR Admin yang dapat mengubah titik kantor atau jam kerja.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Office Directory */}
        <div className="lg:col-span-4 bg-surface border border-border rounded-xl p-4 flex flex-col gap-3">
          <h2 className="text-xs font-semibold text-ink-secondary">
            Daftar Kantor ({offices.length})
          </h2>

          {offices.length === 0 ? (
            <div className="p-6 text-center bg-surface-subtle rounded-lg border border-dashed border-border">
              <Building2 className="h-6 w-6 text-ink-muted mx-auto mb-2" />
              <p className="text-xs text-ink-secondary leading-relaxed">
                Belum ada kantor di database. Simpan form di samping untuk membuat kantor pertama.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {offices.map((office) => {
                const selected = editingId === office.id;
                return (
                  <button
                    key={office.id}
                    type="button"
                    onClick={() => selectOffice(office)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      selected
                        ? "bg-accent text-accent-fg border-accent"
                        : "bg-surface-subtle/60 text-ink border-border hover:bg-surface-subtle"
                    }`}
                  >
                    <p className="text-sm font-semibold">{office.name}</p>
                    <p
                      className={`text-[11px] font-mono tabular-nums mt-1 ${
                        selected ? "text-accent-fg/85" : "text-ink-secondary"
                      }`}
                    >
                      Radius {office.radius_meters}m &bull;{" "}
                      {office.work_start_time.slice(0, 5)} -{" "}
                      {office.work_end_time.slice(0, 5)} WIB
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Office Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-subtle">
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent" />
              <span>
                {editingId ? "Edit Konfigurasi Kantor" : "Tambah Kantor Baru"}
              </span>
            </h2>

            {isHrAdmin && (
              <button
                type="button"
                onClick={fillWithCurrentGps}
                disabled={isLocating}
                className="h-8 px-3 rounded-lg bg-surface-subtle border border-border text-xs font-semibold text-ink hover:bg-surface-hover flex items-center gap-1.5 transition-colors"
              >
                <Crosshair className="h-3.5 w-3.5 text-accent" />
                <span>
                  {isLocating ? "Mengambil GPS..." : "Ambil GPS Lokasi Saya"}
                </span>
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="office-name"
              className="block text-xs font-semibold text-ink mb-1.5"
            >
              Nama Kantor
            </label>
            <input
              id="office-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isHrAdmin}
              required
              placeholder="Kantor Utama Cube Studio"
              className="w-full px-3.5 h-10 rounded-lg bg-canvas border border-border text-sm font-medium text-ink disabled:opacity-60 focus:bg-surface focus:border-accent transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="office-lat"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Latitude
              </label>
              <input
                id="office-lat"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                disabled={!isHrAdmin}
                required
                placeholder="-6.9703801"
                className="w-full px-3.5 h-10 rounded-lg bg-canvas border border-border text-sm font-mono tabular-nums text-ink disabled:opacity-60 focus:bg-surface focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="office-lng"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Longitude
              </label>
              <input
                id="office-lng"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                disabled={!isHrAdmin}
                required
                placeholder="107.6302057"
                className="w-full px-3.5 h-10 rounded-lg bg-canvas border border-border text-sm font-mono tabular-nums text-ink disabled:opacity-60 focus:bg-surface focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="office-radius"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Radius Aman (Meter)
              </label>
              <input
                id="office-radius"
                type="number"
                min={10}
                step={10}
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(e.target.value)}
                disabled={!isHrAdmin}
                required
                className="w-full px-3.5 h-10 rounded-lg bg-canvas border border-border text-sm font-mono tabular-nums text-ink disabled:opacity-60 focus:bg-surface focus:border-accent transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="office-work-start"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Jam Masuk (Batas Tepat Waktu WIB)
              </label>
              <div className="flex items-center bg-canvas border border-border rounded-lg px-3.5 h-10">
                <Clock className="h-4 w-4 text-accent mr-2 shrink-0" aria-hidden="true" />
                <input
                  id="office-work-start"
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                  disabled={!isHrAdmin}
                  required
                  className="w-full text-sm font-mono tabular-nums font-medium text-ink bg-transparent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="office-work-end"
                className="block text-xs font-semibold text-ink mb-1.5"
              >
                Jam Pulang (WIB)
              </label>
              <div className="flex items-center bg-canvas border border-border rounded-lg px-3.5 h-10">
                <Clock className="h-4 w-4 text-ink-muted mr-2 shrink-0" aria-hidden="true" />
                <input
                  id="office-work-end"
                  type="time"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                  disabled={!isHrAdmin}
                  required
                  className="w-full text-sm font-mono tabular-nums font-medium text-ink bg-transparent"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle">
            {hasValidPreview ? (
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-signal-info hover:underline inline-flex items-center gap-1.5"
              >
                <span>Cek Titik di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span />
            )}

            {isHrAdmin && (
              <button
                type="submit"
                disabled={isPending}
                className="h-10 px-5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-50 text-accent-fg text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Save className="h-4 w-4" />
                <span>{isPending ? "Menyimpan..." : "Simpan Konfigurasi"}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
