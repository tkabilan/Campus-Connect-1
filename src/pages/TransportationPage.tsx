import { useMemo, useState } from 'react';
import { Info, Bus, Phone, Clock, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS, EMERGENCY_CONTACTS } from '../data/seedData';
import type { BusRegistration } from '../types';
import {
  BannerImage,
  Button,
  Card,
  Field,
  Input,
  ProgressBar,
  SegmentedTabs,
  Select,
} from '../components/ui/Primitives';

type TransportTab = 'routes' | 'timetable' | 'register' | 'notices';

export function TransportationPage() {
  const { currentUser, data, updateData, showToast, logActivity } = useApp();
  const [tab, setTab] = useState<TransportTab>('routes');
  const [search, setSearch] = useState('');

  const [selectedRouteId, setSelectedRouteId] = useState(data.busRoutes[0]?.id ?? 'rt-1');
  const activeRoute =
    data.busRoutes.find((r) => r.id === selectedRouteId) ?? data.busRoutes[0];
  const [selectedStop, setSelectedStop] = useState(activeRoute?.stops[0]?.name ?? '');
  const [passType, setPassType] = useState<'Semester' | 'Annual'>('Semester');

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.busRoutes.filter(
      (r) =>
        !q ||
        r.routeCode.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.stops.some((s) => s.name.toLowerCase().includes(q))
    );
  }, [data.busRoutes, search]);

  const handleRouteSelect = (id: string) => {
    setSelectedRouteId(id);
    const rt = data.busRoutes.find((r) => r.id === id);
    if (rt && rt.stops.length > 0) setSelectedStop(rt.stops[0].name);
  };

  const handleRegisterPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoute || !selectedStop) {
      showToast('Please select a valid route and boarding stop.', 'error');
      return;
    }
    const newReg: BusRegistration = {
      id: `breg-${Date.now()}`,
      routeId: activeRoute.id,
      routeCode: activeRoute.routeCode,
      stopName: selectedStop,
      studentName: currentUser?.name ?? 'Student',
      studentId: currentUser?.studentId ?? 'CC2026-CS-042',
      passType,
      registeredDate: new Date().toISOString().slice(0, 10),
      passNumber: `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    updateData((prev) => ({ ...prev, busRegistration: newReg }));
    showToast(`Bus pass registered for Route ${newReg.routeCode}`);
    logActivity(`Registered bus pass for ${newReg.routeCode} (${newReg.stopName})`, 'Transportation');
  };

  return (
    <div className="space-y-6">
      <BannerImage
        src={ASSETS.transitShuttle}
        alt="Electric campus shuttle bus beside minimalist glass transit pavilion"
        className="min-h-[195px] border border-slate-200/60 dark:border-slate-800"
      >
        <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6 h-full">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-medium text-blue-300">
              Campus Mobility · {data.busRoutes.length} active corridors
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Campus Transportation
            </h1>
            <p className="text-sm text-slate-200/90">
              Explore college bus routes, morning and evening stop schedules, semester pass registration, and emergency dispatch contacts.
            </p>
          </div>
          <div className="flex items-center gap-6 text-white shrink-0">
            <div>
              <p className="text-xs text-slate-300">Active Pass</p>
              <p className="text-lg font-bold font-mono tabular-nums">
                {data.busRegistration ? data.busRegistration.routeCode : 'None'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-300">Total Stops</p>
              <p className="text-lg font-bold font-mono tabular-nums">
                {data.busRoutes.reduce((acc, r) => acc + r.stops.length, 0)}
              </p>
            </div>
          </div>
        </div>
      </BannerImage>

      {/* Honest Demo Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 text-xs text-blue-900 dark:text-blue-200">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold">Demonstration Route Data:</span> Bus routes, seat counts,
          and departure schedules shown here are static demonstration records stored locally. Live
          GPS vehicle tracking is not provided in this offline edition.
        </p>
      </div>

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'routes', label: 'Routes & Stops', count: data.busRoutes.length },
          { id: 'timetable', label: 'Full Timetable' },
          { id: 'register', label: 'Bus Pass Registration' },
          { id: 'notices', label: 'Announcements & Contacts' },
        ]}
      />

      {tab === 'routes' && (
        <div className="space-y-4">
          <div className="max-w-sm">
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search route code, name, or stop..."
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredRoutes.map((route) => {
              const fillPct = Math.round((route.occupied / route.capacity) * 100);
              return (
                <Card key={route.id} className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-blue-600 dark:text-blue-400">
                        {route.routeCode} · {route.busNumber}
                      </p>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                        {route.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Driver: {route.driver} · ₹{route.feePerSem.toLocaleString()} / semester
                      </p>
                    </div>
                    <div className="text-right text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                      <p>{route.morningStart}</p>
                      <p className="text-slate-400">Return {route.eveningReturn}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Registered seats (demo)</span>
                      <span className="font-mono tabular-nums">
                        {route.occupied} / {route.capacity}
                      </span>
                    </div>
                    <ProgressBar value={fillPct} color={fillPct > 85 ? 'amber' : 'blue'} />
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Boarding stops
                    </p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {route.stops.map((stop) => (
                        <div
                          key={stop.name}
                          className="py-2 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">{stop.name}</span>
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                              {stop.landmark}
                            </p>
                          </div>
                          <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                            {stop.morningTime} / {stop.eveningTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        handleRouteSelect(route.id);
                        setTab('register');
                      }}
                    >
                      Select This Route
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'timetable' && (
        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Morning & Evening Schedule Summary
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-3">Route</th>
                  <th className="px-6 py-3">Bus Stop</th>
                  <th className="px-6 py-3">Landmark</th>
                  <th className="px-6 py-3 text-right">Morning Pickup</th>
                  <th className="px-6 py-3 text-right">Evening Drop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {data.busRoutes.flatMap((route) =>
                  route.stops.map((stop) => (
                    <tr key={`${route.id}-${stop.name}`}>
                      <td className="px-6 py-3 text-xs font-mono text-blue-600 dark:text-blue-400 whitespace-nowrap">
                        {route.routeCode} · {route.name}
                      </td>
                      <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">
                        {stop.name}
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {stop.landmark}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono tabular-nums whitespace-nowrap">
                        {stop.morningTime}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-mono tabular-nums whitespace-nowrap">
                        {stop.eveningTime}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'register' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              Register or Update Bus Pass
            </h2>
            <form onSubmit={handleRegisterPass} className="space-y-4">
              <Field label="Select Route">
                <Select
                  value={selectedRouteId}
                  onChange={(e) => handleRouteSelect(e.target.value)}
                >
                  {data.busRoutes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.routeCode} — {r.name} (₹{r.feePerSem.toLocaleString()}/sem)
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Boarding Stop">
                <Select
                  value={selectedStop}
                  onChange={(e) => setSelectedStop(e.target.value)}
                >
                  {activeRoute?.stops.map((st) => (
                    <option key={st.name} value={st.name}>
                      {st.name} — Pickup {st.morningTime}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Pass Duration">
                <Select
                  value={passType}
                  onChange={(e) => setPassType(e.target.value as 'Semester' | 'Annual')}
                >
                  <option value="Semester">Semester Pass</option>
                  <option value="Annual">Annual Pass (Two Semesters)</option>
                </Select>
              </Field>
              <Button type="submit">
                <Bus className="w-4 h-4" />
                Save Bus Registration
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-5 p-6 bg-gradient-to-br from-[#0B132B] to-[#172554] text-white border-slate-700/80 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-medium text-blue-300">
                  Digital Transport Pass (Demo)
                </p>
                <h3 className="text-lg font-bold mt-1">
                  {data.busRegistration ? data.busRegistration.routeCode : 'No Active Pass'}
                </h3>
              </div>
              <Bus className="w-6 h-6 text-blue-300" />
            </div>
            {data.busRegistration ? (
              <div className="space-y-3 text-xs pt-3 border-t border-white/15">
                <div className="flex justify-between">
                  <span className="text-slate-300">Passenger</span>
                  <span className="font-semibold">{data.busRegistration.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Student ID</span>
                  <span className="font-mono tabular-nums">{data.busRegistration.studentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Boarding Stop</span>
                  <span className="font-medium text-right">{data.busRegistration.stopName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Pass Type</span>
                  <span>{data.busRegistration.passType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300">Pass Reference</span>
                  <span className="font-mono tabular-nums">{data.busRegistration.passNumber}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-300">
                Submit the registration form to generate your local campus bus pass.
              </p>
            )}
          </Card>
        </div>
      )}

      {tab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Transportation Announcements
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.transportAnnouncements.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {item.date}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {item.severity}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Emergency Contact Details
            </h2>
            <div className="space-y-3">
              {EMERGENCY_CONTACTS.map((c) => (
                <div
                  key={c.name}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B132B] border border-slate-200/70 dark:border-slate-800 space-y-1"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.role}</p>
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-700 dark:text-slate-200 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-blue-500" />
                      {c.phone}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 font-sans">
                      <Clock className="w-3 h-3" />
                      {c.hours}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
