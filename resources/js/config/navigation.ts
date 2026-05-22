import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Wallet,
  Bell,
  Settings,
  Building2,
  UserCheck,
  FileText,
  CreditCard,
  ReceiptText,
  Megaphone,
  ScanLine,
  ChartBar,
  BookMarked,
  UserCog,
  School,
  ActivityIcon,
  Cpu,
  MessageCircle,
  CheckCircle2,
  BarChart2,
  Trophy,
  Upload,
  Fingerprint,
} from 'lucide-react'
import type { NavGroup } from '@/types/nav'
import { Activity } from 'react'

export const superadminNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',       href: '/superadmin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Master Data',
    items: [
      { title: 'Manajemen User',      href: '/superadmin/users',      icon: Users },
      { title: 'Jurusan',             href: '/superadmin/jurusan',    icon: Building2 },
      { title: 'Kelas',               href: '/superadmin/kelas',      icon: School },
      { title: 'Data Siswa', href: '/superadmin/siswa', icon: GraduationCap },
      { title: 'Mata Pelajaran',      href: '/superadmin/mapel',      icon: BookOpen },
      { title: 'Jadwal Pelajaran',    href: '/superadmin/jadwal',     icon: Calendar },
      { title: 'Tahun Akademik',      href: '/superadmin/tahun-akademik', icon: BookMarked },
      { title: 'Data Alumni', href: '/superadmin/alumni', icon: GraduationCap },
      { title: 'Import Siswa', href: '/superadmin/import-siswa', icon: Upload },
    ],
  },
  {
    label: 'Absensi RFID',
    items: [
      { title: 'Kartu RFID', href: '/superadmin/rfid', icon: ScanLine },
      { title: 'Manajemen Fingerprint', href: '/superadmin/fingerprint', icon: Fingerprint },
      { title: 'Device Fingerspot',   href: '/superadmin/devices', icon: Cpu },
      { title: 'Log Fingerspot', href: '/superadmin/fingerspot-log', icon: ActivityIcon },
      { title: 'Rekap Absensi Siswa', href: '/superadmin/absensi-siswa', icon: ClipboardCheck },
      { title: 'Rekap Absensi Guru', href: '/superadmin/absensi-guru', icon: UserCheck },
      { title: 'Izin Absensi', href: '/superadmin/izin-absensi', icon: FileText },
      { title: 'Laporan Absensi', href: '/superadmin/laporan-absensi', icon: FileText },
      { title: 'Log WhatsApp', href: '/superadmin/wa-log', icon: MessageCircle },
    ],
  },
  {
    label: 'Keuangan',
    items: [
      { title: 'Jenis Pembayaran', href: '/superadmin/jenis-pembayaran', icon: CreditCard },
      { title: 'Tagihan',         href: '/superadmin/tagihan',          icon: ReceiptText },
      { title: 'Laporan Keuangan', href: '/bendahara/laporan-keuangan', icon: BarChart2 },
    ],
  },
  {
    label: 'Lainnya',
    items: [
      { title: 'Pengumuman', href: '/superadmin/pengumuman', icon: Megaphone },
      { title: 'Pengaturan', href: '/superadmin/settings', icon: Settings }
    ],
  },
]

export const guruNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',           href: '/guru/dashboard',        icon: LayoutDashboard },
    ],
  },
  {
    label: 'Akademik',
    items: [
      { title: 'Jadwal Mengajar',     href: '/guru/jadwal-mengajar',           icon: Calendar },
      { title: 'Absensi Saya',        href: '/guru/absensi',          icon: ClipboardCheck },
      { title: 'Input Nilai', href: '/guru/nilai', icon: BookOpen },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman',       icon: Megaphone },
      
    ],
  },

]

export const waliKelasNav: NavGroup[] = [
  {
    items: [
      { title: 'Wali Kelas', href: '/guru/wali-kelas', icon: Users },
    ],
  },
  {
    label: 'Kelas Saya',
    items: [
      { title: 'Absensi Kelas',       href: '/wali-kelas/absensi',    icon: ClipboardCheck },
      { title: 'Izin & Keterangan',   href: '/wali-kelas/izin',       icon: UserCheck },
      { title: 'Laporan Absensi',     href: '/wali-kelas/laporan',    icon: FileText },
      { title: 'Leger Nilai', href: '/wali-kelas/nilai', icon: Trophy },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman', icon: Megaphone },
    ],
  },
]

export const wakaNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',           href: '/waka/dashboard',        icon: LayoutDashboard },
    ],
  },
  {
    label: 'Akademik',
    items: [
      { title: 'Mata Pelajaran',      href: '/waka/mapel',            icon: BookOpen },
      { title: 'Jadwal Pelajaran',    href: '/waka/jadwal',           icon: Calendar },
      { title: 'Manajemen Kelas',     href: '/waka/kelas',            icon: School },
    ],
  },
  {
    label: 'Absensi',
    items: [
      { title: 'Rekap Absensi Siswa', href: '/waka/absensi/siswa',    icon: ClipboardCheck },
      { title: 'Rekap Absensi Guru',  href: '/waka/absensi/guru',     icon: UserCheck },
      { title: 'Laporan',             href: '/waka/absensi/laporan',  icon: FileText },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman',       icon: Megaphone },
    ],
  },
]

export const bendaharaNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',           href: '/bendahara/dashboard',   icon: LayoutDashboard },
    ],
  },
  {
    label: 'Keuangan',
    items: [
      { title: 'Jenis Pembayaran',    href: '/bendahara/jenis',       icon: CreditCard },
      { title: 'Generate Tagihan',    href: '/bendahara/generate',    icon: ReceiptText },
      { title: 'Verifikasi Transfer', href: '/bendahara/verifikasi', icon: CheckCircle2 },
      { title: 'Reminder WA', href: '/bendahara/reminder', icon: MessageCircle },
      { title: 'Input Pembayaran', href: '/bendahara/pembayaran/buat', icon: Wallet },
      { title: 'Laporan Keuangan', href: '/bendahara/laporan-keuangan', icon: BarChart2 },
      { title: 'Riwayat Pembayaran', href: '/bendahara/pembayaran', icon: ReceiptText, exact: true },

    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman',       icon: Megaphone },
    ],
  },
]

export const siswaNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',           href: '/siswa/dashboard',       icon: LayoutDashboard },
    ],
  },
  {
    label: 'Akademik',
    items: [
      { title: 'Jadwal Pelajaran',    href: '/siswa/jadwal',          icon: Calendar },
      { title: 'Absensi Saya',        href: '/siswa/absensi',         icon: ClipboardCheck },
    ],
  },
  {
    label: 'Keuangan',
    items: [
      { title: 'Tagihan Saya',  href: '/siswa/tagihan', icon: ReceiptText },
      { title: 'Riwayat Pembayaran',  href: '/siswa/pembayaran',      icon: Wallet },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman',      icon: Megaphone },
    ],
  },
]

export const orangTuaNav: NavGroup[] = [
  {
    items: [
      { title: 'Dashboard',           href: '/orang-tua/dashboard',   icon: LayoutDashboard },
    ],
  },
  {
    label: 'Pantau Anak',
    items: [
      { title: 'Absensi Anak',        href: '/orang-tua/absensi',     icon: ClipboardCheck },
      { title: 'Nilai Anak', href: '/orang-tua/nilai', icon: BookOpen },
      { title: 'Tagihan Anak', href: '/orang-tua/tagihan', icon: ReceiptText },
      { title: 'Riwayat Pembayaran',  href: '/orang-tua/pembayaran',  icon: Wallet },
    ],
  },
  {
    label: 'Informasi',
    items: [
      { title: 'Pengumuman',          href: '/pengumuman',  icon: Megaphone },
    ],
  },
]