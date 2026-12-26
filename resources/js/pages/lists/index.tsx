import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    Check,
    CheckCircle2,
    ListTodo,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type TodoListSummary = {
    id: number;
    name: string;
    open_items_count: number;
    total_items_count: number;
};

type TodoItem = {
    id: number;
    todo_list_id: number;
    text: string;
    is_done: boolean;
    due_date: string | null;
    position: number;
};

type ActiveTodoList = TodoListSummary & {
    items: TodoItem[];
};

type Filter = 'all' | 'open' | 'done';

type Props = {
    lists: TodoListSummary[];
    activeList: ActiveTodoList | null;
};

function getTodayIso(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDueDate(isoDate: string): string {
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year:
            date.getFullYear() !== new Date().getFullYear()
                ? 'numeric'
                : undefined,
    });
}

export default function ListsIndex({ lists, activeList }: Props) {
    const [filter, setFilter] = useState<Filter>('all');
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [renameDialogOpen, setRenameDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<number | null>(null);
    const [editingText, setEditingText] = useState('');
    const [editingDueDate, setEditingDueDate] = useState('');
    const [editError, setEditError] = useState<string | null>(null);
    const [togglingItemId, setTogglingItemId] = useState<number | null>(null);
    const [deletingItemId, setDeletingItemId] = useState<number | null>(null);
    const [deletingList, setDeletingList] = useState(false);
    const [clearingCompleted, setClearingCompleted] = useState(false);

    const createListForm = useForm({ name: '' });
    const renameListForm = useForm({ name: activeList?.name ?? '' });
    const addItemForm = useForm({ text: '', due_date: '' });

    const todayIso = getTodayIso();

    const openCount = activeList
        ? activeList.items.filter((item) => !item.is_done).length
        : 0;
    const doneCount = activeList
        ? activeList.items.filter((item) => item.is_done).length
        : 0;

    const filteredItems = activeList
        ? activeList.items.filter((item) => {
              if (filter === 'open') {
                  return !item.is_done;
              }
              if (filter === 'done') {
                  return item.is_done;
              }
              return true;
          })
        : [];

    const handleCreateList = (event: FormEvent) => {
        event.preventDefault();
        createListForm.post('/lists', {
            preserveScroll: true,
            onSuccess: () => {
                createListForm.reset();
                setCreateDialogOpen(false);
                setFilter('all');
            },
        });
    };

    const openRenameDialog = () => {
        if (!activeList) {
            return;
        }
        renameListForm.clearErrors();
        renameListForm.setData('name', activeList.name);
        setRenameDialogOpen(true);
    };

    const handleRenameList = (event: FormEvent) => {
        event.preventDefault();
        if (!activeList) {
            return;
        }
        renameListForm.patch(`/lists/${activeList.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setRenameDialogOpen(false);
            },
        });
    };

    const handleDeleteList = () => {
        if (!activeList) {
            return;
        }
        setDeletingList(true);
        router.delete(`/lists/${activeList.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeletingList(false);
                setDeleteDialogOpen(false);
            },
        });
    };

    const handleAddItem = (event: FormEvent) => {
        event.preventDefault();
        if (!activeList) {
            return;
        }
        addItemForm.post(`/lists/${activeList.id}/items`, {
            preserveScroll: true,
            onSuccess: () => {
                addItemForm.reset();
                if (filter === 'done') {
                    setFilter('all');
                }
            },
        });
    };

    const handleToggleItem = (item: TodoItem) => {
        setTogglingItemId(item.id);
        router.patch(
            `/items/${item.id}`,
            { is_done: !item.is_done },
            {
                preserveScroll: true,
                onFinish: () => setTogglingItemId(null),
            },
        );
    };

    const startEditingItem = (item: TodoItem) => {
        setEditingItemId(item.id);
        setEditingText(item.text);
        setEditingDueDate(item.due_date ?? '');
        setEditError(null);
    };

    const cancelEditingItem = () => {
        setEditingItemId(null);
        setEditingText('');
        setEditingDueDate('');
        setEditError(null);
    };

    const saveEditingItem = (event: FormEvent, itemId: number) => {
        event.preventDefault();
        const trimmed = editingText.trim();
        if (!trimmed) {
            setEditError('Task text cannot be empty.');
            return;
        }
        router.patch(
            `/items/${itemId}`,
            {
                text: trimmed,
                due_date: editingDueDate || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => cancelEditingItem(),
                onError: (errors) => {
                    setEditError(
                        errors.text ??
                            errors.due_date ??
                            'Could not update task.',
                    );
                },
            },
        );
    };

    const handleDeleteItem = (itemId: number) => {
        setDeletingItemId(itemId);
        router.delete(`/items/${itemId}`, {
            preserveScroll: true,
            onFinish: () => setDeletingItemId(null),
        });
    };

    const handleClearCompleted = () => {
        if (!activeList || doneCount === 0) {
            return;
        }
        setClearingCompleted(true);
        router.post(
            `/lists/${activeList.id}/items/clear-completed`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setClearingCompleted(false),
            },
        );
    };

    return (
        <>
            <Head title={activeList ? activeList.name : 'My Lists'} />

            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="grid flex-1 gap-6 lg:grid-cols-[260px_1fr]">
                    {/* Lists panel */}
                    <aside
                        aria-label="To-do lists"
                        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:self-start"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold tracking-tight text-foreground">
                                Lists
                            </h2>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    createListForm.clearErrors();
                                    createListForm.reset();
                                    setCreateDialogOpen(true);
                                }}
                                data-test="new-list-button"
                            >
                                <Plus className="size-4" />
                                New
                            </Button>
                        </div>

                        {lists.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                                No lists yet. Create your first list to get
                                started.
                            </p>
                        ) : (
                            <nav
                                aria-label="Select a list"
                                className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:pb-0"
                            >
                                {lists.map((list) => {
                                    const isActive =
                                        activeList?.id === list.id;
                                    return (
                                        <Link
                                            key={list.id}
                                            href={`/lists/${list.id}`}
                                            preserveScroll
                                            onClick={() => {
                                                setFilter('all');
                                                cancelEditingItem();
                                            }}
                                            className={cn(
                                                'flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                                isActive
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'text-foreground hover:bg-muted',
                                            )}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                        >
                                            <span className="max-w-[160px] truncate">
                                                {list.name}
                                            </span>
                                            <Badge
                                                variant={
                                                    isActive
                                                        ? 'secondary'
                                                        : 'outline'
                                                }
                                                className={cn(
                                                    'min-w-[1.75rem] justify-center tabular-nums',
                                                    isActive &&
                                                        'bg-primary-foreground/20 text-primary-foreground',
                                                )}
                                                aria-label={`${list.open_items_count} open items`}
                                            >
                                                {list.open_items_count}
                                            </Badge>
                                        </Link>
                                    );
                                })}
                            </nav>
                        )}
                    </aside>

                    {/* Active list panel */}
                    <section className="flex min-w-0 flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
                        {!activeList ? (
                            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <ListTodo className="size-6" />
                                </div>
                                <div className="space-y-1">
                                    <h1 className="text-xl font-semibold tracking-tight">
                                        Welcome to your to-do lists
                                    </h1>
                                    <p className="max-w-sm text-sm text-muted-foreground">
                                        Organize your tasks into separate lists,
                                        track open items, and pick up right
                                        where you left off on any device.
                                    </p>
                                </div>
                                <Button
                                    onClick={() => {
                                        createListForm.clearErrors();
                                        createListForm.reset();
                                        setCreateDialogOpen(true);
                                    }}
                                >
                                    <Plus className="size-4" />
                                    Create your first list
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Header */}
                                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                                    <div className="min-w-0 space-y-1">
                                        <h1 className="truncate text-2xl font-semibold tracking-tight text-foreground">
                                            {activeList.name}
                                        </h1>
                                        <p className="text-sm text-muted-foreground tabular-nums">
                                            {openCount}{' '}
                                            {openCount === 1
                                                ? 'open item'
                                                : 'open items'}
                                            {doneCount > 0
                                                ? ` · ${doneCount} completed`
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={openRenameDialog}
                                            data-test="rename-list-button"
                                        >
                                            <Pencil className="size-4" />
                                            Rename
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() =>
                                                setDeleteDialogOpen(true)
                                            }
                                            data-test="delete-list-button"
                                        >
                                            <Trash2 className="size-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </header>

                                {/* Add item form */}
                                <form
                                    onSubmit={handleAddItem}
                                    noValidate
                                    className="flex flex-col gap-2"
                                >
                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <div className="flex-1">
                                            <Label
                                                htmlFor="new-item-text"
                                                className="sr-only"
                                            >
                                                New task
                                            </Label>
                                            <Input
                                                id="new-item-text"
                                                type="text"
                                                value={addItemForm.data.text}
                                                onChange={(e) =>
                                                    addItemForm.setData(
                                                        'text',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Add a new task..."
                                                aria-invalid={Boolean(
                                                    addItemForm.errors.text,
                                                )}
                                                data-test="new-item-input"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <Label
                                                htmlFor="new-item-due-date"
                                                className="sr-only"
                                            >
                                                Due date (optional)
                                            </Label>
                                            <Input
                                                id="new-item-due-date"
                                                type="date"
                                                value={
                                                    addItemForm.data.due_date
                                                }
                                                onChange={(e) =>
                                                    addItemForm.setData(
                                                        'due_date',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full sm:w-[155px]"
                                                aria-label="Due date (optional)"
                                            />
                                            <Button
                                                type="submit"
                                                disabled={
                                                    addItemForm.processing
                                                }
                                                data-test="add-item-button"
                                            >
                                                <Plus className="size-4" />
                                                Add
                                            </Button>
                                        </div>
                                    </div>
                                    <InputError
                                        message={
                                            addItemForm.errors.text ??
                                            addItemForm.errors.due_date
                                        }
                                    />
                                </form>

                                {/* Filter & clear completed */}
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div
                                        role="tablist"
                                        aria-label="Filter items"
                                        className="inline-flex rounded-lg bg-muted p-1"
                                    >
                                        {(
                                            [
                                                {
                                                    id: 'all',
                                                    label: 'All',
                                                    count: activeList.items
                                                        .length,
                                                },
                                                {
                                                    id: 'open',
                                                    label: 'Open',
                                                    count: openCount,
                                                },
                                                {
                                                    id: 'done',
                                                    label: 'Done',
                                                    count: doneCount,
                                                },
                                            ] as const
                                        ).map((tab) => (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={
                                                    filter === tab.id
                                                }
                                                onClick={() =>
                                                    setFilter(tab.id)
                                                }
                                                className={cn(
                                                    'inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                                    filter === tab.id
                                                        ? 'bg-background text-foreground shadow-xs'
                                                        : 'text-muted-foreground hover:text-foreground',
                                                )}
                                            >
                                                {tab.label}
                                                <span className="tabular-nums opacity-70">
                                                    {tab.count}
                                                </span>
                                            </button>
                                        ))}
                                    </div>

                                    {doneCount > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleClearCompleted}
                                            disabled={clearingCompleted}
                                            className="text-muted-foreground hover:text-destructive"
                                            data-test="clear-completed-button"
                                        >
                                            Clear completed ({doneCount})
                                        </Button>
                                    )}
                                </div>

                                {/* Items list */}
                                {filteredItems.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-12 text-center">
                                        <CheckCircle2 className="size-8 text-muted-foreground/60" />
                                        <p className="text-sm font-medium text-foreground">
                                            {activeList.items.length === 0
                                                ? 'No items in this list yet'
                                                : filter === 'open'
                                                  ? 'Everything is done!'
                                                  : 'No completed items yet'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {activeList.items.length === 0
                                                ? 'Use the field above to add your first task.'
                                                : 'Switch filters above to see other tasks.'}
                                        </p>
                                    </div>
                                ) : (
                                    <ul
                                        className="divide-y divide-border rounded-lg border border-border"
                                        aria-label={`Tasks in ${activeList.name}`}
                                    >
                                        {filteredItems.map((item) => {
                                            const isEditing =
                                                editingItemId === item.id;
                                            const isOverdue =
                                                Boolean(item.due_date) &&
                                                !item.is_done &&
                                                item.due_date! < todayIso;
                                            const isDueToday =
                                                Boolean(item.due_date) &&
                                                !item.is_done &&
                                                item.due_date === todayIso;

                                            return (
                                                <li
                                                    key={item.id}
                                                    className={cn(
                                                        'flex flex-col gap-2 px-3 py-3 transition-colors sm:px-4',
                                                        item.is_done
                                                            ? 'bg-muted/40'
                                                            : 'hover:bg-muted/20',
                                                    )}
                                                >
                                                    {isEditing ? (
                                                        <form
                                                            onSubmit={(e) =>
                                                                saveEditingItem(
                                                                    e,
                                                                    item.id,
                                                                )
                                                            }
                                                            noValidate
                                                            className="flex flex-col gap-2"
                                                        >
                                                            <div className="flex flex-col gap-2 sm:flex-row">
                                                                <Input
                                                                    type="text"
                                                                    value={
                                                                        editingText
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setEditingText(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    onKeyDown={(
                                                                        e,
                                                                    ) => {
                                                                        if (
                                                                            e.key ===
                                                                            'Escape'
                                                                        ) {
                                                                            cancelEditingItem();
                                                                        }
                                                                    }}
                                                                    autoFocus
                                                                    aria-label="Edit task text"
                                                                    className="flex-1"
                                                                />
                                                                <Input
                                                                    type="date"
                                                                    value={
                                                                        editingDueDate
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setEditingDueDate(
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    aria-label="Edit due date"
                                                                    className="w-full sm:w-[155px]"
                                                                />
                                                                <div className="flex gap-1">
                                                                    <Button
                                                                        type="submit"
                                                                        size="sm"
                                                                        aria-label="Save task"
                                                                    >
                                                                        <Check className="size-4" />
                                                                        Save
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        size="sm"
                                                                        variant="ghost"
                                                                        onClick={
                                                                            cancelEditingItem
                                                                        }
                                                                        aria-label="Cancel editing"
                                                                    >
                                                                        <X className="size-4" />
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                            <InputError
                                                                message={
                                                                    editError ??
                                                                    undefined
                                                                }
                                                            />
                                                        </form>
                                                    ) : (
                                                        <div className="flex items-start gap-3">
                                                            <Checkbox
                                                                id={`item-${item.id}`}
                                                                checked={
                                                                    item.is_done
                                                                }
                                                                disabled={
                                                                    togglingItemId ===
                                                                    item.id
                                                                }
                                                                onCheckedChange={() =>
                                                                    handleToggleItem(
                                                                        item,
                                                                    )
                                                                }
                                                                aria-label={
                                                                    item.is_done
                                                                        ? `Mark "${item.text}" as not done`
                                                                        : `Mark "${item.text}" as done`
                                                                }
                                                                className="mt-0.5"
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <label
                                                                    htmlFor={`item-${item.id}`}
                                                                    onDoubleClick={() =>
                                                                        startEditingItem(
                                                                            item,
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'block cursor-pointer text-sm leading-relaxed break-words select-text',
                                                                        item.is_done
                                                                            ? 'text-muted-foreground line-through'
                                                                            : 'text-foreground',
                                                                    )}
                                                                >
                                                                    {item.text}
                                                                </label>
                                                                {item.due_date && (
                                                                    <span
                                                                        className={cn(
                                                                            'mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                                                                            isOverdue
                                                                                ? 'bg-destructive/15 text-destructive'
                                                                                : isDueToday
                                                                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                                                                  : 'bg-muted text-muted-foreground',
                                                                        )}
                                                                    >
                                                                        <Calendar className="size-3" />
                                                                        {isOverdue
                                                                            ? `Overdue · ${formatDueDate(item.due_date)}`
                                                                            : isDueToday
                                                                              ? 'Due today'
                                                                              : formatDueDate(
                                                                                    item.due_date,
                                                                                )}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex shrink-0 items-center gap-1">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-8 text-muted-foreground hover:text-foreground"
                                                                    onClick={() =>
                                                                        startEditingItem(
                                                                            item,
                                                                        )
                                                                    }
                                                                    aria-label={`Edit "${item.text}"`}
                                                                >
                                                                    <Pencil className="size-3.5" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="size-8 text-muted-foreground hover:text-destructive"
                                                                    disabled={
                                                                        deletingItemId ===
                                                                        item.id
                                                                    }
                                                                    onClick={() =>
                                                                        handleDeleteItem(
                                                                            item.id,
                                                                        )
                                                                    }
                                                                    aria-label={`Delete "${item.text}"`}
                                                                >
                                                                    <Trash2 className="size-3.5" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </>
                        )}
                    </section>
                </div>
            </div>

            {/* Create List Dialog */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create a new list</DialogTitle>
                        <DialogDescription>
                            Give your list a short, clear name.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleCreateList}
                        noValidate
                        className="space-y-4"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="create-list-name">List name</Label>
                            <Input
                                id="create-list-name"
                                type="text"
                                autoFocus
                                value={createListForm.data.name}
                                onChange={(e) =>
                                    createListForm.setData(
                                        'name',
                                        e.target.value,
                                    )
                                }
                                placeholder="e.g. Groceries, Sprint Tasks"
                                aria-invalid={Boolean(
                                    createListForm.errors.name,
                                )}
                            />
                            <InputError message={createListForm.errors.name} />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={createListForm.processing}
                                data-test="create-list-submit"
                            >
                                Create list
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Rename List Dialog */}
            <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Rename list</DialogTitle>
                        <DialogDescription>
                            Update the name of your list.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleRenameList}
                        noValidate
                        className="space-y-4"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="rename-list-name">List name</Label>
                            <Input
                                id="rename-list-name"
                                type="text"
                                autoFocus
                                value={renameListForm.data.name}
                                onChange={(e) =>
                                    renameListForm.setData(
                                        'name',
                                        e.target.value,
                                    )
                                }
                                aria-invalid={Boolean(
                                    renameListForm.errors.name,
                                )}
                            />
                            <InputError message={renameListForm.errors.name} />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setRenameDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={renameListForm.processing}
                                data-test="rename-list-submit"
                            >
                                Save name
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete List Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete list?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete{' '}
                            <span className="font-semibold text-foreground">
                                {activeList?.name}
                            </span>
                            ?
                            {activeList && activeList.items.length > 0
                                ? ` All ${activeList.items.length} ${
                                      activeList.items.length === 1
                                          ? 'item'
                                          : 'items'
                                  } inside will be permanently removed.`
                                : ' This action cannot be undone.'}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDeleteList}
                            disabled={deletingList}
                            data-test="confirm-delete-list-button"
                        >
                            Delete list
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

ListsIndex.layout = {
    breadcrumbs: [
        {
            title: 'My Lists',
            href: '/lists',
        },
    ],
};
