import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { HTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

const OPTIONS: { value: Appearance; labelKey: string; icon: LucideIcon }[] = [
    { value: 'light', labelKey: 'st_light', icon: Sun },
    { value: 'dark', labelKey: 'st_dark', icon: Moon },
    { value: 'system', labelKey: 'st_system', icon: Monitor },
];

export default function AppearanceToggleDropdown({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { t } = useTranslation();
    const { appearance, updateAppearance } = useAppearance();
    const Current = OPTIONS.find((o) => o.value === appearance)?.icon ?? Monitor;

    return (
        <div className={className} {...props}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-9 rounded-full" title={t('st_theme')}>
                        <Current className="size-5" />
                        <span className="sr-only">{t('st_change_theme')}</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                    {OPTIONS.map(({ value, labelKey, icon: Icon }) => (
                        <DropdownMenuItem key={value} onClick={() => updateAppearance(value)} className="gap-2">
                            <Icon className="size-4" />
                            <span className="flex-1">{t(labelKey)}</span>
                            {appearance === value && <Check className="size-4 text-brand-strong dark:text-brand" />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
