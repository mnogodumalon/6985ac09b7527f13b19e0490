import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Gewohnheiten, DailyCheckIn, TrackingEintraege } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { format, parseISO, subDays, startOfDay, isToday, isSameDay } from 'date-fns';
import { de } from 'date-fns/locale';
import { Plus, AlertCircle, Loader2, ChevronRight, BookOpen } from 'lucide-react';

// ---------------------------------------------------------------------------
// Category color map
// ---------------------------------------------------------------------------
const CATEGORY_COLORS: Record<string, string> = {
  gesundheit_fitness: 'hsl(160 45% 32%)',
  persoenliche_entwicklung: 'hsl(200 50% 50%)',
  soziales_beziehungen: 'hsl(320 40% 55%)',
  kreativitaet_hobbys: 'hsl(40 60% 55%)',
  finanzen: 'hsl(145 50% 42%)',
  produktivitaet: 'hsl(25 70% 52%)',
  haushalt: 'hsl(270 35% 55%)',
  sonstiges: 'hsl(160 8% 50%)',
};

const CATEGORY_LABELS: Record<string, string> = {
  gesundheit_fitness: 'Gesundheit & Fitness',
  persoenliche_entwicklung: 'Persönliche Entwicklung',
  soziales_beziehungen: 'Soziales & Beziehungen',
  kreativitaet_hobbys: 'Kreativität & Hobbys',
  finanzen: 'Finanzen',
  produktivitaet: 'Produktivität',
  haushalt: 'Haushalt',
  sonstiges: 'Sonstiges',
};

const FREQUENCY_LABELS: Record<string, string> = {
  taeglich: 'Täglich',
  mehrmals_woche: 'Mehrmals pro Woche',
  woechentlich: 'Wöchentlich',
  mehrmals_monat: 'Mehrmals pro Monat',
  monatlich: 'Monatlich',
};

// ---------------------------------------------------------------------------
// Completion Ring SVG Component
// ---------------------------------------------------------------------------
function CompletionRing({ completed, total, size = 200 }: { completed: number; total: number; size?: number }) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = total > 0 ? completed / total : 0;
  const offset = circumference - percentage * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-[800ms] ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[42px] font-bold leading-none" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          {completed}/{total}
        </span>
        <span className="text-[13px] font-light text-muted-foreground mt-1">
          heute erledigt
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading State
// ---------------------------------------------------------------------------
function LoadingState() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="max-w-[1100px] mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <div className="flex justify-center py-8">
          <Skeleton className="h-[200px] w-[200px] rounded-full" />
        </div>
        <Skeleton className="h-40 w-full rounded-lg" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Error State
// ---------------------------------------------------------------------------
function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Alert variant="destructive" className="max-w-md">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Fehler beim Laden</AlertTitle>
        <AlertDescription className="mt-2">
          <p className="mb-3">{error.message}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Erneut versuchen
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Empty State
// ---------------------------------------------------------------------------
function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="min-h-screen bg-background p-4 md:p-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mx-auto">
          <BookOpen className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-xl font-bold">Noch keine Gewohnheiten</h2>
        <p className="text-muted-foreground text-sm">
          Starte deine Reise, indem du deinen ersten Tages-Check-in erfasst.
        </p>
        <Button onClick={onAdd} className="mt-4">
          <Plus className="h-4 w-4 mr-2" />
          Tages-Check-in erfassen
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Check-in Dialog
// ---------------------------------------------------------------------------
function CheckInDialog({
  open,
  onOpenChange,
  habits,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  habits: Gewohnheiten[];
  onSubmit: (data: { checkin_datum: string; habitIds: string[]; tagesnotiz: string }) => Promise<void>;
}) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [date, setDate] = useState(today);
  const [selectedHabits, setSelectedHabits] = useState<Set<string>>(new Set());
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleHabit = (id: string) => {
    setSelectedHabits(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ checkin_datum: date, habitIds: Array.from(selectedHabits), tagesnotiz: note });
      setSelectedHabits(new Set());
      setNote('');
      setDate(today);
      onOpenChange(false);
    } catch {
      // error handled upstream
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tages-Check-in</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Datum</label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Erledigte Gewohnheiten</label>
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {habits.map(h => (
                <label key={h.record_id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent cursor-pointer transition-colors">
                  <Checkbox
                    checked={selectedHabits.has(h.record_id)}
                    onCheckedChange={() => toggleHabit(h.record_id)}
                  />
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[h.fields.kategorie || 'sonstiges'] }}
                    />
                    <span className="text-sm font-medium">{h.fields.gewohnheit_name || 'Unbenannt'}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Tagesnotiz (optional)</label>
            <Textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Wie war dein Tag?"
              rows={3}
            />
          </div>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Check-in speichern
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Activity Detail Dialog
// ---------------------------------------------------------------------------
function ActivityDetailDialog({
  entry,
  habits,
  open,
  onOpenChange,
}: {
  entry: DailyCheckIn | null;
  habits: Gewohnheiten[];
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  if (!entry) return null;

  const completedIds = getCompletedHabitIds(entry);
  const completedHabits = habits.filter(h => completedIds.has(h.record_id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {entry.fields.checkin_datum
              ? format(parseISO(entry.fields.checkin_datum), 'EEEE, d. MMM yyyy', { locale: de })
              : 'Check-in'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">
              {completedHabits.length} Gewohnheit{completedHabits.length !== 1 ? 'en' : ''} erledigt
            </p>
            <div className="space-y-1">
              {completedHabits.map(h => (
                <div key={h.record_id} className="flex items-center gap-2 py-1">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[h.fields.kategorie || 'sonstiges'] }}
                  />
                  <span className="text-sm">{h.fields.gewohnheit_name || 'Unbenannt'}</span>
                </div>
              ))}
              {completedHabits.length === 0 && (
                <p className="text-sm text-muted-foreground">Keine Gewohnheiten erledigt</p>
              )}
            </div>
          </div>
          {entry.fields.tagesnotiz && (
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Notiz</p>
              <p className="text-sm whitespace-pre-wrap">{entry.fields.tagesnotiz}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getCompletedHabitIds(checkIn: DailyCheckIn | TrackingEintraege): Set<string> {
  const ids = new Set<string>();
  const raw = 'heutige_gewohnheiten' in (checkIn.fields || {})
    ? (checkIn as DailyCheckIn).fields.heutige_gewohnheiten
    : (checkIn as TrackingEintraege).fields.erledigte_gewohnheiten;

  if (!raw) return ids;

  // multipleapplookup can be an array of URLs or a single URL string
  const urls = Array.isArray(raw) ? raw : [raw];
  urls.forEach(url => {
    const id = extractRecordId(url);
    if (id) ids.add(id);
  });
  return ids;
}

function getCheckInDate(entry: DailyCheckIn | TrackingEintraege): string | undefined {
  if ('checkin_datum' in (entry.fields || {})) {
    return (entry as DailyCheckIn).fields.checkin_datum;
  }
  return (entry as TrackingEintraege).fields.datum;
}

// ---------------------------------------------------------------------------
// Main Dashboard
// ---------------------------------------------------------------------------
export default function Dashboard() {
  const [habits, setHabits] = useState<Gewohnheiten[]>([]);
  const [checkIns, setCheckIns] = useState<DailyCheckIn[]>([]);
  const [trackingEntries, setTrackingEntries] = useState<TrackingEintraege[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<DailyCheckIn | null>(null);
  const [activityDetailOpen, setActivityDetailOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [h, c, t] = await Promise.all([
        LivingAppsService.getGewohnheiten(),
        LivingAppsService.getDailyCheckIn(),
        LivingAppsService.getTrackingEintraege(),
      ]);
      setHabits(h);
      setCheckIns(c);
      setTrackingEntries(t);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unbekannter Fehler'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // --- Derived data ---
  const activeHabits = useMemo(() => habits.filter(h => h.fields.aktiv !== false), [habits]);

  // Today's completed habits from both CheckIns and TrackingEntries
  const todayCompletedIds = useMemo(() => {
    const ids = new Set<string>();
    const now = new Date();

    checkIns.forEach(ci => {
      const d = ci.fields.checkin_datum;
      if (d && isSameDay(parseISO(d), now)) {
        getCompletedHabitIds(ci).forEach(id => ids.add(id));
      }
    });

    trackingEntries.forEach(te => {
      const d = te.fields.datum;
      if (d && isSameDay(parseISO(d), now)) {
        getCompletedHabitIds(te).forEach(id => ids.add(id));
      }
    });

    return ids;
  }, [checkIns, trackingEntries]);

  // Weekly data for chart (last 7 days)
  const weeklyData = useMemo(() => {
    const days: { date: Date; label: string; count: number; isToday: boolean }[] = [];
    const now = startOfDay(new Date());

    for (let i = 6; i >= 0; i--) {
      const day = subDays(now, i);
      const ids = new Set<string>();

      checkIns.forEach(ci => {
        const d = ci.fields.checkin_datum;
        if (d && isSameDay(parseISO(d), day)) {
          getCompletedHabitIds(ci).forEach(id => ids.add(id));
        }
      });

      trackingEntries.forEach(te => {
        const d = te.fields.datum;
        if (d && isSameDay(parseISO(d), day)) {
          getCompletedHabitIds(te).forEach(id => ids.add(id));
        }
      });

      days.push({
        date: day,
        label: format(day, 'EEEEEE', { locale: de }),
        count: ids.size,
        isToday: isToday(day),
      });
    }
    return days;
  }, [checkIns, trackingEntries]);

  // Category completion for desktop hero
  const categoryCompletion = useMemo(() => {
    const cats = new Map<string, { total: number; done: number }>();
    activeHabits.forEach(h => {
      const cat = h.fields.kategorie || 'sonstiges';
      if (!cats.has(cat)) cats.set(cat, { total: 0, done: 0 });
      const entry = cats.get(cat)!;
      entry.total++;
      if (todayCompletedIds.has(h.record_id)) entry.done++;
    });
    return Array.from(cats.entries()).map(([key, val]) => ({
      key, label: CATEGORY_LABELS[key] || key, ...val,
    }));
  }, [activeHabits, todayCompletedIds]);

  // Recent check-ins sorted by date descending
  const recentCheckIns = useMemo(() => {
    return [...checkIns]
      .sort((a, b) => {
        const da = a.fields.checkin_datum || '';
        const db = b.fields.checkin_datum || '';
        return db.localeCompare(da);
      });
  }, [checkIns]);

  // Filtered habits for the list
  const filteredHabits = useMemo(() => {
    let list = activeHabits;
    if (categoryFilter) {
      list = list.filter(h => h.fields.kategorie === categoryFilter);
    }
    return [...list].sort((a, b) => {
      const ca = a.fields.kategorie || 'sonstiges';
      const cb = b.fields.kategorie || 'sonstiges';
      if (ca !== cb) return ca.localeCompare(cb);
      return (a.fields.gewohnheit_name || '').localeCompare(b.fields.gewohnheit_name || '');
    });
  }, [activeHabits, categoryFilter]);

  // Unique categories for filter
  const categories = useMemo(() => {
    const cats = new Set<string>();
    activeHabits.forEach(h => cats.add(h.fields.kategorie || 'sonstiges'));
    return Array.from(cats).sort();
  }, [activeHabits]);

  // --- Handlers ---
  const handleCheckInSubmit = async (data: { checkin_datum: string; habitIds: string[]; tagesnotiz: string }) => {
    const habitUrls = data.habitIds.map(id => createRecordUrl(APP_IDS.GEWOHNHEITEN, id));
    await LivingAppsService.createDailyCheckInEntry({
      checkin_datum: data.checkin_datum,
      heutige_gewohnheiten: habitUrls as unknown as string,
      tagesnotiz: data.tagesnotiz || undefined,
    });
    await fetchAll();
  };

  const handleActivityClick = (entry: DailyCheckIn) => {
    setSelectedActivity(entry);
    setActivityDetailOpen(true);
  };

  // --- Render ---
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={fetchAll} />;
  if (activeHabits.length === 0 && checkIns.length === 0) {
    return <EmptyState onAdd={() => setCheckInOpen(true)} />;
  }

  const todayCompleted = todayCompletedIds.size;
  const todayTotal = activeHabits.length;
  const todayFormatted = format(new Date(), 'EEEE, d. MMM yyyy', { locale: de });

  return (
    <div className="min-h-screen bg-background" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* ---- Header ---- */}
      <header className="px-4 md:px-8 py-3 md:py-4">
        <div className="max-w-[1100px] mx-auto flex items-center justify-between">
          <h1 className="text-base md:text-xl font-light tracking-tight">Gewohnheitstracker</h1>
          {/* Desktop primary action */}
          <Button
            onClick={() => setCheckInOpen(true)}
            className="hidden md:inline-flex text-sm font-medium"
            size="sm"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Tages-Check-in erfassen
          </Button>
          {/* Mobile header action */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-10 w-10 rounded-full"
            onClick={() => setCheckInOpen(true)}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* ---- Main Content ---- */}
      <main className="px-4 md:px-8 pb-24 md:pb-8">
        <div className="max-w-[1100px] mx-auto">

          {/* ---- MOBILE LAYOUT ---- */}
          <div className="md:hidden space-y-4">

            {/* Hero Ring */}
            <div className="flex flex-col items-center pt-4 pb-2">
              <CompletionRing completed={todayCompleted} total={todayTotal} size={200} />
              <p className="text-sm text-muted-foreground mt-2">{todayFormatted}</p>
            </div>

            {/* Weekly Chart */}
            <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.03)]">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-[15px] font-medium">Diese Woche</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="h-[120px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData} barCategoryGap="20%">
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} label={{ position: 'top', fontSize: 11, fill: 'var(--muted-foreground)' }}>
                        {weeklyData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={entry.isToday ? 'var(--primary)' : 'var(--accent)'}
                            stroke={entry.isToday ? 'var(--primary)' : 'none'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Today's Habits */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[15px] font-medium">Heute</h2>
                <span className="text-sm text-muted-foreground">{todayCompleted} von {todayTotal}</span>
              </div>
              <div className="divide-y divide-border">
                {filteredHabits.map(h => {
                  const isDone = todayCompletedIds.has(h.record_id);
                  return (
                    <div key={h.record_id} className="flex items-center gap-3 py-3 px-1">
                      <div
                        className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-150"
                        style={{
                          borderColor: isDone ? 'var(--primary)' : 'var(--border)',
                          backgroundColor: isDone ? 'var(--primary)' : 'transparent',
                        }}
                      >
                        {isDone && (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="var(--primary-foreground)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: CATEGORY_COLORS[h.fields.kategorie || 'sonstiges'] }}
                          />
                          <span className={`text-[15px] font-medium truncate ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                            {h.fields.gewohnheit_name || 'Unbenannt'}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground ml-4">
                          {FREQUENCY_LABELS[h.fields.ziel_haeufigkeit || ''] || ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            {recentCheckIns.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-[15px] font-medium px-1">Letzte Einträge</h2>
                <div className="space-y-1">
                  {recentCheckIns.slice(0, 5).map(ci => {
                    const count = getCompletedHabitIds(ci).size;
                    return (
                      <div
                        key={ci.record_id}
                        className="flex items-center justify-between py-2.5 px-1 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        onClick={() => handleActivityClick(ci)}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-medium">
                              {ci.fields.checkin_datum
                                ? format(parseISO(ci.fields.checkin_datum), 'EEE, d. MMM', { locale: de })
                                : '–'}
                            </span>
                            <Badge variant="secondary" className="text-[11px] px-1.5 py-0">
                              {count}
                            </Badge>
                          </div>
                          {ci.fields.tagesnotiz && (
                            <p className="text-[13px] text-muted-foreground truncate mt-0.5">
                              {ci.fields.tagesnotiz}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ---- DESKTOP LAYOUT ---- */}
          <div className="hidden md:grid md:grid-cols-[1fr_0.67fr] gap-6 mt-2">

            {/* Left Column */}
            <div className="space-y-6">
              {/* Hero Card */}
              <Card className="shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
                <CardContent className="p-8 flex flex-col items-center">
                  <CompletionRing completed={todayCompleted} total={todayTotal} size={220} />
                  <p className="text-sm text-muted-foreground mt-3">{todayFormatted}</p>
                  {/* Category completion badges */}
                  {categoryCompletion.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-6 justify-center">
                      {categoryCompletion.map(cat => (
                        <Badge
                          key={cat.key}
                          variant="secondary"
                          className="text-xs px-2 py-0.5 font-normal"
                          style={{
                            borderColor: CATEGORY_COLORS[cat.key],
                            borderWidth: 1,
                            borderStyle: 'solid',
                            color: CATEGORY_COLORS[cat.key],
                          }}
                        >
                          {cat.label.split(' ')[0]} {cat.done}/{cat.total}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Weekly Chart Card */}
              <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.03)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-medium">Diese Woche</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyData} barCategoryGap="20%">
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                          axisLine={false}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            fontSize: 13,
                          }}
                          formatter={(value: number) => [`${value} erledigt`, 'Gewohnheiten']}
                          labelFormatter={(label) => {
                            const entry = weeklyData.find(d => d.label === label);
                            return entry ? format(entry.date, 'EEEE, d. MMM', { locale: de }) : label;
                          }}
                        />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                          {weeklyData.map((entry, i) => (
                            <Cell
                              key={i}
                              fill={entry.isToday ? 'var(--primary)' : 'var(--accent)'}
                              stroke={entry.isToday ? 'var(--primary)' : 'none'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Habits List Card */}
              <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.03)]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Meine Gewohnheiten</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {/* Category filter pills */}
                  {categories.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      <button
                        onClick={() => setCategoryFilter(null)}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                          !categoryFilter ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-accent'
                        }`}
                      >
                        Alle
                      </button>
                      {categories.map(cat => (
                        <button
                          key={cat}
                          onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                          className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                            categoryFilter === cat ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-accent'
                          }`}
                        >
                          {(CATEGORY_LABELS[cat] || cat).split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Habit items */}
                  <div className="divide-y divide-border">
                    {filteredHabits.map(h => {
                      const isDone = todayCompletedIds.has(h.record_id);
                      return (
                        <div
                          key={h.record_id}
                          className="flex items-center gap-3 py-3 px-2 -mx-2 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                        >
                          <div
                            className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-150"
                            style={{
                              borderColor: isDone ? 'var(--primary)' : 'var(--border)',
                              backgroundColor: isDone ? 'var(--primary)' : 'transparent',
                            }}
                          >
                            {isDone && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M2.5 6L5 8.5L9.5 3.5" stroke="var(--primary-foreground)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: CATEGORY_COLORS[h.fields.kategorie || 'sonstiges'] }}
                              />
                              <span className={`text-sm font-medium truncate ${isDone ? 'line-through text-muted-foreground' : ''}`}>
                                {h.fields.gewohnheit_name || 'Unbenannt'}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground ml-4">
                              {FREQUENCY_LABELS[h.fields.ziel_haeufigkeit || ''] || ''}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {filteredHabits.length === 0 && (
                      <p className="text-sm text-muted-foreground py-4 text-center">
                        Keine Gewohnheiten in dieser Kategorie
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity Card */}
              <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.03)]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Letzte Einträge</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  {recentCheckIns.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      Noch keine Check-ins vorhanden
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {recentCheckIns.slice(0, 7).map(ci => {
                        const count = getCompletedHabitIds(ci).size;
                        return (
                          <div
                            key={ci.record_id}
                            className="flex items-center justify-between p-2.5 -mx-2 rounded-lg hover:bg-accent hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] cursor-pointer transition-all"
                            onClick={() => handleActivityClick(ci)}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                  {ci.fields.checkin_datum
                                    ? format(parseISO(ci.fields.checkin_datum), 'EEE, d. MMM', { locale: de })
                                    : '–'}
                                </span>
                                <Badge variant="secondary" className="text-xs px-1.5 py-0">
                                  {count}
                                </Badge>
                              </div>
                              {ci.fields.tagesnotiz && (
                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                  {ci.fields.tagesnotiz}
                                </p>
                              )}
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* ---- Mobile Fixed Bottom Button ---- */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-background/80 backdrop-blur-sm border-t border-border/50">
        <Button
          onClick={() => setCheckInOpen(true)}
          className="w-full h-12 text-[15px] font-medium rounded-xl"
        >
          Tages-Check-in
        </Button>
      </div>

      {/* ---- Dialogs ---- */}
      <CheckInDialog
        open={checkInOpen}
        onOpenChange={setCheckInOpen}
        habits={activeHabits}
        onSubmit={handleCheckInSubmit}
      />

      <ActivityDetailDialog
        entry={selectedActivity}
        habits={habits}
        open={activityDetailOpen}
        onOpenChange={setActivityDetailOpen}
      />
    </div>
  );
}
