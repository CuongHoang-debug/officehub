import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  LayoutDashboard,
  ClipboardList,
  DoorOpen,
  Car,
  Lightbulb,
  Settings,
  Building2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Eye,
  EyeOff,
  Sun,
  Moon,
  X,
  UserRound,
  KeyRound,
  SlidersHorizontal,
  ChevronUp,
  ListChecks,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, Select } from '@/components/ui/alert';
import './style.css';

const nav = [
  ['/', 'Tổng quan', LayoutDashboard],
  ['/tasks', 'Công việc', ClipboardList],
  ['/rooms', 'Phòng họp', DoorOpen],
  ['/vehicles', 'Xe công ty', Car],
  ['/ideas', 'Ý tưởng cải tiến', Lightbulb],
  ['/admin', 'Quản trị', Settings],
  ['/roadmap', 'Cần hoàn thiện', ListChecks],
];

const labels = {
  TODO: 'Cần làm',
  IN_PROGRESS: 'Đang làm',
  IN_REVIEW: 'Chờ nghiệm thu',
  ON_HOLD: 'Tạm dừng',
  DONE: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  DRAFT: 'Bản nháp',
  SUBMITTED: 'Đã gửi',
  UNDER_REVIEW: 'Đang đánh giá',
  NEED_INFO: 'Cần bổ sung',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
  IMPLEMENTING: 'Đang triển khai',
  IMPLEMENTED: 'Đã áp dụng',
  PENDING: 'Chờ duyệt',
  PENDING_MANAGER: 'Chờ trưởng bộ phận',
  PENDING_OFFICE: 'Chờ điều phối',
  ASSIGNED: 'Đã điều phối',
  COMPLETED: 'Hoàn tất',
};

const TAB_STATUS = {
  '/': {
    done: [
      '4 chỉ số tổng hợp cá nhân (Cần làm, Đang làm, Chờ nghiệm thu, Quá hạn)',
      'Tóm tắt nhanh công việc, lịch họp hôm nay, đơn xe mở và ý tưởng gần đây',
    ],
    pending: [
      ['Code', 'Bộ lọc tổng quan theo phòng ban hoặc khoảng thời gian'],
      ['Nghiệp vụ', 'Thông báo nhắc việc sắp đến hạn và lịch họp sắp diễn ra'],
    ],
  },
  '/tasks': {
    done: [
      'Giao việc theo phòng ban (BOD, DEPT_MGR) và kiểm soát quyền cập nhật',
      'Danh sách đầu việc (checklist) tự tính % tiến độ, bình luận & đính kèm tệp',
      'Luồng nghiệm thu tự động (IN_REVIEW → DONE) và xuất báo cáo CSV',
    ],
    pending: [
      ['Code', 'Giao diện gán người theo dõi (watchers) và sửa/chuyển người thực hiện'],
      ['Nghiệp vụ', 'Cơ chế tự động nhắc việc sắp hết hạn / quá hạn'],
    ],
  },
  '/rooms': {
    done: [
      'Đặt phòng họp, tự động chặn trùng khung giờ (409) và hỗ trợ họp kín',
      'Luồng duyệt/từ chối/thu hồi phòng VIP (OFFICE_ADMIN) và Lịch tuần',
    ],
    pending: [
      ['Code', 'Giao diện mời danh sách người tham gia cuộc họp (people)'],
      ['Nghiệp vụ', 'Quy định xác nhận sử dụng (check-in) hoặc tự nhả phòng nếu quá giờ'],
    ],
  },
  '/vehicles': {
    done: [
      'Đăng ký xe (có lưu nháp) và luồng duyệt 2 cấp (Trưởng bộ phận → Hành chính)',
      'Điều phối xe & tài xế nội tuyến, chống trùng lịch có khoảng đệm (buffer)',
      'Tài xế xác nhận hoàn tất chuyến, xem Lịch tuần và xuất báo cáo CSV',
    ],
    pending: [
      ['Code', 'Ô nhập số ODO trực tiếp trên form hoàn tất khi bật vehicle_require_odo'],
      ['Nghiệp vụ', 'Cảnh báo lịch bảo dưỡng định kỳ và định mức nhiên liệu theo ODO'],
    ],
  },
  '/ideas': {
    done: [
      'Gửi ý tưởng cải tiến (hỗ trợ ẩn danh với đồng nghiệp) và đính kèm tệp',
      'Quy trình đánh giá/phản hồi (IDEA_REVIEWER, BOD) và chuyển thẳng thành công việc',
    ],
    pending: [
      ['Code', 'Tương tác bình chọn / thảo luận nội bộ cho ý tưởng đã công khai'],
      ['Nghiệp vụ', 'Thống kê tỷ lệ áp dụng sáng kiến và ghi nhận khen thưởng'],
    ],
  },
  '/admin': {
    done: [
      'Thêm và chỉnh sửa tài khoản, phòng ban, phòng họp, xe, tài xế, lĩnh vực',
      'Khóa tài khoản an toàn (chặn khóa quản trị viên cuối cùng) và form cấu hình trực quan',
      'Cài đặt font chữ, cỡ chữ (12–22px) và sáng/tối lưu cố định theo tài khoản',
    ],
    pending: [
      ['Code', 'Tab xem nhật ký hoạt động hệ thống trực tiếp trên giao diện'],
      ['Nghiệp vụ', 'Phân quyền chi tiết theo từng tác vụ ngoài 7 nhóm vai trò mặc định'],
    ],
  },
};

function TabRoadmap({ page, title, onOpen }) {
  const info = TAB_STATUS[page];
  if (!info) return null;
  return (
    <Card>
      <CardHeader className="py-3 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {onOpen && (
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground" onClick={onOpen}>
            Mở phân hệ
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border">
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span>Đã hoàn thiện ({info.done.length})</span>
          </div>
          <ul className="space-y-1.5 text-[13px] text-foreground">
            {info.done.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            <span className="size-2 rounded-full bg-amber-500" />
            <span>Chưa hoàn thiện ({info.pending.length})</span>
          </div>
          <ul className="space-y-1.5 text-[13px] text-muted-foreground">
            {info.pending.map(([tag, text], idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                  {tag}
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

const roleLabels = {
  SYS_ADMIN: 'Quản trị hệ thống',
  BOD: 'Ban giám đốc',
  DEPT_MGR: 'Trưởng bộ phận',
  OFFICE_ADMIN: 'Hành chính',
  IDEA_REVIEWER: 'Đánh giá ý tưởng',
  EMPLOYEE: 'Nhân viên',
  DRIVER: 'Tài xế',
};
const fmtDate = (d) => {
  if (!d) return '—';
  const parts = String(d).slice(0, 10).split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
};
const isOverdue = (t) =>
  Boolean(t?.due && t.due < new Date().toISOString().slice(0, 10) && !['DONE', 'CANCELLED'].includes(t.status));

const roleLabel = (r) => roleLabels[r] || r;

const FONT_FAMILIES = {
  system: {
    label: 'Hệ thống mặc định (SF Pro / Segoe UI)',
    css: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  'be-vietnam': {
    label: 'Be Vietnam Pro',
    css: '"Be Vietnam Pro", "Segoe UI", Roboto, sans-serif',
  },
  inter: {
    label: 'Inter',
    css: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  roboto: {
    label: 'Roboto',
    css: '"Roboto", "Segoe UI", -apple-system, sans-serif',
  },
};

const LEGACY_SCALES = { sm: 14, md: 16, lg: 17, xl: 18 };
const normalizeFontSize = (v) => {
  if (typeof v === 'string' && v in LEGACY_SCALES) return LEGACY_SCALES[v];
  const n = Number(v);
  return Number.isFinite(n) && n >= 12 && n <= 22 ? Math.round(n) : 22;
};

function applyUserPrefs(prefs = {}) {
  const ff = FONT_FAMILIES[prefs.fontFamily] || FONT_FAMILIES.system;
  const px = normalizeFontSize(prefs.fontScale);
  document.documentElement.style.setProperty('--app-font', ff.css);
  document.documentElement.style.fontFamily = ff.css;
  document.body.style.fontFamily = ff.css;
  document.documentElement.style.fontSize = `${px}px`;
}

const dotTone = (status) => {
  if (['DONE', 'APPROVED', 'COMPLETED', 'IMPLEMENTED'].includes(status)) return 'bg-emerald-500';
  if (['IN_PROGRESS', 'ASSIGNED', 'IMPLEMENTING', 'SUBMITTED'].includes(status)) return 'bg-sky-500';
  if (['IN_REVIEW', 'UNDER_REVIEW', 'PENDING', 'PENDING_MANAGER', 'PENDING_OFFICE', 'NEED_INFO'].includes(status)) return 'bg-amber-500';
  if (['CANCELLED', 'REJECTED'].includes(status)) return 'bg-red-500';
  return 'bg-zinc-400';
};

function StatusDot({ status }) {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground whitespace-nowrap">
      <span className={`size-2 rounded-full shrink-0 ${dotTone(status)}`} />
      <span>{labels[status] || status}</span>
    </span>
  );
}

const fmt = (x) =>
  x
    ? new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(x))
    : '—';

async function api(p, body, method) {
  const r = await fetch('/api' + p, {
    method: method || (body ? 'POST' : 'GET'),
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || 'Có lỗi xảy ra');
  return j;
}

function App() {
  const [user, U] = useState(null);
  const [data, D] = useState(null);
  const [page, P] = useState(location.pathname);
  const [demo, Demo] = useState(false);
  const [loading, L] = useState(true);
  const [error, E] = useState('');
  const [toast, T] = useState('');
  const [modal, M] = useState(null);
  const [show, S] = useState(false);
  const [menu, N] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('officehub-sidebar');
    return saved === null ? true : saved === 'true';
  });
  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      N((v) => !v);
    } else {
      setSidebarOpen((v) => {
        localStorage.setItem('officehub-sidebar', String(!v));
        return !v;
      });
    }
  };
  const [filter, setFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [view, setView] = useState('list');
  const [weekOffset, setWeekOffset] = useState(0);
  const [adminTab, setAdminTab] = useState('accounts');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('officehub-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('officehub-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (user?.preferences) {
      applyUserPrefs(user.preferences);
      if (user.preferences.theme === 'dark' || user.preferences.theme === 'light') {
        setTheme(user.preferences.theme);
      }
    } else {
      applyUserPrefs({});
    }
  }, [user]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const ThemeBtn = ({ className = '' }) => (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={`size-8 text-muted-foreground hover:text-foreground ${className}`}
      onClick={toggleTheme}
      title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
    >
      {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );

  const notify = (s) => {
    T(s);
    setTimeout(() => T(''), 3500);
  };

  async function refresh() {
    L(true);
    try {
      D(await api('/data'));
      E('');
    } catch (e) {
      E(e.message);
    } finally {
      L(false);
    }
  }

  useEffect(() => {
    api('/config').then((x) => Demo(x.demo));
    api('/me')
      .then(U)
      .catch(() => {})
      .finally(() => L(false));
    const pop = () => P(location.pathname);
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);

  useEffect(() => {
    if (user && !user.must_change) refresh();
  }, [user]);

  useEffect(() => {
    if (!userMenu) return;
    const onDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [userMenu]);

  function go(p) {
    history.pushState({}, '', p);
    P(p);
    N(false);
    M(null);
    setFilter('ALL');
    setQuery('');
    setView('list');
    setWeekOffset(0);
  }

  async function login(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      U(await api('/login', Object.fromEntries(f)));
      E('');
    } catch (e) {
      E(e.message);
    }
  }

  async function act(p, b, method) {
    try {
      await api(p, b, method);
      M(null);
      notify('Đã lưu thay đổi');
      await refresh();
    } catch (e) {
      E(e.message);
      notify(e.message);
    }
  }

  async function logout() {
    await api('/logout', {});
    U(null);
    D(null);
    E('');
    go('/');
  }

  if (!user) {
    return (
      <div className="min-h-screen grid lg:grid-cols-2 bg-background">
        <section className="hidden lg:flex flex-col justify-between p-12 bg-card border-r">
          <div className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground">
            <span>Trạm Điều Hành</span>
            <span className="rounded-full bg-accent text-accent-foreground border px-2.5 py-0.5 text-[11px] font-semibold">
              Nội bộ
            </span>
          </div>
          <div className="space-y-3 max-w-lg">
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-foreground">
              Quản lý vận hành nội bộ
            </h1>
            <p className="text-muted-foreground text-base leading-relaxed">
              Công việc, phòng họp, xe công ty và ý tưởng cải tiến.
            </p>
          </div>
          <div className="text-xs text-muted-foreground">
            Dành cho doanh nghiệp dưới 100 nhân viên
          </div>
        </section>

        <section className="relative grid place-items-center p-6">
          <div className="absolute top-4 right-4">
            <ThemeBtn />
          </div>
          <Card className="w-full max-w-md">
            <CardHeader className="border-b-0 pb-0 pt-5 px-6">
              <div className="lg:hidden font-bold text-lg mb-1">Trạm Điều Hành</div>
              <CardTitle className="text-2xl">Đăng nhập</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form className="space-y-4" onSubmit={login}>
                {error && <Alert variant="destructive">{error}</Alert>}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" required placeholder="ban@congty.vn" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Mật khẩu</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={show ? 'text' : 'password'}
                      required
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-9 w-9 text-muted-foreground"
                      onClick={() => S(!show)}
                      aria-label="Ẩn hoặc hiện mật khẩu"
                    >
                      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Đăng nhập
                </Button>
              </form>

              {demo && (
                <div className="mt-5 pt-4 border-t space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Tài khoản mẫu · mật khẩu <code className="font-mono font-semibold">OfficeHub123!</code>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['admin', 'bod', 'manager', 'office', 'reviewer', 'employee', 'tech', 'driver', 'manager2'].map(
                      (n) => (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          key={n}
                          className="h-7 px-2.5 text-xs"
                          onClick={() => {
                            document.getElementById('email').value = n + '@officehub.local';
                            document.getElementById('password').value = 'OfficeHub123!';
                          }}
                        >
                          {n}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    );
  }

  if (user.must_change) {
    return (
      <div className="min-h-screen grid place-items-center p-6 bg-background relative">
        <div className="absolute top-4 right-4">
          <ThemeBtn />
        </div>
        <Card className="w-full max-w-md">
          <CardHeader className="border-b-0 pb-0 pt-5 px-6">
            <CardTitle>Đổi mật khẩu</CardTitle>
            <CardDescription>Vui lòng cập nhật mật khẩu mới trước khi tiếp tục.</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api('/password', Object.fromEntries(new FormData(e.target)));
                  U(null);
                  notify('Vui lòng đăng nhập lại');
                } catch (e) {
                  E(e.message);
                }
              }}
            >
              {error && <Alert variant="destructive">{error}</Alert>}
              <div className="space-y-2">
                <Label htmlFor="old-pw">Mật khẩu hiện tại</Label>
                <Input id="old-pw" name="old" type="password" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-pw">Mật khẩu mới</Label>
                <Input id="new-pw" name="password" type="password" minLength={8} required />
              </div>
              <Button type="submit" className="w-full">
                Lưu mật khẩu
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const title = nav.find((n) => n[0] === page)?.[1] || 'Tổng quan';
  const tasks = data?.tasks || [];
  const meet = data?.meetings || [];
  const trips = data?.trips || [];
  const ideas = data?.ideas || [];
  const today = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    dateStyle: 'full',
  }).format(new Date());
  const mine = tasks.filter((t) => t.assignee === user.id);

  const open = (kind, item, editingRecord = null) => {
    E('');
    M({ kind, item, editingRecord });
  };

  const applyFilter = (rows) => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== 'ALL' && r.status !== filter) return false;
      if (!q) return true;
      const text = [r.title, r.purpose, r.name, r.assignee_name, r.room_name, r.category_name, r.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  };

  const emptyRow = (cols, text) => (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={cols} className="py-10 text-center text-sm text-muted-foreground">
        {text}
      </TableCell>
    </TableRow>
  );

  const taskTable = (rows, emptyText = 'Chưa có công việc nào.') => (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Công việc</TableHead>
          <TableHead>Người thực hiện</TableHead>
          <TableHead>Hạn</TableHead>
          <TableHead>Tiến độ</TableHead>
          <TableHead>Trạng thái</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length
          ? rows.map((t) => {
              const overdue = isOverdue(t);
              const doneCount = (t.checklist || []).filter((c) => c.done).length;
              return (
                <TableRow key={t.id} className="cursor-pointer" onClick={() => open('taskDetail', t)}>
                  <TableCell className="min-w-0">
                    <div className="font-medium text-sm">{t.title}</div>
                    {(t.checklist?.length > 0 || t.description) && (
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {t.checklist?.length > 0
                          ? `${doneCount}/${t.checklist.length} đầu việc`
                          : t.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{t.assignee_name}</TableCell>
                  <TableCell
                    className={`text-[13px] tabular-nums whitespace-nowrap ${
                      overdue ? 'text-destructive font-medium' : 'text-muted-foreground'
                    }`}
                  >
                    {fmtDate(t.due)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={t.progress} className="h-1.5 w-14 shrink-0 hidden sm:block" />
                      <span className="text-[13px] text-muted-foreground tabular-nums">{t.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusDot status={t.status} />
                  </TableCell>
                </TableRow>
              );
            })
          : emptyRow(5, emptyText)}
      </TableBody>
    </Table>
  );

  const meetingTable = (rows) => (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Cuộc họp</TableHead>
          <TableHead>Phòng</TableHead>
          <TableHead>Thời gian</TableHead>
          <TableHead>Trạng thái</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length
          ? rows.map((m) => (
              <TableRow key={m.id} className="cursor-pointer" onClick={() => open('meeting', m)}>
                <TableCell className="font-medium text-sm">
                  {m.title}
                  {m.private ? <span className="ml-2 text-xs text-muted-foreground">(Kín)</span> : null}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{m.room_name}</TableCell>
                <TableCell className="text-[13px] text-muted-foreground tabular-nums">
                  {fmt(m.start)} – {fmt(m.end)}
                </TableCell>
                <TableCell>
                  <StatusDot status={m.status} />
                </TableCell>
              </TableRow>
            ))
          : emptyRow(4, 'Không có lịch họp phù hợp.')}
      </TableBody>
    </Table>
  );

  const tripTable = (rows) => (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Mục đích</TableHead>
          <TableHead>Xe / Tài xế</TableHead>
          <TableHead>Thời gian</TableHead>
          <TableHead>Trạng thái</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length
          ? rows.map((t) => (
              <TableRow key={t.id} className="cursor-pointer" onClick={() => open('trip', t)}>
                <TableCell className="font-medium text-sm">
                  {t.purpose}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {t.plate ? `${t.plate} · ${t.driver_name || '—'}` : 'Chưa điều phối'}
                </TableCell>
                <TableCell className="text-[13px] text-muted-foreground tabular-nums">
                  {fmt(t.start)} – {fmt(t.end)}
                </TableCell>
                <TableCell>
                  <StatusDot status={t.status} />
                </TableCell>
              </TableRow>
            ))
          : emptyRow(4, 'Không có đơn xe phù hợp.')}
      </TableBody>
    </Table>
  );

  const ideaTable = (rows) => (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Ý tưởng</TableHead>
          <TableHead>Lĩnh vực</TableHead>
          <TableHead>Trạng thái</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length
          ? rows.map((i) => (
              <TableRow key={i.id} className="cursor-pointer" onClick={() => open('idea', i)}>
                <TableCell className="font-medium text-sm">{i.title}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{i.category_name || '—'}</TableCell>
                <TableCell>
                  <StatusDot status={i.status} />
                </TableCell>
              </TableRow>
            ))
          : emptyRow(3, 'Không có ý tưởng phù hợp.')}
      </TableBody>
    </Table>
  );

  const listRows = (rows, kind, emptyText) =>
    rows.length ? (
      <div className="divide-y divide-border">
        {rows.map((x) => (
          <div
            key={x.id}
            onClick={() => open(kind, x)}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 hover:bg-muted/50 transition-colors cursor-pointer"
          >
            <div className="min-w-0 space-y-0.5 flex-1">
              <div className="text-sm font-medium line-clamp-2">{x.title || x.purpose || x.name}</div>
              <div className="text-[13px] text-muted-foreground tabular-nums">
                {kind === 'meeting'
                  ? `${x.room_name} · ${fmt(x.start)} – ${fmt(x.end)}`
                  : kind === 'trip'
                    ? `${fmt(x.start)} – ${fmt(x.end)}`
                    : x.category_name || x.description || ''}
              </div>
            </div>
            <div className="shrink-0 sm:w-28 sm:flex sm:justify-end">
              <StatusDot status={x.status} />
            </div>
          </div>
        ))}
      </div>
    ) : (
      <Empty text={emptyText} />
    );

  const filterOptions = {
    '/tasks': ['ALL', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'],
    '/rooms': ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
    '/vehicles': ['ALL', 'PENDING_MANAGER', 'PENDING_OFFICE', 'ASSIGNED', 'COMPLETED'],
    '/ideas': ['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'IMPLEMENTED'],
  }[page];

  return (
    <div className="flex min-h-screen bg-background">
      {menu && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => N(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${
          menu ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${
          sidebarOpen ? 'w-64' : 'w-16'
        } fixed md:sticky top-0 left-0 z-40 h-screen shrink-0 border-r border-border bg-card text-card-foreground flex flex-col transition-all duration-200 select-none`}
      >
        <div className="relative h-14 flex items-center border-b border-border shrink-0">
          <div className={`flex h-full items-center ${!sidebarOpen ? 'w-full justify-center' : 'flex-1 min-w-0'}`}>
            <button
              type="button"
              onClick={toggleSidebar}
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center transition-colors cursor-pointer ${
                !sidebarOpen ? 'group/brand hover:bg-muted' : ''
              }`}
              title={sidebarOpen ? 'Thu gọn menu' : 'Mở rộng menu'}
              aria-label={sidebarOpen ? 'Thu gọn menu' : 'Mở rộng menu'}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Building2 className="h-5 w-5" />
              </span>
              {!sidebarOpen && (
                <span className="absolute inset-0 flex items-center justify-center bg-card/90 text-foreground opacity-0 transition-opacity group-hover/brand:opacity-100">
                  <PanelLeftOpen className="h-5 w-5" />
                </span>
              )}
            </button>
            {sidebarOpen && (
              <>
                <span className="min-w-0 flex-1 truncate pr-2 text-sm font-semibold tracking-tight text-foreground">
                  Trạm Điều Hành
                </span>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  className="hidden md:flex mr-2 h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                  title="Thu gọn menu"
                  aria-label="Thu gọn menu"
                >
                  <PanelLeftClose className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => N(false)}
            className="md:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition cursor-pointer absolute right-2 top-3"
            title="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <nav className="divide-y divide-transparent">
            {nav
              .filter(
                (n) =>
                  n[0] !== '/admin' ||
                  user.roles.includes('SYS_ADMIN') ||
                  user.roles.includes('OFFICE_ADMIN')
              )
              .map(([p, n, I]) => {
                const active = page === p;
                return (
                  <button
                    key={p}
                    type="button"
                    title={n}
                    className={`flex w-full items-center border-l-[3px] text-sm font-medium transition-colors cursor-pointer ${
                      sidebarOpen
                        ? 'gap-3 px-4 h-11 text-left'
                        : 'h-11 justify-center'
                    } ${
                      active
                        ? 'border-primary bg-accent text-accent-foreground font-semibold'
                        : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70'
                    }`}
                    onClick={() => go(p)}
                  >
                    <I className="size-[18px] shrink-0" />
                    {sidebarOpen && <span className="truncate">{n}</span>}
                  </button>
                );
              })}
          </nav>
        </div>

        <div ref={userMenuRef} className="relative border-t border-border shrink-0">
          {userMenu && (
            <div
              role="menu"
              aria-label="Tùy chọn tài khoản"
              className={`absolute bottom-full mb-1 ${
                !sidebarOpen ? 'left-14 w-64' : 'left-2 right-2'
              } rounded-lg border border-border bg-card overflow-hidden shadow-xl z-50`}
            >
              <div className="px-3.5 py-2.5 border-b border-border">
                <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserMenu(false);
                  open('profile', user);
                }}
                className="flex w-full items-center gap-2.5 border-l-[3px] border-transparent px-3.5 py-2.5 text-left text-sm text-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              >
                <UserRound className="size-4" />
                <span>Thông tin cá nhân</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserMenu(false);
                  open('changePassword', user);
                }}
                className="flex w-full items-center gap-2.5 border-l-[3px] border-transparent px-3.5 py-2.5 text-left text-sm text-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              >
                <KeyRound className="size-4" />
                <span>Đổi mật khẩu</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserMenu(false);
                  open('settingsPrefs', user);
                }}
                className="flex w-full items-center gap-2.5 border-l-[3px] border-transparent px-3.5 py-2.5 text-left text-sm text-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="size-4" />
                <span>Cài đặt</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const next = theme === 'dark' ? 'light' : 'dark';
                  setTheme(next);
                  api('/preferences', { theme: next }, 'PATCH')
                    .then((res) => U((u) => (u ? { ...u, preferences: res.preferences } : u)))
                    .catch(() => {});
                }}
                className="flex w-full items-center gap-2.5 border-l-[3px] border-transparent px-3.5 py-2.5 text-left text-sm text-foreground hover:border-primary hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                <span>{theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
              </button>
              <div className="border-t border-border" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setUserMenu(false);
                  logout();
                }}
                className="flex w-full items-center gap-2.5 border-l-[3px] border-transparent px-3.5 py-2.5 text-left text-sm text-destructive hover:border-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
              >
                <LogOut className="size-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setUserMenu((v) => !v)}
            title={user.name}
            aria-label="Mở menu tài khoản"
            className={`flex w-full items-center hover:bg-muted/80 transition-colors cursor-pointer ${
              sidebarOpen ? 'gap-2.5 px-3.5 py-2.5 text-left' : 'justify-center py-2.5'
            }`}
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="text-xs font-semibold">{user.name[0]}</AvatarFallback>
            </Avatar>
            {sidebarOpen && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-foreground truncate">{user.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{roleLabel(user.roles[0])}</div>
                </div>
                <ChevronUp className={`size-4 text-muted-foreground transition-transform ${userMenu ? 'rotate-180' : ''}`} />
              </>
            )}
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <header className="md:hidden sticky top-0 z-20 h-14 border-b bg-background/90 backdrop-blur-md px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden size-9 text-muted-foreground hover:text-foreground"
              onClick={() => N(true)}
              aria-label="Mở menu"
            >
              <Menu className="size-5" />
            </Button>
            <span className="font-semibold text-foreground">{title}</span>
          </div>
        </header>

        <div className="w-full flex-1 flex flex-col">
          {error && (
            <div className="px-5 pt-4">
              <Alert variant="destructive">
                <span>{error}</span>
                <Button variant="ghost" size="sm" onClick={() => E('')}>
                  Đóng
                </Button>
              </Alert>
            </div>
          )}

          {loading && !data ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Đang tải dữ liệu…
            </div>
          ) : (
            data && (
              <>
                {page === '/' ? (
                  <div className="p-5 md:p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-xl font-bold tracking-tight">Bảng điều khiển hôm nay</h1>
                        <p className="text-[13px] text-muted-foreground tabular-nums mt-0.5">
                          {today} · {mine.filter((t) => t.status !== 'DONE' && t.status !== 'CANCELLED').length} việc đang mở
                        </p>
                      </div>
                      <Button size="sm" onClick={() => open('task')}>
                        <Plus className="size-4" /> Tạo công việc
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {[
                        ['Cần làm', mine.filter((t) => t.status === 'TODO').length],
                        ['Đang làm', mine.filter((t) => t.status === 'IN_PROGRESS').length],
                        ['Chờ nghiệm thu', mine.filter((t) => t.status === 'IN_REVIEW').length],
                        [
                          'Quá hạn',
                          mine.filter(
                            (t) =>
                              t.due &&
                              t.due < new Date().toISOString().slice(0, 10) &&
                              t.status !== 'DONE' &&
                              t.status !== 'CANCELLED'
                          ).length,
                        ],
                      ].map(([n, v]) => (
                        <Card key={n}>
                          <CardContent className="p-4">
                            <div className="text-xs font-medium text-muted-foreground">{n}</div>
                            <div className="text-2xl font-bold tabular-nums mt-1">{v}</div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
                      <div className="space-y-5">
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-base font-semibold">Công việc của tôi</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground"
                              onClick={() => go('/tasks')}
                            >
                              Xem tất cả
                            </Button>
                          </CardHeader>
                          <CardContent className="p-0">
                            {mine.length ? (
                              <div className="divide-y divide-border">
                                {mine.slice(0, 6).map((t) => {
                                  const overdue = isOverdue(t);
                                  return (
                                    <div
                                      key={t.id}
                                      onClick={() => open('taskDetail', t)}
                                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 hover:bg-muted/50 transition-colors cursor-pointer"
                                    >
                                      <div className="min-w-0 flex-1 space-y-1">
                                        <div className="text-sm font-medium line-clamp-2">{t.title}</div>
                                        <div className="flex items-center gap-3 text-[13px] tabular-nums">
                                          <span className={overdue ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                                            {t.due ? `Hạn ${fmtDate(t.due)}` : 'Không có hạn'}
                                          </span>
                                          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                            <Progress value={t.progress} className="h-1.5 w-14" />
                                            <span>{t.progress}%</span>
                                          </span>
                                        </div>
                                      </div>
                                      <div className="shrink-0 sm:w-28 sm:flex sm:justify-end">
                                        <StatusDot status={t.status} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <Empty text="Chưa có công việc nào." />
                            )}
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-base font-semibold">Lịch họp hôm nay</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground"
                              onClick={() => go('/rooms')}
                            >
                              Chi tiết
                            </Button>
                          </CardHeader>
                          <CardContent className="p-0">
                            {listRows(
                              meet.filter(
                                (m) =>
                                  new Date(m.start).toLocaleDateString('vi-VN', {
                                    timeZone: 'Asia/Ho_Chi_Minh',
                                  }) ===
                                    new Date().toLocaleDateString('vi-VN', {
                                      timeZone: 'Asia/Ho_Chi_Minh',
                                    }) && m.status !== 'CANCELLED'
                              ),
                              'meeting',
                              'Hôm nay không có lịch họp.'
                            )}
                          </CardContent>
                        </Card>
                      </div>

                      <div className="space-y-5">
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-base font-semibold">Đơn xe đang mở</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground"
                              onClick={() => go('/vehicles')}
                            >
                              Chi tiết
                            </Button>
                          </CardHeader>
                          <CardContent className="p-0">
                            {listRows(
                              trips.filter(
                                (t) =>
                                  t.owner === user.id &&
                                  !['COMPLETED', 'CANCELLED', 'REJECTED'].includes(t.status)
                              ),
                              'trip',
                              'Không có đơn đăng ký xe đang mở.'
                            )}
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-base font-semibold">Ý tưởng gần đây</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-muted-foreground"
                              onClick={() => go('/ideas')}
                            >
                              Xem tất cả
                            </Button>
                          </CardHeader>
                          <CardContent className="p-0">
                            {listRows(ideas.slice(0, 3), 'idea', 'Chưa có ý tưởng cải tiến nào.')}
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </div>
                ) : page === '/roadmap' ? (
                  <div className="p-5 md:p-6 space-y-5">
                    <div>
                      <h1 className="text-xl font-bold tracking-tight">Những phần cần hoàn thiện thêm</h1>
                      <p className="text-[13px] text-muted-foreground mt-0.5">
                        Tổng hợp trạng thái Code &amp; Nghiệp vụ của toàn bộ các phân hệ
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        ['Đã hoàn thiện', Object.values(TAB_STATUS).reduce((s, x) => s + x.done.length, 0)],
                        [
                          'Cần bổ sung (Code)',
                          Object.values(TAB_STATUS).reduce(
                            (s, x) => s + x.pending.filter(([t]) => t === 'Code').length,
                            0
                          ),
                        ],
                        [
                          'Cần bổ sung (Nghiệp vụ)',
                          Object.values(TAB_STATUS).reduce(
                            (s, x) => s + x.pending.filter(([t]) => t === 'Nghiệp vụ').length,
                            0
                          ),
                        ],
                      ].map(([lbl, val]) => (
                        <Card key={lbl}>
                          <CardContent className="p-4">
                            <div className="text-xs font-medium text-muted-foreground">{lbl}</div>
                            <div className="text-2xl font-bold tabular-nums mt-1">{val}</div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    <div className="space-y-4">
                      {[
                        ['/', 'Tổng quan'],
                        ['/tasks', 'Công việc'],
                        ['/rooms', 'Phòng họp'],
                        ['/vehicles', 'Xe công ty'],
                        ['/ideas', 'Ý tưởng cải tiến'],
                        ['/admin', 'Quản trị'],
                      ].map(([k, lbl]) => (
                        <TabRoadmap key={k} page={k} title={lbl} onOpen={() => go(k)} />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-5 md:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-xl font-bold tracking-tight">
                          {{
                            '/tasks': 'Theo dõi & giao việc',
                            '/rooms': 'Đặt phòng & lịch họp',
                            '/vehicles': 'Điều phối xe công ty',
                            '/ideas': 'Đề xuất & sáng kiến',
                            '/admin': 'Quản trị danh mục & cấu hình',
                          }[page] || title}
                        </h1>
                        <p className="text-[13px] text-muted-foreground tabular-nums mt-0.5">
                          {page === '/tasks'
                            ? `${tasks.length} công việc · ${tasks.filter((t) => t.status === 'IN_REVIEW').length} chờ nghiệm thu`
                            : page === '/rooms'
                              ? `${data.rooms.length} phòng họp · ${meet.filter((m) => m.status === 'PENDING').length} lịch chờ duyệt`
                              : page === '/vehicles'
                                ? `${data.vehicles.length} xe · ${trips.filter((t) => t.status === 'PENDING_OFFICE').length} đơn chờ điều phối`
                                : page === '/ideas'
                                  ? `${ideas.length} ý tưởng · ${ideas.filter((i) => i.status === 'APPROVED').length} đã duyệt`
                                  : `${data.accounts?.length || 0} tài khoản · ${data.departments?.length || 0} phòng ban`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {(page === '/rooms' || page === '/vehicles') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setView((v) => (v === 'list' ? 'week' : 'list'))}
                          >
                            {view === 'list' ? 'Xem lịch tuần' : 'Xem danh sách'}
                          </Button>
                        )}
                        {['/tasks', '/vehicles'].includes(page) &&
                          user.roles.some((r) => ['BOD', 'DEPT_MGR', 'OFFICE_ADMIN'].includes(r)) && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={'/api/report/' + (page === '/tasks' ? 'tasks' : 'trips')}>
                                Xuất CSV
                              </a>
                            </Button>
                          )}
                        {page === '/admin' ? (
                          adminTab !== 'settings' && (
                            <Button size="sm" onClick={() => open('admin', adminTab)}>
                              <Plus className="size-4" /> Thêm mới
                            </Button>
                          )
                        ) : (
                          <Button
                            size="sm"
                            onClick={() =>
                              open(
                                {
                                  '/tasks': 'task',
                                  '/rooms': 'meeting',
                                  '/vehicles': 'trip',
                                  '/ideas': 'idea',
                                }[page]
                              )
                            }
                          >
                            <Plus className="size-4" />{' '}
                            {
                              {
                                '/tasks': 'Tạo công việc',
                                '/rooms': 'Đặt phòng họp',
                                '/vehicles': 'Đăng ký xe',
                                '/ideas': 'Gửi ý tưởng',
                              }[page]
                            }
                          </Button>
                        )}
                      </div>
                    </div>

                    {page === '/admin' ? (
                      <Card>
                        <div className="px-5 border-b border-border bg-muted/20 flex flex-wrap items-center gap-1">
                          {[
                            ['accounts', 'Tài khoản'],
                            ['departments', 'Phòng ban'],
                            ['rooms', 'Phòng họp'],
                            ['vehicles', 'Xe công ty'],
                            ['drivers', 'Tài xế'],
                            ['categories', 'Lĩnh vực'],
                            ['settings', 'Cấu hình'],
                          ].map(([k, lbl]) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => setAdminTab(k)}
                              className={`h-10 px-3 border-b-2 text-xs font-medium transition-colors cursor-pointer ${
                                adminTab === k
                                  ? 'border-primary text-primary font-semibold'
                                  : 'border-transparent text-muted-foreground hover:text-foreground'
                              }`}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>

                        {adminTab === 'settings' ? (
                          <form
                            className="p-5 max-w-2xl space-y-4"
                            onSubmit={(e) => {
                              e.preventDefault();
                              const fd = new FormData(e.target);
                              act('/admin/settings', {
                                vehicle_approval_mode: fd.get('vehicle_approval_mode'),
                                vehicle_buffer_minutes: Number(fd.get('vehicle_buffer_minutes')),
                                vehicle_require_odo: fd.has('vehicle_require_odo'),
                                room_max_advance_days: Number(fd.get('room_max_advance_days')),
                                room_max_duration_hours: Number(fd.get('room_max_duration_hours')),
                                task_cross_dept_mode: fd.get('task_cross_dept_mode'),
                                task_require_review: fd.has('task_require_review'),
                                idea_allow_anonymous: fd.has('idea_allow_anonymous'),
                                session_timeout_hours: Number(fd.get('session_timeout_hours')),
                              });
                            }}
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <Label htmlFor="s-vmode">Quy trình duyệt xe</Label>
                                <Select
                                  id="s-vmode"
                                  name="vehicle_approval_mode"
                                  defaultValue={data.settings?.vehicle_approval_mode || '2_LEVEL'}
                                >
                                  <option value="2_LEVEL">Duyệt 2 cấp (Trưởng BP → Hành chính)</option>
                                  <option value="1_LEVEL">Duyệt 1 cấp (Hành chính)</option>
                                </Select>
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="s-vbuf">Thời gian đệm giữa 2 chuyến (phút)</Label>
                                <Input
                                  id="s-vbuf"
                                  name="vehicle_buffer_minutes"
                                  type="number"
                                  min={0}
                                  defaultValue={data.settings?.vehicle_buffer_minutes ?? 15}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="s-radv">Đặt phòng trước tối đa (ngày)</Label>
                                <Input
                                  id="s-radv"
                                  name="room_max_advance_days"
                                  type="number"
                                  min={1}
                                  defaultValue={data.settings?.room_max_advance_days ?? 30}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="s-rdur">Thời lượng họp tối đa (giờ)</Label>
                                <Input
                                  id="s-rdur"
                                  name="room_max_duration_hours"
                                  type="number"
                                  min={1}
                                  defaultValue={data.settings?.room_max_duration_hours ?? 4}
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="s-tcross">Phạm vi giao việc</Label>
                                <Select
                                  id="s-tcross"
                                  name="task_cross_dept_mode"
                                  defaultValue={data.settings?.task_cross_dept_mode || 'MANAGER_ONLY'}
                                >
                                  <option value="MANAGER_ONLY">Trong phạm vi phòng ban</option>
                                  <option value="BOD_ONLY">Chỉ Ban giám đốc giao toàn công ty</option>
                                </Select>
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor="s-sess">Thời hạn phiên đăng nhập (giờ)</Label>
                                <Input
                                  id="s-sess"
                                  name="session_timeout_hours"
                                  type="number"
                                  min={1}
                                  defaultValue={data.settings?.session_timeout_hours ?? 8}
                                />
                              </div>
                            </div>

                            <div className="space-y-2.5 pt-2 border-t border-border">
                              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                                <input
                                  type="checkbox"
                                  name="task_require_review"
                                  defaultChecked={Boolean(data.settings?.task_require_review)}
                                  className="size-4 rounded border-input accent-primary"
                                />
                                <span>Bắt buộc quản lý nghiệm thu trước khi hoàn thành công việc</span>
                              </label>
                              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                                <input
                                  type="checkbox"
                                  name="vehicle_require_odo"
                                  defaultChecked={Boolean(data.settings?.vehicle_require_odo)}
                                  className="size-4 rounded border-input accent-primary"
                                />
                                <span>Bắt buộc nhập số công-tơ-mét (ODO) khi hoàn tất chuyến xe</span>
                              </label>
                              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                                <input
                                  type="checkbox"
                                  name="idea_allow_anonymous"
                                  defaultChecked={Boolean(data.settings?.idea_allow_anonymous)}
                                  className="size-4 rounded border-input accent-primary"
                                />
                                <span>Cho phép gửi ý tưởng cải tiến ẩn danh</span>
                              </label>
                            </div>

                            <Button type="submit" size="sm">
                              Lưu cấu hình
                            </Button>
                          </form>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow className="hover:bg-transparent">
                                <TableHead>Tên / Định danh</TableHead>
                                <TableHead>Chi tiết</TableHead>
                                <TableHead>Trạng thái</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {(data[adminTab] || []).length
                                ? (data[adminTab] || []).map((x) => (
                                    <TableRow
                                      key={x.id}
                                      className="cursor-pointer"
                                      onClick={() => open('admin', adminTab, x)}
                                    >
                                      <TableCell className="font-medium text-sm">
                                        {x.name || x.plate || x.email}
                                      </TableCell>
                                      <TableCell className="text-[13px] text-muted-foreground">
                                        {adminTab === 'accounts'
                                          ? `${x.email} · ${(JSON.parse(x.roles || '[]')).map(roleLabel).join(', ')}`
                                          : adminTab === 'rooms'
                                            ? `${x.location || '—'} · ${x.seats} chỗ${x.vip ? ' · VIP' : ''}`
                                            : adminTab === 'vehicles'
                                              ? `${x.model} · ${x.seats} chỗ`
                                              : 'Danh mục'}
                                      </TableCell>
                                      <TableCell className="text-[13px] text-muted-foreground">
                                        {x.active !== undefined
                                          ? x.active
                                            ? 'Hoạt động'
                                            : 'Đã khóa'
                                          : x.status === 'INACTIVE'
                                            ? 'Ngừng hoạt động'
                                            : 'Hoạt động'}
                                      </TableCell>
                                    </TableRow>
                                  ))
                                : emptyRow(3, 'Chưa có dữ liệu trong danh mục này.')}
                            </TableBody>
                          </Table>
                        )}
                      </Card>
                    ) : (
                      <Card>
                        {filterOptions && (
                          <div className="px-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-1">
                              {filterOptions.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setFilter(opt)}
                                  className={`h-11 px-3 border-b-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                    filter === opt
                                      ? 'border-primary text-primary font-semibold'
                                      : 'border-transparent text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  {opt === 'ALL' ? 'Tất cả' : labels[opt] || opt}
                                </button>
                              ))}
                            </div>
                            <Input
                              value={query}
                              onChange={(e) => setQuery(e.target.value)}
                              placeholder="Tìm kiếm nhanh…"
                              className="h-8 w-full sm:w-56 my-1.5"
                            />
                          </div>
                        )}

                        {page === '/tasks' ? (
                          taskTable(applyFilter(tasks))
                        ) : page === '/rooms' ? (
                          view === 'week' ? (
                            <WeekSchedule
                              rows={applyFilter(meet)}
                              kind="meeting"
                              weekOffset={weekOffset}
                              setWeekOffset={setWeekOffset}
                              onOpen={(x) => open('meeting', x)}
                            />
                          ) : (
                            meetingTable(applyFilter(meet))
                          )
                        ) : page === '/vehicles' ? (
                          view === 'week' ? (
                            <WeekSchedule
                              rows={applyFilter(trips)}
                              kind="trip"
                              weekOffset={weekOffset}
                              setWeekOffset={setWeekOffset}
                              onOpen={(x) => open('trip', x)}
                            />
                          ) : (
                            tripTable(applyFilter(trips))
                          )
                        ) : (
                          ideaTable(applyFilter(ideas))
                        )}
                      </Card>
                    )}
                  </div>
                )}
              </>
            )
          )}
        </div>
      </main>

      {modal && (
        <ModalDialog
          modal={modal}
          data={data}
          user={user}
          setUser={U}
          theme={theme}
          setTheme={setTheme}
          close={() => M(null)}
          act={act}
          refresh={refresh}
          notify={notify}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-md border bg-primary text-primary-foreground px-4 py-2 text-xs font-medium shadow-md">
          {toast}
        </div>
      )}
    </div>
  );
}

function Empty({ text = 'Chưa có dữ liệu để hiển thị.' }) {
  return (
    <div className="px-4 py-6 text-center text-xs text-muted-foreground">
      {text}
    </div>
  );
}

function WeekSchedule({ rows, kind, weekOffset, setWeekOffset, onOpen }) {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + weekOffset * 7);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat('vi-VN', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
    }).format(d);
    const items = rows
      .filter((r) => String(r.start || '').slice(0, 10) === key)
      .sort((a, b) => String(a.start).localeCompare(String(b.start)));
    return { key, label, items };
  });

  const rangeLabel = `${days[0].label} – ${days[6].label}`;

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-5 py-2.5 border-b border-border flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold tabular-nums">Lịch tuần · {rangeLabel}</span>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" onClick={() => setWeekOffset((w) => w - 1)}>
            Tuần trước
          </Button>
          <Button variant="ghost" size="sm" className="h-7 px-2.5 text-xs" onClick={() => setWeekOffset(0)}>
            Tuần này
          </Button>
          <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" onClick={() => setWeekOffset((w) => w + 1)}>
            Tuần sau
          </Button>
        </div>
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-border">
        {days.map((d) => (
          <div key={d.key} className="min-h-48 flex flex-col">
            <div className="px-3 py-2 border-b bg-muted/40 text-xs font-medium text-muted-foreground tabular-nums">
              {d.label}
            </div>
            <div className="p-2 space-y-1.5 flex-1">
              {d.items.length === 0 ? (
                <div className="text-[11px] text-muted-foreground/60 py-2 text-center">Trống</div>
              ) : (
                d.items.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => onOpen(x)}
                    className="w-full text-left rounded-md border bg-background p-2 hover:bg-muted/60 transition-colors space-y-1 cursor-pointer"
                  >
                    <div className="text-[11px] text-muted-foreground tabular-nums">
                      {fmt(x.start).split(' ')[0]} – {fmt(x.end).split(' ')[0]}
                    </div>
                    <div className="text-xs font-medium line-clamp-2">
                      {x.title || x.purpose || x.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {kind === 'meeting' ? x.room_name : x.plate || 'Chưa phân xe'}
                    </div>
                    <StatusDot status={x.status} />
                  </button>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttachmentBox({ entityType, entityId, attachments, refresh, notify, onError }) {
  const [uploading, setUploading] = useState(false);
  const items = (attachments || []).filter(
    (a) => a.entity_type === entityType && a.entity_id === entityId
  );

  async function onPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      onError('Tệp vượt quá giới hạn 5MB.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      const content_base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      await api('/attachments', {
        entity_type: entityType,
        entity_id: entityId,
        filename: file.name,
        mime: file.type || 'application/octet-stream',
        content_base64,
      });
      notify('Đã tải lên tệp đính kèm');
      await refresh();
    } catch (err) {
      onError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="border-t pt-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs font-medium text-muted-foreground">
          Tệp đính kèm ({items.length})
        </Label>
        <label className="inline-flex items-center h-7 px-2.5 rounded-md border text-xs font-medium hover:bg-muted cursor-pointer">
          {uploading ? 'Đang tải…' : 'Chọn tệp'}
          <input type="file" className="hidden" disabled={uploading} onChange={onPick} />
        </label>
      </div>
      {items.length > 0 && (
        <div className="space-y-1">
          {items.map((a) => (
            <a
              key={a.id}
              href={'/api/attachments/' + a.id}
              className="flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs hover:bg-muted/50"
            >
              <span className="truncate font-medium">{a.filename}</span>
              <span className="text-muted-foreground tabular-nums shrink-0 ml-2">
                {Math.max(1, Math.round((a.size || 0) / 1024))} KB
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function ModalDialog({ modal: { kind, item, editingRecord }, data, user, setUser, theme, setTheme, close, act, refresh, notify }) {
  const [err, SE] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [converting, setConverting] = useState(false);
  const [editing, setEditing] = useState(editingRecord || null);
  const [prefFont, setPrefFont] = useState(user?.preferences?.fontFamily || 'system');
  const [prefSize, setPrefSize] = useState(normalizeFontSize(user?.preferences?.fontScale));
  const saveTimerRef = useRef(null);

  const commitPrefs = (nextPatch, immediate = false) => {
    const nextPrefs = {
      ...(user?.preferences || {}),
      fontFamily: prefFont,
      fontScale: normalizeFontSize(prefSize),
      ...nextPatch,
    };
    applyUserPrefs(nextPrefs);
    setUser((u) => (u ? { ...u, preferences: nextPrefs } : u));
    clearTimeout(saveTimerRef.current);
    const send = () =>
      api('/preferences', nextPatch, 'PATCH')
        .then((res) => setUser((u) => (u ? { ...u, preferences: res.preferences } : u)))
        .catch((ex) => SE(ex.message));
    if (immediate) send();
    else saveTimerRef.current = setTimeout(send, 250);
  };

  const fields = {
    task: [
      ['title', 'Tên công việc'],
      ['description', 'Mô tả'],
      ['assignee', 'Người thực hiện', 'users'],
      ['due', 'Hạn hoàn thành', 'date'],
      ['checklist', 'Danh sách đầu việc (mỗi dòng một mục)', 'area'],
    ],
    meeting: [
      ['title', 'Tên cuộc họp'],
      ['room', 'Phòng họp', 'rooms'],
      ['start', 'Bắt đầu', 'datetime-local'],
      ['end', 'Kết thúc', 'datetime-local'],
      ['description', 'Mô tả', 'area'],
      ['private', 'Họp kín', 'check'],
      ['logistics', 'Ghi chú hậu cần'],
    ],
    trip: [
      ['purpose', 'Mục đích'],
      ['start', 'Bắt đầu', 'datetime-local'],
      ['end', 'Kết thúc', 'datetime-local'],
      ['count', 'Số khách', 'number'],
      ['passengers', 'Danh sách khách'],
    ],
    idea: [
      ['title', 'Tên ý tưởng'],
      ['description', 'Nội dung', 'area'],
      ['category', 'Lĩnh vực', 'categories'],
      ['anonymous', 'Ẩn danh với đồng nghiệp', 'check'],
    ],
  };

  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const f = Object.fromEntries(fd);
    if (kind === 'admin' && item === 'accounts') {
      f.roles = fd.getAll('roles');
      if (!f.roles.length) f.roles = ['EMPLOYEE'];
      if (editing) f.active = fd.has('active');
    }
    for (const k of ['private', 'anonymous', 'vip']) if (k in f) f[k] = true;
    if (f.checklist) f.checklist = f.checklist.split('\n').filter(Boolean);
    if (f.assignee) f.assignee = Number(f.assignee);
    if (f.room) f.room = Number(f.room);
    if (f.category) f.category = Number(f.category);

    if (kind === 'admin') {
      return act('/admin/' + item, f);
    }

    if (kind === 'taskDetail') {
      if (e.nativeEvent.submitter?.value === 'comment') {
        return act('/tasks/' + item.id + '/comments', { body: f.comment });
      }
      return act('/tasks/' + item.id, { status: f.status, progress: Number(f.progress) }, 'PATCH');
    }

    return act('/' + ({ task: 'tasks', meeting: 'meetings', trip: 'trips', idea: 'ideas' }[kind]), f);
  }

  const adminFields = {
    accounts: [
      ['email', 'Email'],
      ['name', 'Họ tên'],
      ['dept', 'Phòng ban', 'departments'],
      ...(!editing ? [['password', 'Mật khẩu ban đầu', 'password']] : []),
      ['roles', 'Vai trò', 'roles'],
      ...(editing ? [['active', 'Đang hoạt động', 'check']] : []),
    ],
    departments: [['name', 'Tên phòng ban']],
    rooms: [
      ['name', 'Tên phòng'],
      ['location', 'Vị trí'],
      ['seats', 'Sức chứa', 'number'],
      ['equipment', 'Thiết bị'],
      ['vip', 'Cần duyệt', 'check'],
      ...(editing ? [['status', 'Trạng thái', 'status']] : []),
    ],
    vehicles: [
      ['plate', 'Biển số'],
      ['model', 'Dòng xe'],
      ['seats', 'Số chỗ', 'number'],
      ...(editing ? [['status', 'Trạng thái', 'status']] : []),
    ],
    drivers: [
      ['name', 'Tên tài xế'],
      ...(editing ? [['status', 'Trạng thái', 'status']] : []),
    ],
    categories: [['name', 'Tên lĩnh vực']],
  };

  const field = (k, n, t) => {
    const val = editing ? editing[k] : undefined;
    return (
      <div className="space-y-1.5" key={k}>
        {t === 'check' ? (
          <label htmlFor={'f-' + k} className="flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              id={'f-' + k}
              name={k}
              type="checkbox"
              defaultChecked={Boolean(val)}
              className="size-4 rounded border-input accent-primary"
            />
            <span>{n}</span>
          </label>
        ) : (
          <>
            <Label htmlFor={'f-' + k}>{n}</Label>
            {['users', 'rooms', 'categories', 'departments'].includes(t) ? (
              <Select id={'f-' + k} name={k} defaultValue={val ?? undefined} required>
                {(data[t] || []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </Select>
            ) : t === 'roles' ? (
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border p-3 bg-muted/20">
                {Object.entries(roleLabels).map(([rk, rlabel]) => {
                  const selectedRoles = editing
                    ? typeof editing.roles === 'string'
                      ? JSON.parse(editing.roles || '[]')
                      : editing.roles || []
                    : ['EMPLOYEE'];
                  return (
                    <label key={rk} className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        name="roles"
                        value={rk}
                        defaultChecked={selectedRoles.includes(rk)}
                        className="size-3.5 rounded border-input accent-primary"
                      />
                      <span>{rlabel}</span>
                    </label>
                  );
                })}
              </div>
            ) : t === 'status' ? (
              <Select id={'f-' + k} name={k} defaultValue={val || 'ACTIVE'}>
                <option value="ACTIVE">Hoạt động</option>
                <option value="INACTIVE">Ngừng hoạt động</option>
              </Select>
            ) : t === 'area' ? (
              <Textarea id={'f-' + k} name={k} defaultValue={val ?? ''} />
            ) : (
              <Input
                id={'f-' + k}
                name={k}
                type={t || 'text'}
                readOnly={Boolean(editing && k === 'email')}
                defaultValue={
                  val !== undefined && val !== null
                    ? typeof val === 'string'
                      ? val
                      : JSON.stringify(val)
                    : k === 'roles'
                      ? '["EMPLOYEE"]'
                      : undefined
                }
                required={['title', 'name', 'start', 'end', 'purpose', 'room', 'assignee'].includes(k)}
              />
            )}
          </>
        )}
      </div>
    );
  };

  const dialogTitle =
    {
      task: 'Tạo công việc',
      meeting: 'Đặt phòng họp',
      trip: 'Đăng ký xe',
      idea: 'Gửi ý tưởng',
      taskDetail: item?.title,
      admin: 'Quản lý danh mục',
      profile: 'Thông tin cá nhân',
      changePassword: 'Đổi mật khẩu',
      settingsPrefs: 'Cài đặt hiển thị',
    }[kind] || 'Chi tiết';

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>

        {err && <Alert variant="destructive">{err}</Alert>}

        {kind === 'settingsPrefs' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pref-font">Kiểu chữ (Font toàn app)</Label>
              <Select
                id="pref-font"
                value={prefFont}
                onChange={(e) => {
                  const val = e.target.value;
                  setPrefFont(val);
                  commitPrefs({ fontFamily: val }, true);
                }}
              >
                {Object.entries(FONT_FAMILIES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="pref-size-num">Cỡ chữ (12 – 22 px)</Label>
                <div className="flex items-center gap-1.5">
                  <Input
                    id="pref-size-num"
                    type="number"
                    min={12}
                    max={22}
                    value={prefSize}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setPrefSize(raw);
                      const n = Number(raw);
                      if (Number.isInteger(n) && n >= 12 && n <= 22) {
                        commitPrefs({ fontScale: n });
                      }
                    }}
                    onBlur={() => {
                      const clamped = normalizeFontSize(prefSize);
                      setPrefSize(clamped);
                      commitPrefs({ fontScale: clamped }, true);
                    }}
                    className="h-8 w-20 text-center tabular-nums"
                  />
                  <span className="text-xs text-muted-foreground">px</span>
                </div>
              </div>
              <input
                id="pref-size-range"
                type="range"
                min={12}
                max={22}
                step={1}
                value={normalizeFontSize(prefSize)}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setPrefSize(n);
                  commitPrefs({ fontScale: n });
                }}
                className="w-full accent-primary cursor-pointer"
                aria-label="Thanh kéo cỡ chữ"
              />
              <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                <span>12px</span>
                <span>16px</span>
                <span>22px</span>
              </div>
            </div>
          </div>
        ) : kind === 'profile' ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-border">
              <Avatar className="size-11">
                <AvatarFallback className="text-base font-semibold">{user.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-semibold text-base">{user.name}</div>
                <div className="text-xs text-muted-foreground">{user.email}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-muted-foreground">Phòng ban</div>
                <div className="font-medium mt-0.5">
                  {data.departments?.find((d) => d.id === user.dept)?.name || '—'}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Vai trò</div>
                <div className="font-medium mt-0.5">{(user.roles || []).map(roleLabel).join(', ')}</div>
              </div>
            </div>
          </div>
        ) : kind === 'changePassword' ? (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api('/password', Object.fromEntries(new FormData(e.target)));
                close();
                location.reload();
              } catch (ex) {
                SE(ex.message);
              }
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="cp-old">Mật khẩu hiện tại</Label>
              <Input id="cp-old" name="old" type="password" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-new">Mật khẩu mới (tối thiểu 8 ký tự)</Label>
              <Input id="cp-new" name="password" type="password" minLength={8} required />
            </div>
            <Button type="submit" className="w-full">
              Cập nhật mật khẩu
            </Button>
          </form>
        ) : ['meeting', 'trip', 'idea'].includes(kind) && item ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{item.description || item.purpose || item.title}</p>
            <div>
              <StatusDot status={item.status} />
            </div>

            {converting && kind === 'idea' ? (
              <form
                className="space-y-3 border-t pt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = Object.fromEntries(new FormData(e.target));
                  act('/tasks', {
                    title: f.title,
                    description: f.description,
                    assignee: Number(f.assignee),
                    due: f.due || null,
                    idea: item.id,
                  });
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="conv-title">Tên công việc</Label>
                  <Input id="conv-title" name="title" defaultValue={item.title} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="conv-desc">Mô tả</Label>
                  <Textarea id="conv-desc" name="description" defaultValue={item.description || ''} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="conv-assignee">Người thực hiện</Label>
                    <Select id="conv-assignee" name="assignee" required>
                      {(data.users || []).map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="conv-due">Hạn hoàn thành</Label>
                    <Input id="conv-due" name="due" type="date" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    Tạo công việc
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setConverting(false)}>
                    Quay lại
                  </Button>
                </div>
              </form>
            ) : assigning && kind === 'trip' ? (
              <form
                className="space-y-3 border-t pt-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = Object.fromEntries(new FormData(e.target));
                  act('/trips/' + item.id + '/action', {
                    action: 'ASSIGN',
                    vehicle: f.vehicle,
                    driver: f.driver,
                  });
                }}
              >
                <div className="space-y-1.5">
                  <Label htmlFor="assign-vehicle">Chọn xe</Label>
                  <Select id="assign-vehicle" name="vehicle" required>
                    {(data.vehicles || []).map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.model} · {v.plate}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="assign-driver">Chọn tài xế</Label>
                  <Select id="assign-driver" name="driver" required>
                    {(data.drivers || []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    Xác nhận điều phối
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setAssigning(false)}>
                    Quay lại
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2 pt-2 border-t">
                {(kind === 'meeting'
                  ? ['CANCEL', 'APPROVED', 'REJECTED']
                  : kind === 'trip'
                    ? ['SUBMIT', 'APPROVE', 'REJECT', 'CANCEL', 'COMPLETE', 'ASSIGN']
                    : ['SUBMITTED', 'UNDER_REVIEW', 'NEED_INFO', 'APPROVED', 'REJECTED', 'IMPLEMENTED']
                ).map((a) => (
                  <Button
                    key={a}
                    variant={a === 'REJECT' || a === 'REJECTED' || a === 'CANCEL' ? 'outline' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      if (a === 'ASSIGN') {
                        setAssigning(true);
                      } else {
                        act(
                          '/' + ({ meeting: 'meetings', trip: 'trips', idea: 'ideas' }[kind]) + '/' + item.id + '/action',
                          { action: a }
                        );
                      }
                    }}
                  >
                    {{
                      CANCEL: 'Hủy',
                      APPROVE: 'Duyệt',
                      REJECT: 'Từ chối',
                      SUBMIT: 'Gửi',
                      COMPLETE: 'Hoàn thành',
                      ASSIGN: 'Điều phối',
                    }[a] || labels[a]}
                  </Button>
                ))}
                {kind === 'idea' &&
                  ['APPROVED', 'IMPLEMENTING'].includes(item.status) &&
                  user?.roles?.some((r) => ['IDEA_REVIEWER', 'BOD'].includes(r)) && (
                    <Button size="sm" onClick={() => setConverting(true)}>
                      Chuyển thành công việc
                    </Button>
                  )}
              </div>
            )}
            {kind === 'idea' && (
              <AttachmentBox
                entityType="idea"
                entityId={item.id}
                attachments={data.attachments}
                refresh={refresh}
                notify={notify}
                onError={SE}
              />
            )}
          </div>
        ) : (
          <form key={editing?.id || 'new'} onSubmit={submit} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            {kind === 'taskDetail' ? (
              <>
                {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                {item.checklist?.length > 0 && (
                  <div className="rounded-md bg-muted/50 p-3 text-xs space-y-1.5">
                    {item.checklist.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked={Boolean(c.done)}
                          className="size-3.5 rounded border-input accent-primary"
                          onChange={(e) =>
                            act('/tasks/' + item.id, { checklist: [{ id: c.id, done: e.target.checked }] }, 'PATCH')
                          }
                        />
                        <span className={c.done ? 'line-through text-muted-foreground' : ''}>{c.label}</span>
                      </label>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="td-status">Trạng thái</Label>
                    <Select id="td-status" name="status" defaultValue={item.status}>
                      {['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'ON_HOLD', 'DONE', 'CANCELLED'].map((s) => (
                        <option key={s} value={s}>
                          {labels[s]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="td-progress">Tiến độ (%)</Label>
                    <Input id="td-progress" name="progress" type="number" defaultValue={item.progress} />
                  </div>
                </div>
                <Button type="submit">Lưu</Button>
                <AttachmentBox
                  entityType="task"
                  entityId={item.id}
                  attachments={data.attachments}
                  refresh={refresh}
                  notify={notify}
                  onError={SE}
                />
                <div className="border-t pt-4 space-y-2">
                  <Label htmlFor="td-comment">Bình luận</Label>
                  <div className="flex gap-2">
                    <Input id="td-comment" name="comment" placeholder="Nhập bình luận..." />
                    <Button type="submit" variant="secondary" value="comment">
                      Gửi
                    </Button>
                  </div>
                </div>
                {item.comments?.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {item.comments.map((c) => (
                      <div key={c.id} className="text-xs rounded-md border p-2">
                        <span className="font-semibold">{c.author_name}</span> · {c.body}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {kind === 'admin' && (data[item] || []).length > 0 && (
                  <div className="space-y-2 pb-3 border-b">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Chọn mục để sửa:</span>
                      {editing && (
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="text-primary font-medium hover:underline cursor-pointer"
                        >
                          + Tạo mới
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                      {(data[item] || []).map((x) => (
                        <button
                          key={x.id}
                          type="button"
                          onClick={() => setEditing(x)}
                          className={`px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                            editing?.id === x.id
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-secondary text-secondary-foreground hover:bg-muted'
                          }`}
                        >
                          {x.name || x.plate || x.email}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {(kind === 'admin' ? adminFields[item] || [] : fields[kind] || []).map((f) => field(...f))}
                {kind === 'trip' && (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" name="draft" className="size-4 rounded border-input accent-primary" />
                    <span>Lưu nháp</span>
                  </label>
                )}
                <Button type="submit" className="w-full">
                  {editing ? 'Cập nhật' : 'Lưu'}
                </Button>
              </>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

createRoot(document.getElementById('root')).render(<App />);
