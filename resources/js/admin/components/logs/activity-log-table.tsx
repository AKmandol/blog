import {
    ArrowDown,
    ArrowUp,
    ChevronLeft,
    ChevronRight,
    Download,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import { useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { AdminTableSkeletonRows } from '@/admin/components/ui/admin-loading';
import { AdminTableLoadingContext } from '@/admin/hooks/use-admin-navigation';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { downloadCsv } from '@/shared/lib/csv';
import { cn } from '@/shared/lib/utils';

export type LogColumn<Row> = {
    label: string;
    cell: (row: Row) => ReactNode;
    timeSort?: boolean;
    alignRight?: boolean;
};

type LogFilter<Row> = {
    label: string;
    placeholder: string;
    value: (row: Row) => string;
};

type Props<Row> = {
    label: string;
    recordLabel: string;
    entries: Row[];
    searchPlaceholder: string;
    searchableValues: (row: Row) => string[];
    filters: LogFilter<Row>[];
    columns: LogColumn<Row>[];
    csv: { filename: string; headers: string[]; cells: (row: Row) => string[] };
};

const selectClass =
    'h-9 min-w-0 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

export default function ActivityLogTable<
    Row extends { id: string; time: string },
>({
    label,
    recordLabel,
    entries,
    searchPlaceholder,
    searchableValues,
    filters,
    columns,
    csv,
}: Props<Row>) {
    const [search, setSearch] = useState('');
    const [filterValues, setFilterValues] = useState<Record<string, string>>(
        {},
    );
    const [pageSize, setPageSize] = useState(5);
    const [page, setPage] = useState(1);
    const [newestFirst, setNewestFirst] = useState(true);
    const loading = useContext(AdminTableLoadingContext);
    const query = search.trim().toLowerCase();
    const matches = entries.filter(
        (entry) =>
            searchableValues(entry).some((value) =>
                value.toLowerCase().includes(query),
            ) &&
            filters.every(
                (filter) =>
                    !filterValues[filter.label] ||
                    filter.value(entry) === filterValues[filter.label],
            ),
    );
    matches.sort((first, second) =>
        newestFirst
            ? second.time.localeCompare(first.time)
            : first.time.localeCompare(second.time),
    );
    const pageCount = Math.ceil(matches.length / pageSize);
    const offset = (page - 1) * pageSize;
    const displayRows = matches.slice(offset, offset + pageSize);

    function clearFilters() {
        setSearch('');
        setFilterValues({});
        setPage(1);
    }

    return (
        <div className="space-y-4">
            <div className="admin-panel p-3 sm:p-4">
                <div className="grid grid-cols-2 gap-2.5 xl:flex xl:flex-wrap xl:items-center">
                    <label className="relative col-span-2 block min-w-0 flex-1 xl:min-w-52">
                        <span className="sr-only">{searchPlaceholder}</span>
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder={searchPlaceholder}
                            className="bg-background pl-9"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                        />
                    </label>
                    {filters.map((filter) => (
                        <select
                            key={filter.label}
                            className={cn(selectClass, 'xl:max-w-42')}
                            aria-label={filter.label}
                            value={filterValues[filter.label] ?? ''}
                            onChange={(event) => {
                                setFilterValues({
                                    ...filterValues,
                                    [filter.label]: event.target.value,
                                });
                                setPage(1);
                            }}
                        >
                            <option value="">{filter.placeholder}</option>
                            {[...new Set(entries.map(filter.value))].map(
                                (option) => (
                                    <option key={option}>{option}</option>
                                ),
                            )}
                        </select>
                    ))}
                    <Button
                        variant="outline"
                        disabled={loading || matches.length === 0}
                        onClick={() =>
                            downloadCsv(
                                csv.filename,
                                csv.headers,
                                matches.map(csv.cells),
                            )
                        }
                        className="col-span-2 justify-self-start"
                    >
                        <Download /> Download CSV
                    </Button>
                </div>
                <p
                    role="status"
                    className="mt-3 flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground"
                >
                    <SlidersHorizontal className="size-3.5" />
                    {matches.length} matching{' '}
                    {matches.length === 1 ? recordLabel : recordLabel + 's'}
                </p>
            </div>

            <section aria-label={label} className="admin-panel overflow-hidden">
                {loading || displayRows.length > 0 ? (
                    <div
                        className="overflow-x-auto"
                        role="region"
                        aria-label={`${label} table`}
                        tabIndex={0}
                    >
                        <table className="admin-table w-full min-w-[55rem] border-collapse text-left text-sm">
                            <thead>
                                <tr>
                                    {columns.map(
                                        ({
                                            label: columnLabel,
                                            timeSort,
                                            alignRight,
                                        }) => (
                                            <th
                                                key={columnLabel}
                                                scope="col"
                                                aria-sort={
                                                    timeSort
                                                        ? newestFirst
                                                            ? 'descending'
                                                            : 'ascending'
                                                        : undefined
                                                }
                                                className={cn(
                                                    'px-3 py-3 whitespace-nowrap first:pl-4 last:pr-4',
                                                    alignRight && 'text-right',
                                                )}
                                            >
                                                {timeSort ? (
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center gap-1.5 rounded-sm hover:text-foreground focus-visible:outline-ring"
                                                        onClick={() => {
                                                            setNewestFirst(
                                                                !newestFirst,
                                                            );
                                                            setPage(1);
                                                        }}
                                                    >
                                                        {columnLabel}
                                                        {newestFirst ? (
                                                            <ArrowDown className="size-3" />
                                                        ) : (
                                                            <ArrowUp className="size-3" />
                                                        )}
                                                    </button>
                                                ) : (
                                                    columnLabel
                                                )}
                                            </th>
                                        ),
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y" aria-busy={loading}>
                                {loading && (
                                    <AdminTableSkeletonRows
                                        columns={columns.length}
                                        rows={pageSize}
                                    />
                                )}
                                {!loading &&
                                    displayRows.map((entry) => (
                                        <tr
                                            key={entry.id}
                                            className="hover:bg-muted/30"
                                        >
                                            {columns.map((column, index) =>
                                                index === 0 ? (
                                                    <th
                                                        key={column.label}
                                                        scope="row"
                                                        className="py-3 pr-3 pl-4 text-left font-medium"
                                                    >
                                                        {column.cell(entry)}
                                                    </th>
                                                ) : (
                                                    <td
                                                        key={column.label}
                                                        className={cn(
                                                            'px-3 py-3 last:pr-4',
                                                            column.alignRight &&
                                                                'text-right',
                                                        )}
                                                    >
                                                        {column.cell(entry)}
                                                    </td>
                                                ),
                                            )}
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                        <p className="text-sm font-medium">
                            No records match these filters.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </Button>
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t px-3 py-3 text-xs text-muted-foreground sm:px-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2">
                            Rows per page
                            <select
                                className={cn(selectClass, 'h-8')}
                                value={pageSize}
                                onChange={(event) => {
                                    setPageSize(Number(event.target.value));
                                    setPage(1);
                                }}
                            >
                                {[5, 10, 20].map((size) => (
                                    <option key={size}>{size}</option>
                                ))}
                            </select>
                        </label>
                        <span>
                            {matches.length
                                ? `${offset + 1}–${offset + displayRows.length} of ${matches.length}`
                                : '0 records'}
                        </span>
                    </div>
                    <div
                        className="flex items-center gap-2"
                        aria-label="Log table pagination"
                    >
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            disabled={page <= 1}
                            aria-label="Previous page"
                            onClick={() => setPage(page - 1)}
                        >
                            <ChevronLeft />
                        </Button>
                        <span className="min-w-16 text-center tabular-nums">
                            {pageCount
                                ? `Page ${page} of ${pageCount}`
                                : 'No pages'}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-8"
                            disabled={page >= pageCount}
                            aria-label="Next page"
                            onClick={() => setPage(page + 1)}
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
}
