import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDate } from '@/lib/format';
import { api, disablePush, enablePush, pushState, type PushState } from '@/lib/push';
import { cn } from '@/lib/utils';
import { router, usePage } from '@inertiajs/react';
import { Bell, BellOff, BellRing, CheckCheck, Loader2, Share, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

type L = { en: string; km: string };
interface Item {
    id: string;
    kind: string | null;
    title: L | null;
    body: L | null;
    url: string | null;
    read: boolean;
    created_at: string | null;
}

/** Bell with unread badge + list of alerts, and the switch for phone/computer push alerts. */
export function NotificationBell({ className, tone = 'app' }: { className?: string; tone?: 'app' | 'site' }) {
    const { t, i18n } = useTranslation();
    const { unreadNotifications = 0, vapidPublicKey } = usePage<{ unreadNotifications?: number; vapidPublicKey?: string | null }>().props;
    const [unread, setUnread] = useState(unreadNotifications);
    const [items, setItems] = useState<Item[] | null>(null);
    const [push, setPush] = useState<PushState | null>(null);
    const [busy, setBusy] = useState(false);
    const lang = i18n.language?.startsWith('km') ? 'km' : 'en';

    useEffect(() => setUnread(unreadNotifications), [unreadNotifications]);

    const load = useCallback(async () => {
        try {
            const r = await api<{ unread: number; items: Item[] }>('/notifications');
            setUnread(r.unread);
            setItems(r.items);
        } catch {
            /* offline: keep what we have */
        }
    }, []);

    // No websockets on serverless: refresh the badge every minute while the tab is visible.
    useEffect(() => {
        const id = window.setInterval(() => document.visibilityState === 'visible' && load(), 60_000);
        return () => window.clearInterval(id);
    }, [load]);

    const onOpen = (open: boolean) => {
        if (!open) return;
        load();
        pushState().then(setPush);
    };

    const openItem = async (n: Item) => {
        if (!n.read)
            api<{ unread: number }>(`/notifications/${n.id}/read`, 'POST')
                .then((r) => setUnread(r.unread))
                .catch(() => {});
        if (n.url) router.visit(n.url);
    };

    const readAll = async () => {
        await api('/notifications/read-all', 'POST').catch(() => {});
        setUnread(0);
        setItems((xs) => xs?.map((x) => ({ ...x, read: true })) ?? xs);
    };

    const togglePush = async () => {
        if (!vapidPublicKey) return;
        setBusy(true);
        try {
            setPush(push === 'on' ? await disablePush() : await enablePush(vapidPublicKey));
        } catch {
            setPush(await pushState());
        } finally {
            setBusy(false);
        }
    };

    return (
        <DropdownMenu onOpenChange={onOpen}>
            <DropdownMenuTrigger
                aria-label={unread ? t('nt_bell_unread', { count: unread }) : t('nt_bell')}
                className={cn(
                    'relative inline-flex size-9 items-center justify-center rounded-lg transition-colors',
                    tone === 'site' ? 'text-ink hover:bg-paper-deep' : 'hover:bg-accent',
                    className,
                )}
            >
                <Bell className="size-5" />
                {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-[18px] font-bold text-white tabular-nums">
                        {unread > 99 ? '99+' : unread}
                    </span>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(92vw,360px)] p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="font-semibold">{t('nt_title')}</p>
                    {unread > 0 && (
                        <button
                            type="button"
                            onClick={readAll}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        >
                            <CheckCheck className="size-3.5" /> {t('nt_mark_all')}
                        </button>
                    )}
                </div>

                <PushRow state={push} busy={busy} canPush={Boolean(vapidPublicKey)} onToggle={togglePush} />

                <div className="max-h-[60vh] overflow-y-auto">
                    {items === null ? (
                        <div className="flex justify-center py-8 text-muted-foreground">
                            <Loader2 className="size-5 animate-spin" />
                        </div>
                    ) : items.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-muted-foreground">{t('nt_empty')}</p>
                    ) : (
                        <ul className="divide-y">
                            {items.map((n) => (
                                <li key={n.id}>
                                    <button
                                        type="button"
                                        onClick={() => openItem(n)}
                                        className={cn(
                                            'flex w-full gap-3 px-4 py-3 text-left hover:bg-muted/60',
                                            !n.read && 'bg-amber-50/70 dark:bg-amber-500/5',
                                        )}
                                    >
                                        <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-amber-500')} />
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-semibold">{n.title?.[lang] ?? n.title?.en}</span>
                                            <span className="line-clamp-2 block text-xs text-muted-foreground">{n.body?.[lang] ?? n.body?.en}</span>
                                            {n.created_at && (
                                                <span className="mt-0.5 block text-[11px] text-muted-foreground/80">{formatDate(n.created_at)}</span>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function PushRow({ state, busy, canPush, onToggle }: { state: PushState | null; busy: boolean; canPush: boolean; onToggle: () => void }) {
    const { t } = useTranslation();
    if (!canPush || state === null || state === 'unsupported') return null;

    if (state === 'ios-install') {
        return (
            <div className="flex gap-3 border-b bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                <Smartphone className="mt-0.5 size-4 shrink-0" />
                <p>
                    {t('nt_ios_1')} <Share className="inline size-3.5 align-text-bottom" /> {t('nt_ios_2')}
                </p>
            </div>
        );
    }
    if (state === 'denied') {
        return (
            <div className="flex gap-3 border-b bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                <BellOff className="mt-0.5 size-4 shrink-0" />
                <p>{t('nt_denied')}</p>
            </div>
        );
    }
    return (
        <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-3">
            <BellRing className={cn('size-4 shrink-0', state === 'on' ? 'text-emerald-600' : 'text-muted-foreground')} />
            <p className="flex-1 text-xs">{state === 'on' ? t('nt_push_on') : t('nt_push_off')}</p>
            <button
                type="button"
                onClick={onToggle}
                disabled={busy}
                className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold disabled:opacity-60',
                    state === 'on' ? 'border bg-background hover:bg-muted' : 'bg-amber-500 text-black hover:bg-amber-400',
                )}
            >
                {busy && <Loader2 className="size-3.5 animate-spin" />}
                {state === 'on' ? t('nt_turn_off') : t('nt_turn_on')}
            </button>
        </div>
    );
}
