import { useState } from 'react';
import { useLocation } from 'react-router';
import { CalendarSync, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
    googleSubscribeUrl,
    outlookComSubscribeUrl,
} from '@/lib/calendar-urls';
import {
    useGetCalendarFeed,
    useResetCalendarFeed,
    type CalendarFeedResponse,
} from './schedule-queries';

const CALENDAR_NAME = 'Football TV Planner';

interface CalendarFeedDialogProps {
    disabled?: boolean;
    className?: string;
}

export function CalendarFeedDialog({
    disabled,
    className,
}: CalendarFeedDialogProps) {
    const [open, setOpen] = useState(false);
    const { key: locationKey } = useLocation();
    const [prevLocationKey, setPrevLocationKey] = useState(locationKey);

    if (locationKey !== prevLocationKey) {
        setPrevLocationKey(locationKey);
        setOpen(false);
    }

    const {
        data: feed,
        isPending,
        isSuccess,
    } = useGetCalendarFeed({ enabled: open });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    disabled={disabled}
                    className={className}
                >
                    <CalendarSync />
                    Subscribe
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Subscribe in your calendar</DialogTitle>
                    <DialogDescription>
                        Games you star appear in your calendar automatically,
                        with a reminder at kick-off. Keep this link private.
                    </DialogDescription>
                </DialogHeader>

                {isPending ? (
                    <CalendarFeedOptionsSkeleton />
                ) : isSuccess ? (
                    <CalendarFeedOptions feed={feed} />
                ) : (
                    <Alert variant="destructive">
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>
                            Failed to load your calendar link. Please try again.
                        </AlertDescription>
                    </Alert>
                )}
            </DialogContent>
        </Dialog>
    );
}

// Matches the layout of CalendarFeedOptions
function CalendarFeedOptionsSkeleton() {
    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="size-9" />
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
                {Array.from({ length: 3 }, (_, i) => (
                    <Skeleton key={i} className="h-9" />
                ))}
            </div>

            <div className="space-y-2">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
            </div>
        </div>
    );
}

interface CalendarFeedOptionsProps {
    feed: CalendarFeedResponse;
}

function CalendarFeedOptions({ feed }: CalendarFeedOptionsProps) {
    const { mutate: resetFeed, isPending: isResetting } =
        useResetCalendarFeed();

    const handleCopy = async () => {
        await navigator.clipboard.writeText(feed.httpsUrl);
        toast.success('Calendar link copied to clipboard');
    };

    const handleReset = () =>
        resetFeed(undefined, {
            onSuccess: () =>
                toast.success(
                    'Calendar link reset. Re-subscribe using the new link.'
                ),
            onError: (error) => toast.error(error.message),
        });

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Input
                    readOnly
                    value={feed.httpsUrl}
                    aria-label="Calendar subscription link"
                    onFocus={(e) => e.currentTarget.select()}
                />
                <Button variant="outline" size="icon" onClick={handleCopy}>
                    <Copy />
                    <span className="sr-only">Copy link</span>
                </Button>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
                <Button asChild variant="secondary">
                    <a
                        href={googleSubscribeUrl(feed.webcalUrl)}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Google Calendar
                    </a>
                </Button>
                <Button asChild variant="secondary">
                    <a
                        href={outlookComSubscribeUrl(
                            feed.httpsUrl,
                            CALENDAR_NAME
                        )}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Outlook.com
                    </a>
                </Button>
                <Button asChild variant="secondary">
                    <a href={feed.webcalUrl}>Apple / other</a>
                </Button>
            </div>

            <p className="text-xs text-muted-foreground">
                Google Calendar can take several hours to pick up changes to
                subscribed calendars. Outlook usually updates within a few
                hours.
            </p>

            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button
                        variant="link"
                        className="h-auto px-0"
                        disabled={isResetting}
                    >
                        {isResetting ? 'Resetting...' : 'Reset link'}
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Reset Calendar Link</AlertDialogTitle>
                        <AlertDialogDescription>
                            The current link will stop working, and any
                            calendars subscribed to it will stop updating.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            disabled={isResetting}
                            onClick={handleReset}
                        >
                            Continue
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
