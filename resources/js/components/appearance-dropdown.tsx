import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { Check, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { HTMLAttributes } from 'react';

const OPTIONS: { value: Appearance; label: string; icon: LucideIcon }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
];

export default function AppearanceToggleDropdown({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();
    const Current = OPTIONS.find((o) => o.value === appearance)?.icon ?? Monitor;

    return (
        <div className={className} {...props}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-9 rounded-full" title="Theme">
                        <Current className="size-5" />
                        <span className="sr-only">Change theme</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                    {OPTIONS.map(({ value, label, icon: Icon }) => (
                        <DropdownMenuItem key={value} onClick={() => updateAppearance(value)} className="gap-2">
                            <Icon className="size-4" />
                            <span className="flex-1">{label}</span>
                            {appearance === value && <Check className="size-4 text-brand-strong dark:text-brand" />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
