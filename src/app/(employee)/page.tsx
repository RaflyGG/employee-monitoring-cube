"use client";

import { useState, useEffect, useCallback } from "react";
import {
  MapPin,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Building,
  AlertCircle,
} from "lucide-react";
import { checkGeofence, DEFAULT_OFFICE, OfficeConfig } from "@/utils/geofence";
import {
  getTodayAttendance,
  clockInAction,
  clockOutAction,
} from "@/actions/attendance";
import type { Attendance } from "@/types/database";

type AttendanceState = "NOT_CHECKED_IN" | "CHECKED_IN" | "COMPLETED";

export default function AttendancePage() {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
      setCurrentDate(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const [officeConfig, setOfficeConfig] = useState<OfficeConfig>(DEFAULT_OFFICE);
  const [attendanceRecord, setAttendanceRecord] = useState<Attendance | null>(
    null
  );
  const [isLoadingRecord, setIsLoadingRecord] = useState<boolean>(true);
  const [actionError, setActionError] = useState<string | null>(null);

  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [geoStatus, setGeoStatus] = useState<
    "loading" | "inside" | "outside" | "error"
  >("loading");
  const [geoDistance, setGeoDistance] = useState<number | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [isRefreshingGps, setIsRefreshingGps] = useState<boolean>(false);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      queueMicrotask(() => {
        setGeoStatus("error");
        setGeoError("Browser Anda tidak mendukung fitur Geolocation.");
        setIsRefreshingGps(false);
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ latitude, longitude });

        const result = checkGeofence(latitude, longitude, officeConfig);
        setGeoDistance(result.distance);
        setGeoStatus(result.isInside ? "inside" : "outside");
        setIsRefreshingGps(false);
      },
      (error) => {
        setIsRefreshingGps(false);
        setGeoStatus("error");
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGeoError("Izin akses lokasi ditolak. Aktifkan GPS pada perangkat.");
            break;
          case error.POSITION_UNAVAILABLE:
            setGeoError("Sinyal GPS tidak tersedia atau tidak akurat.");
            break;
          case error.TIMEOUT:
            setGeoError("Waktu pencarian sinyal GPS habis. Coba lagi.");
            break;
          default:
            setGeoError("Gagal mendeteksi lokasi.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  }, [officeConfig]);

  const handleRefreshLocation = () => {
    setGeoStatus("loading");
    setGeoError(null);
    setIsRefreshingGps(true);
    requestLocation();
  };

  const loadInitialData = useCallback(async () => {
    try {
      const data = await getTodayAttendance();
      if (data.office) {
        setOfficeConfig({
          latitude: data.office.latitude,
          longitude: data.office.longitude,
          radiusMeters: data.office.radius_meters,
        });
      }
      setAttendanceRecord(data.attendance);
    } catch (err: unknown) {
      console.error("Gagal memuat status absensi:", err);
    } finally {
      setIsLoadingRecord(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      void loadInitialData();
    });
  }, [loadInitialData]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  const attendanceState: AttendanceState = !attendanceRecord
    ? "NOT_CHECKED_IN"
    : !attendanceRecord.clock_out
    ? "CHECKED_IN"
    : "COMPLETED";

  const [note, setNote] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const formatTimeStr = (isoString?: string | null) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    return date.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  const calculateWorkHours = () => {
    if (!attendanceRecord?.clock_in || !attendanceRecord?.clock_out) return "-";
    const start = new Date(attendanceRecord.clock_in).getTime();
    const end = new Date(attendanceRecord.clock_out).getTime();
    const diffMs = Math.max(0, end - start);
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours} jam ${minutes} menit`;
  };

  const handleClockIn = async () => {
    if (!userCoords || geoStatus === "loading") {
      setActionError("Menunggu koordinat GPS yang akurat.");
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const result = await clockInAction({
      latitude: userCoords.latitude,
      longitude: userCoords.longitude,
      notes: note,
    });

    setIsSubmitting(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    if (result.attendance) {
      setAttendanceRecord(result.attendance);
      setNote("");
    }
  };

  const handleClockOut = async () => {
    if (!userCoords || geoStatus === "loading") {
      setActionError("Menunggu koordinat GPS yang akurat.");
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const result = await clockOutAction({
      latitude: userCoords.latitude,
      longitude: userCoords.longitude,
      notes: note,
    });

    setIsSubmitting(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    if (result.attendance) {
      setAttendanceRecord(result.attendance);
      setNote("");
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Unified Live Timecard & Geofence Sheet */}
      <section className="bg-surface border border-border rounded-xl overflow-hidden transition-colors duration-150">
        {/* Live Clock Header */}
        <div className="p-5 text-center">
          <p className="text-xs font-medium text-ink-secondary">
            {currentDate || "Memuat tanggal..."}
          </p>
          <div className="my-2.5 flex items-baseline justify-center gap-2">
            <span className="font-mono tabular-nums text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink">
              {currentTime || "--:--:--"}
            </span>
            <span className="text-[11px] font-semibold text-accent bg-accent-soft px-2 py-0.5 rounded-md border border-accent-border">
              WIB
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-ink-secondary font-medium bg-surface-subtle px-3 py-1 rounded-full border border-border-subtle">
            <Building className="h-3.5 w-3.5 text-accent shrink-0" />
            <span>Kantor Utama (Radius {officeConfig.radiusMeters}m)</span>
          </div>
        </div>

        {/* Integrated GPS Validation Band */}
        <div className="border-t border-border-subtle p-4 bg-surface-subtle/40">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent" />
              <h2 className="text-xs font-semibold text-ink">
                Validasi Lokasi GPS
              </h2>
            </div>
            <button
              type="button"
              onClick={handleRefreshLocation}
              disabled={isRefreshingGps}
              aria-label="Refresh Lokasi"
              className="h-7 w-7 rounded-md border border-border bg-surface text-ink-secondary hover:text-ink hover:bg-surface-subtle disabled:opacity-50 flex items-center justify-center transition-colors"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  isRefreshingGps ? "animate-spin text-accent" : ""
                }`}
              />
            </button>
          </div>

          {geoStatus === "loading" && (
            <div className="flex items-center gap-2.5 p-3 bg-surface rounded-lg border border-border">
              <RefreshCw className="h-4 w-4 text-accent animate-spin shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-ink">
                  Mencari sinyal GPS...
                </span>
                <span className="text-[11px] text-ink-secondary">
                  Menghitung jarak ke titik kantor
                </span>
              </div>
            </div>
          )}

          {geoStatus === "inside" && (
            <div className="flex items-start gap-2.5 p-3 bg-signal-ok-bg border border-signal-ok-border rounded-lg">
              <ShieldCheck className="h-4 w-4 text-signal-ok shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-ink leading-snug">
                  Di dalam radius kantor ({geoDistance ?? 0} meter)
                </span>
                <span className="text-[11px] text-signal-ok mt-0.5">
                  Koordinat terverifikasi dalam zona aman presensi.
                </span>
              </div>
            </div>
          )}

          {geoStatus === "outside" && (
            <div className="flex items-start gap-2.5 p-3 bg-signal-warn-bg border border-signal-warn-border rounded-lg">
              <AlertTriangle className="h-4 w-4 text-signal-warn shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-ink leading-snug">
                  Di luar radius kantor ({geoDistance ?? 0} meter)
                </span>
                <span className="text-[11px] text-signal-warn mt-0.5">
                  Jarak Anda melebihi batas radius {officeConfig.radiusMeters}m.
                </span>
              </div>
            </div>
          )}

          {geoStatus === "error" && (
            <div className="flex items-start gap-2.5 p-3 bg-signal-danger-bg border border-signal-danger-border rounded-lg">
              <AlertTriangle className="h-4 w-4 text-signal-danger shrink-0 mt-0.5" />
              <div className="flex-1 flex flex-col">
                <span className="text-xs font-semibold text-signal-danger leading-snug">
                  Gagal Mendapatkan Lokasi
                </span>
                <span className="text-[11px] text-ink-secondary mt-0.5">
                  {geoError || "Pastikan GPS aktif dan izin lokasi diizinkan."}
                </span>
                <button
                  type="button"
                  onClick={handleRefreshLocation}
                  className="mt-1.5 text-xs font-semibold text-signal-danger underline self-start"
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {actionError && (
        <div className="p-3 rounded-lg bg-signal-danger-bg border border-signal-danger-border flex items-start gap-2 text-signal-danger text-xs font-medium">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{actionError}</span>
        </div>
      )}

      {/* Action Section */}
      {isLoadingRecord ? (
        <div className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3 animate-pulse">
          <div className="h-4 w-40 bg-surface-subtle rounded" />
          <div className="h-16 w-full bg-surface-subtle rounded-lg" />
          <div className="h-11 w-full bg-surface-subtle rounded-lg" />
        </div>
      ) : (
        <>
          {attendanceState === "NOT_CHECKED_IN" && (
            <section className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3.5 transition-colors duration-150">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="attendance-note"
                  className="text-xs font-semibold text-ink"
                >
                  Keterangan Hari Ini (Opsional)
                </label>
                <textarea
                  id="attendance-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Bekerja di Divisi Tech, Lantai 3..."
                  className="w-full text-sm p-3 border border-border rounded-lg bg-canvas focus:bg-surface focus:outline-none focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={handleClockIn}
                disabled={geoStatus === "loading" || isSubmitting}
                className="w-full h-12 bg-accent hover:bg-accent-hover active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 text-accent-fg font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {isSubmitting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Clock In Sekarang</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {geoStatus === "loading" && (
                <p className="text-[11px] text-center text-ink-muted">
                  Menunggu akurasi GPS sebelum dapat melakukan absensi...
                </p>
              )}
            </section>
          )}

          {attendanceState === "CHECKED_IN" && (
            <section className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3.5 transition-colors duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle gap-3">
                <div className="flex flex-col">
                  <span className="text-xs text-ink-secondary">
                    Jam Masuk
                  </span>
                  <span className="text-base font-mono tabular-nums font-semibold text-ink mt-0.5">
                    {formatTimeStr(attendanceRecord?.clock_in)} WIB
                  </span>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-signal-ok-bg text-signal-ok border border-signal-ok-border">
                    <span className="h-1.5 w-1.5 rounded-full bg-signal-ok animate-pulse" />
                    Sudah Masuk
                  </span>
                  {attendanceRecord?.status && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        attendanceRecord.status === "ONTIME"
                          ? "bg-surface-subtle text-ink-secondary border-border"
                          : "bg-signal-warn-bg text-signal-warn border-signal-warn-border"
                      }`}
                    >
                      {attendanceRecord.status === "ONTIME"
                        ? "Tepat Waktu"
                        : "Terlambat"}
                    </span>
                  )}
                </div>
              </div>

              {attendanceRecord?.is_out_of_area && (
                <div className="bg-signal-danger-bg border border-signal-danger-border p-2.5 rounded-lg text-xs text-signal-danger font-medium flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Clock-in tercatat di luar area kantor.</span>
                </div>
              )}

              {attendanceRecord?.notes && (
                <div className="bg-surface-subtle p-2.5 rounded-lg border border-border-subtle text-xs text-ink-secondary">
                  <span className="font-semibold text-ink">Catatan Masuk: </span>
                  {attendanceRecord.notes}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-note"
                  className="text-xs font-semibold text-ink"
                >
                  Catatan Sebelum Pulang (Opsional)
                </label>
                <textarea
                  id="checkout-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ringkasan pekerjaan yang selesai hari ini..."
                  className="w-full text-sm p-3 border border-border rounded-lg bg-canvas focus:bg-surface focus:outline-none focus:border-accent text-ink placeholder:text-ink-muted transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={handleClockOut}
                disabled={geoStatus === "loading" || isSubmitting}
                className="w-full h-12 bg-rail text-rail-ink hover:opacity-90 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-opacity"
              >
                {isSubmitting ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>Clock Out Pulang</span>
                    <Clock className="h-4 w-4" />
                  </>
                )}
              </button>
            </section>
          )}

          {attendanceState === "COMPLETED" && (
            <section className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-3.5 transition-colors duration-150">
              <div className="flex items-center gap-2.5 bg-signal-ok-bg border border-signal-ok-border p-3 rounded-lg">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-signal-ok" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-ink">
                    Kehadiran Hari Ini Selesai
                  </span>
                  <span className="text-[11px] text-ink-secondary">
                    Data kehadiran dan jam kerja Anda telah tersimpan rapi.
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-surface-subtle p-3 rounded-lg border border-border-subtle">
                  <span className="text-[11px] text-ink-secondary block">
                    Jam Masuk
                  </span>
                  <span className="text-sm font-mono tabular-nums font-semibold text-ink block mt-0.5">
                    {formatTimeStr(attendanceRecord?.clock_in)} WIB
                  </span>
                  {attendanceRecord?.status && (
                    <span
                      className={`inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        attendanceRecord.status === "ONTIME"
                          ? "bg-surface text-ink-secondary border-border"
                          : "bg-signal-warn-bg text-signal-warn border-signal-warn-border"
                      }`}
                    >
                      {attendanceRecord.status === "ONTIME"
                        ? "Tepat Waktu"
                        : "Terlambat"}
                    </span>
                  )}
                </div>
                <div className="bg-surface-subtle p-3 rounded-lg border border-border-subtle">
                  <span className="text-[11px] text-ink-secondary block">
                    Jam Pulang
                  </span>
                  <span className="text-sm font-mono tabular-nums font-semibold text-ink block mt-0.5">
                    {formatTimeStr(attendanceRecord?.clock_out)} WIB
                  </span>
                  <span className="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-signal-ok-bg text-signal-ok border border-signal-ok-border">
                    Selesai
                  </span>
                </div>
              </div>

              {attendanceRecord?.notes && (
                <div className="bg-surface-subtle p-3 rounded-lg border border-border-subtle text-xs text-ink-secondary">
                  <span className="font-semibold text-ink block mb-0.5">
                    Catatan Hari Ini:
                  </span>
                  {attendanceRecord.notes}
                </div>
              )}

              <div className="bg-accent-soft p-3 rounded-lg border border-accent-border flex items-center justify-between">
                <span className="text-xs text-ink font-medium">
                  Total Durasi Kerja
                </span>
                <span className="text-sm font-mono tabular-nums font-semibold text-accent">
                  {calculateWorkHours()}
                </span>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
