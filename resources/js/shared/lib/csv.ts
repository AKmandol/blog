export function downloadCsv(
    filename: string,
    headers: string[],
    rows: string[][],
) {
    const encodeCell = (value: string) => {
        const safe =
            /^[\s]*[=+\-@]/.test(value) || /^[\t\r\n]/.test(value)
                ? "'" + value
                : value;

        return '"' + safe.replaceAll('"', '""') + '"';
    };
    const contents = [headers, ...rows]
        .map((row) => row.map(encodeCell).join(','))
        .join('\r\n');
    const url = URL.createObjectURL(
        new Blob(['\ufeff', contents], { type: 'text/csv;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
