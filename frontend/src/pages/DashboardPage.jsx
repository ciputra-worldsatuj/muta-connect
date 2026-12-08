import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../api/client';
import { LoadingBanner } from '../components/common/SkeletonPage';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Calendar,
  Vote,
  QrCode
} from 'lucide-react';

export function DashboardPage() {
  const { currentUser, currentTenant, currentSession } = useApp();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const sessionId = currentSession?.id || 's-2026-muta';
  const tenantId = currentTenant?.id || 't-cw1';

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await ApiService.get('getProjectorData', { sessionId, tenantId });
        if (active) setStats(res);
      } catch (e) {
        console.error(e);
      } finally {
        if (active) setLoading(false);
      }
    };
    setLoading(true);
    loadStats();
    const interval = setInterval(loadStats, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [sessionId, tenantId]);

  const quorum = stats?.quorumPercent || 0;
  const threshold = stats?.quorumThreshold || 50;
  const sessionTitle = stats?.sessionTitle || currentSession?.judul || currentSession?.title || 'Sidang PPPSRS';
  const sessionStatus = stats?.sessionStatus || currentSession?.status || 'Draft';

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-primary to-blue-900 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-brand-dark-accent font-semibold uppercase tracking-wider mb-1">
            <span>Beranda [{currentUser.role.toUpperCase()}]</span>
            <span>•</span>
            <span>{currentTenant?.name}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            Selamat Datang, {currentUser.name}
          </h1>
          <p className="text-xs text-blue-100 mt-1 max-w-xl">
            Sidang Aktif: <strong className="text-white">{sessionTitle}</strong> ({sessionStatus})
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {loading && <LoadingBanner text="Memuat data..." dark />}
          <a
            href="#/proyektor/kehadiran"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/20 transition-colors"
          >
            Layar Proyektor
          </a>
        </div>
      </div>

      {/* Metric Cards Skeleton (IA Section 6) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-card p-4 rounded-xl border border-surface-border shadow-sm">
          <div className="flex items-center justify-between text-content-muted mb-2">
            <span className="text-xs font-medium">Kuorum Terkini</span>
            <TrendingUp className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="text-2xl font-bold text-brand-primary tabular-nums">
            {loading && !stats ? 'Memuat...' : `${quorum.toFixed(2)}%`}
          </div>
          <div className="text-[11px] text-status-warning font-medium mt-1">Ambang batas: &gt; {threshold.toFixed(2)}%</div>
        </div>

        <div className="bg-surface-card p-4 rounded-xl border border-surface-border shadow-sm">
          <div className="flex items-center justify-between text-content-muted mb-2">
            <span className="text-xs font-medium">Peserta Hadir</span>
            <Users className="w-4 h-4 text-status-success" />
          </div>
          <div className="text-2xl font-bold text-content-main tabular-nums">
            {loading && !stats ? 'Memuat...' : `${stats?.presentMembers || 0} / ${stats?.totalMembers || 0}`}
          </div>
          <div className="text-[11px] text-content-muted mt-1">
            {stats?.presentNpp ? `${stats.presentNpp.toFixed(4)} NPP terwakili` : 'Menunggu kehadiran'}
          </div>
        </div>

        <div className="bg-surface-card p-4 rounded-xl border border-surface-border shadow-sm">
          <div className="flex items-center justify-between text-content-muted mb-2">
            <span className="text-xs font-medium">Status Sidang</span>
            <Calendar className="w-4 h-4 text-brand-primary" />
          </div>
          <div className="text-xl font-bold text-content-main">{sessionStatus}</div>
          <div className="text-[11px] text-content-muted mt-1">
            {sessionStatus === 'Berjalan' ? 'Sidang sedang berlangsung' : sessionStatus === 'Ditutup' ? 'Sidang selesai & dikunci' : 'Mulai Sidang belum ditekan'}
          </div>
        </div>

        <div className="bg-surface-card p-4 rounded-xl border border-surface-border shadow-sm">
          <div className="flex items-center justify-between text-content-muted mb-2">
            <span className="text-xs font-medium">Peringatan QR</span>
            <AlertTriangle className="w-4 h-4 text-status-danger" />
          </div>
          <div className="text-2xl font-bold text-content-main tabular-nums">0</div>
          <div className="text-[11px] text-status-success font-medium mt-1">Tidak ada anomali</div>
        </div>
      </div>

      {/* Shortcut Sesuai Peran (IA Section 6) */}
      <div className="bg-surface-card p-6 rounded-xl border border-surface-border shadow-sm">
        <h2 className="text-sm font-bold text-content-main mb-4 uppercase tracking-wider">
          Pintasan Aksi Cepat ({currentUser.role.toUpperCase()})
        </h2>

        {currentUser.role === 'petugas' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="#/registrasi/scan"
              className="p-5 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-primary text-white flex items-center justify-center font-bold">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-brand-primary text-base">Buka Kamera Scan QR</div>
                <div className="text-xs text-content-muted">Layar check-in peserta meja registrasi</div>
              </div>
            </a>

            <a
              href="#/registrasi/manual"
              className="p-5 rounded-xl bg-slate-50 border border-surface-border hover:bg-slate-100 transition-colors flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-accent text-white flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-content-main text-base">Check-in Manual</div>
                <div className="text-xs text-content-muted">Cari nomor unit / nama peserta</div>
              </div>
            </a>
          </div>
        )}

        {currentUser.role !== 'petugas' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <a href="#/anggota" className="p-3 bg-surface-bg rounded-lg border border-surface-border hover:border-brand-primary text-center transition-colors">
              <Users className="w-5 h-5 mx-auto text-brand-primary mb-1" />
              <div className="text-xs font-semibold">Anggota</div>
            </a>
            <a href={`#/sidang/${currentSession?.id}/agenda`} className="p-3 bg-surface-bg rounded-lg border border-surface-border hover:border-brand-primary text-center transition-colors">
              <Vote className="w-5 h-5 mx-auto text-brand-accent mb-1" />
              <div className="text-xs font-semibold">Agenda Soal</div>
            </a>
            <a href="#/panitia/sidang" className="p-3 bg-surface-bg rounded-lg border border-surface-border hover:border-brand-primary text-center transition-colors">
              <Clock className="w-5 h-5 mx-auto text-status-warning mb-1" />
              <div className="text-xs font-semibold">Kendali Sidang</div>
            </a>
            <a href="#/laporan" className="p-3 bg-surface-bg rounded-lg border border-surface-border hover:border-brand-primary text-center transition-colors">
              <CheckCircle2 className="w-5 h-5 mx-auto text-status-success mb-1" />
              <div className="text-xs font-semibold">Laporan</div>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
