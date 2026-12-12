import React from 'react';

export interface DataTableColumn<T> {
  key: keyof T & string;
  header: string;
  render?: (row: T) => React.ReactNode;
  hideOnMobile?: boolean;
}

export interface DataTableProps<T extends { id: string }> {
  caption?: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  responsiveMode?: 'scroll' | 'cards';
}

export function DataTable<T extends { id: string }>({
  caption,
  columns,
  rows,
  responsiveMode = 'cards',
}: DataTableProps<T>) {
  return (
    <div className={responsiveMode === 'cards' ? 'ds-table-card-responsive' : ''}>
      <div className="ds-table-scroll">
        <table className="ds-table">
          {caption && (
            <caption
              style={{
                position: 'absolute',
                width: '1px',
                height: '1px',
                overflow: 'hidden',
                clip: 'rect(0, 0, 0, 0)',
              }}
            >
              {caption}
            </caption>
          )}
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {responsiveMode === 'cards' && (
        <div className="ds-table-mobile-list" aria-label={caption}>
          {rows.map((row) => (
            <div key={row.id} className="ds-table-mobile-item">
              {columns
                .filter((col) => !col.hideOnMobile)
                .map((col) => (
                  <div key={col.key} className="ds-table-mobile-row">
                    <span className="ds-table-mobile-key">{col.header}</span>
                    <span>{col.render ? col.render(row) : String(row[col.key] ?? '')}</span>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
