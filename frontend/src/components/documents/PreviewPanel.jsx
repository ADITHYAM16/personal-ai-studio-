import { PAGE_PX } from '../../data/mock.js';

const MARGINS = { Narrow: 24, Normal: 48, Wide: 72 };
export default function PreviewPanel({ html, font = 'Calibri', size = 12, pageSize = 'A4', orientation = 'Portrait', margin = 'Normal', header, footer, pageNumbers }) {
  const w = orientation === 'Landscape' ? Math.round(PAGE_PX[pageSize] * 1.414) : PAGE_PX[pageSize];
  return (
    <div className="overflow-x-auto rounded-2xl bg-bg p-4 sm:p-6">
      <div className="mx-auto flex min-h-[520px] flex-col bg-white shadow-card" style={{ width: `min(100%, ${w}px)`, padding: MARGINS[margin] ?? 48, fontFamily: font, fontSize: `${size}pt` }}>
        {header && <div className="mb-4 border-b border-line pb-2 text-xs text-muted">{header}</div>}
        <div className="doc-body flex-1" dangerouslySetInnerHTML={{ __html: html || '<p style="color:#737887">Nothing to preview yet.</p>' }} />
        {(footer || pageNumbers) && <div className="mt-4 flex justify-between border-t border-line pt-2 text-xs text-muted"><span>{footer}</span><span>{pageNumbers ? 'Page 1' : ''}</span></div>}
      </div>
    </div>
  );
}
