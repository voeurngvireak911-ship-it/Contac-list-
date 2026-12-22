import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Translations } from './i18n';
import { SaleRecord } from './validation';

const COLUMNS = [
  { km: 'កាលបរិច្ឆេទ', en: 'Date', width: 82, align: 'left' as const },
  { km: 'ផលិតផល', en: 'Product', width: 120, align: 'left' as const },
  { km: 'បរិមាណ', en: 'Quantity', width: 64, align: 'right' as const },
  { km: 'តម្លៃរាយ ($)', en: 'Unit Price ($)', width: 78, align: 'right' as const },
  { km: 'តម្លៃសរុប ($)', en: 'Total Amount ($)', width: 84, align: 'right' as const },
  { km: 'តម្លៃរាយ (៛)', en: 'Unit Price (៛)', width: 86, align: 'right' as const },
  { km: 'តម្លៃសរុប (៛)', en: 'Total Amount (៛)', width: 92, align: 'right' as const },
  { km: 'អតិថិជន', en: 'Customer', width: 102, align: 'left' as const },
  { km: 'ទីតាំង', en: 'Location', width: 98, align: 'left' as const },
  { km: 'ប្រភេទ', en: 'Category', width: 82, align: 'left' as const },
  { km: 'កំណត់ចំណាំ', en: 'Notes', width: 154, align: 'left' as const },
] as const;

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatUsdPlain(amount: number): string {
  return Number(amount.toFixed(2)).toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function formatUsdCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatKhrNumber(usd: number, rate: number): string {
  return Math.round(usd * rate).toLocaleString('en-US');
}

export function exportSalesExcel(
  rowsToExport: SaleRecord[],
  exchangeRate: number,
  t: Translations
): void {
  if (rowsToExport.length === 0) return;

  const header = t.sales.excelHeaders;
  let sumQty = 0;
  let sumUsd = 0;
  let sumKhr = 0;

  const rows = rowsToExport.map((s) => {
    const unitKhr = Math.round(s.unitPrice * exchangeRate);
    const totalKhr = Math.round(s.totalAmount * exchangeRate);
    sumQty += s.quantity;
    sumUsd += s.totalAmount;
    sumKhr += totalKhr;
    return [
      s.saleDate,
      s.productName,
      s.quantity,
      Number(s.unitPrice.toFixed(2)),
      Number(s.totalAmount.toFixed(2)),
      unitKhr,
      totalKhr,
      s.customerName,
      s.location,
      s.category,
      s.notes,
    ];
  });

  const totalRow = [
    'សរុប / TOTAL',
    `${rowsToExport.length} ${t.sales.ordersWord}`,
    sumQty,
    '',
    Number(sumUsd.toFixed(2)),
    '',
    sumKhr,
    '',
    '',
    '',
    '',
  ];

  const sheetData = [header, ...rows, totalRow];
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  worksheet['!cols'] = header.map((colTitle, colIndex) => {
    const maxLen = sheetData.reduce((acc, row) => {
      const val = String(row[colIndex] ?? '');
      return Math.max(acc, val.length);
    }, colTitle.length);
    return { wch: Math.min(Math.max(maxLen + 4, 14), 40) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, t.sales.excelSheetName);
  XLSX.writeFile(workbook, `fieldbook-sales-report-${getTodayDateString()}.xlsx`);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxWidth) return text;
  const ellipsis = '…';
  let trimmed = text;
  while (trimmed.length > 0 && ctx.measureText(trimmed + ellipsis).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed ? trimmed + ellipsis : '';
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTopLeft: number,
  rTopRight: number,
  rBottomRight: number,
  rBottomLeft: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + rTopLeft, y);
  ctx.lineTo(x + w - rTopRight, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTopRight);
  ctx.lineTo(x + w, y + h - rBottomRight);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBottomRight, y + h);
  ctx.lineTo(x + rBottomLeft, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBottomLeft);
  ctx.lineTo(x, y + rTopLeft);
  ctx.quadraticCurveTo(x, y, x + rTopLeft, y);
  ctx.closePath();
}

export async function exportSalesPdf(
  rowsToExport: SaleRecord[],
  exchangeRate: number,
  filterSummary: string,
  businessName?: string
): Promise<void> {
  if (rowsToExport.length === 0) return;

  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font promise rejects
    }
  }

  // A4 Landscape logical canvas: 1122 x 794 (rendered at 2x DPI)
  const PAGE_W = 1122;
  const PAGE_H = 794;
  const DPR = 2;
  const MARGIN_X = 40;
  const TABLE_W = PAGE_W - MARGIN_X * 2; // 1042px matches sum of column widths
  const HEADER_H = 44;
  const ROW_H = 30;
  const FOOTER_Y = PAGE_H - 24;

  const totalUnits = rowsToExport.reduce((sum, s) => sum + s.quantity, 0);
  const totalUsd = rowsToExport.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalKhr = Math.round(totalUsd * exchangeRate);
  const todayIso = getTodayDateString();

  // Compute row pagination
  const FIRST_PAGE_TABLE_Y = 128;
  const NEXT_PAGE_TABLE_Y = 80;
  const MAX_BOTTOM_Y = PAGE_H - 46;

  const firstPageRowsCapacity = Math.floor(
    (MAX_BOTTOM_Y - FIRST_PAGE_TABLE_Y - HEADER_H) / ROW_H
  );
  const nextPageRowsCapacity = Math.floor(
    (MAX_BOTTOM_Y - NEXT_PAGE_TABLE_Y - HEADER_H) / ROW_H
  );

  // Split sales rows into pages; reserve space on final page for the TOTAL row (+1 row)
  const pages: SaleRecord[][] = [];
  let cursor = 0;
  while (cursor < rowsToExport.length) {
    const cap = pages.length === 0 ? firstPageRowsCapacity : nextPageRowsCapacity;
    const slice = rowsToExport.slice(cursor, cursor + cap);
    cursor += slice.length;
    pages.push(slice);
  }
  if (pages.length === 0) {
    pages.push([]);
  }
  const lastCap = pages.length === 1 ? firstPageRowsCapacity : nextPageRowsCapacity;
  if (pages[pages.length - 1].length >= lastCap) {
    pages.push([]);
  }

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W * DPR;
  canvas.height = PAGE_H * DPR;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const khmerSans = '"Noto Sans Khmer", "DM Sans", "Plus Jakarta Sans", sans-serif';
  const monoFont = '"JetBrains Mono", "Noto Sans Khmer", monospace';

  const totalPages = pages.length;

  pages.forEach((pageRows, pageIndex) => {
    const isFirstPage = pageIndex === 0;
    const isLastPage = pageIndex === totalPages - 1;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Page title
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 20px ${khmerSans}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('តារាងទិន្នន័យលក់ (Sales Data Table)', MARGIN_X, 42);

    ctx.fillStyle = '#64748B';
    ctx.font = `500 11px ${khmerSans}`;
    const ownerTag = businessName?.trim() ? `${businessName.trim()}  •  ` : '';
    ctx.fillText(
      `${ownerTag}${filterSummary}  •  $1 = ${exchangeRate.toLocaleString('en-US')} ៛  •  ${todayIso}`,
      MARGIN_X,
      62
    );

    if (isFirstPage) {
      // KPI summary strip
      const boxY = 74;
      const boxH = 42;
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      drawRoundedRectPath(ctx, MARGIN_X, boxY, TABLE_W, boxH, 8, 8, 8, 8);
      ctx.fill();
      ctx.stroke();

      const metrics = [
        {
          label: 'ចំណូលលក់សរុប (Total Sales ៛)',
          value: `${totalKhr.toLocaleString('en-US')} ៛`,
          accent: '#1D4ED8',
        },
        {
          label: 'Total Sales ($)',
          value: formatUsdCurrency(totalUsd),
          accent: '#0F172A',
        },
        {
          label: 'បរិមាណសរុប (Total Units)',
          value: totalUnits.toLocaleString('en-US'),
          accent: '#0F172A',
        },
        {
          label: 'ចំនួនការលក់ (Orders)',
          value: rowsToExport.length.toLocaleString('en-US'),
          accent: '#0F172A',
        },
      ];

      const colStep = TABLE_W / metrics.length;
      metrics.forEach((m, idx) => {
        const mx = MARGIN_X + idx * colStep + 14;
        if (idx > 0) {
          ctx.beginPath();
          ctx.strokeStyle = '#E2E8F0';
          ctx.moveTo(MARGIN_X + idx * colStep, boxY + 8);
          ctx.lineTo(MARGIN_X + idx * colStep, boxY + boxH - 8);
          ctx.stroke();
        }
        ctx.fillStyle = '#64748B';
        ctx.font = `500 10px ${khmerSans}`;
        ctx.fillText(m.label, mx, boxY + 15);

        ctx.fillStyle = m.accent;
        ctx.font = `700 13px ${monoFont}`;
        ctx.fillText(m.value, mx, boxY + 33);
      });
    }

    const tableY = isFirstPage ? FIRST_PAGE_TABLE_Y : NEXT_PAGE_TABLE_Y;
    const totalTableRows = pageRows.length + (isLastPage ? 1 : 0);
    const bodyHeight = totalTableRows * ROW_H;

    // Outer table frame
    ctx.save();
    drawRoundedRectPath(
      ctx,
      MARGIN_X,
      tableY,
      TABLE_W,
      HEADER_H + bodyHeight,
      8,
      8,
      8,
      8
    );
    ctx.clip();

    // Navy header background matching reference screenshot
    ctx.fillStyle = '#1D3B60';
    ctx.fillRect(MARGIN_X, tableY, TABLE_W, HEADER_H);

    // Header text + subtle vertical dividers
    let colX = MARGIN_X;
    COLUMNS.forEach((col, cIdx) => {
      if (cIdx > 0) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1;
        ctx.moveTo(colX, tableY);
        ctx.lineTo(colX, tableY + HEADER_H);
        ctx.stroke();
      }

      const pad = 8;
      const textX = col.align === 'right' ? colX + col.width - pad : colX + pad;
      ctx.textAlign = col.align;

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 10.5px ${khmerSans}`;
      ctx.fillText(fitText(ctx, col.km, col.width - pad * 2), textX, tableY + 18);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = `500 9.5px ${khmerSans}`;
      ctx.fillText(fitText(ctx, col.en, col.width - pad * 2), textX, tableY + 34);

      colX += col.width;
    });

    // Data rows
    pageRows.forEach((sale, rIdx) => {
      const rowY = tableY + HEADER_H + rIdx * ROW_H;
      ctx.fillStyle = rIdx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      ctx.fillRect(MARGIN_X, rowY, TABLE_W, ROW_H);

      // Horizontal bottom border
      ctx.beginPath();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.moveTo(MARGIN_X, rowY + ROW_H);
      ctx.lineTo(MARGIN_X + TABLE_W, rowY + ROW_H);
      ctx.stroke();

      const values = [
        sale.saleDate,
        sale.productName,
        sale.quantity.toLocaleString('en-US'),
        formatUsdPlain(sale.unitPrice),
        formatUsdPlain(sale.totalAmount),
        formatKhrNumber(sale.unitPrice, exchangeRate),
        formatKhrNumber(sale.totalAmount, exchangeRate),
        sale.customerName,
        sale.location,
        sale.category,
        sale.notes,
      ];

      let cx = MARGIN_X;
      COLUMNS.forEach((col, cIdx) => {
        if (cIdx > 0) {
          ctx.beginPath();
          ctx.strokeStyle = '#E2E8F0';
          ctx.moveTo(cx, rowY);
          ctx.lineTo(cx, rowY + ROW_H);
          ctx.stroke();
        }
        const pad = 8;
        const textX = col.align === 'right' ? cx + col.width - pad : cx + pad;
        ctx.textAlign = col.align;
        ctx.fillStyle = '#1E293B';
        ctx.font =
          col.align === 'right' || cIdx === 0
            ? `500 10.5px ${monoFont}`
            : `400 10.5px ${khmerSans}`;
        ctx.fillText(
          fitText(ctx, values[cIdx] ?? '', col.width - pad * 2),
          textX,
          rowY + 19
        );
        cx += col.width;
      });
    });

    // Totals row on last page
    if (isLastPage) {
      const rowY = tableY + HEADER_H + pageRows.length * ROW_H;
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(MARGIN_X, rowY, TABLE_W, ROW_H);

      const totalValues = [
        'សរុប / TOTAL',
        `${rowsToExport.length} orders`,
        totalUnits.toLocaleString('en-US'),
        '',
        formatUsdPlain(totalUsd),
        '',
        totalKhr.toLocaleString('en-US'),
        '',
        '',
        '',
        '',
      ];

      let cx = MARGIN_X;
      COLUMNS.forEach((col, cIdx) => {
        if (cIdx > 0) {
          ctx.beginPath();
          ctx.strokeStyle = '#CBD5E1';
          ctx.moveTo(cx, rowY);
          ctx.lineTo(cx, rowY + ROW_H);
          ctx.stroke();
        }
        const pad = 8;
        const textX = col.align === 'right' ? cx + col.width - pad : cx + pad;
        ctx.textAlign = col.align;
        ctx.fillStyle = '#1E3A8A';
        ctx.font =
          col.align === 'right'
            ? `700 10.5px ${monoFont}`
            : `700 10.5px ${khmerSans}`;
        ctx.fillText(
          fitText(ctx, totalValues[cIdx] ?? '', col.width - pad * 2),
          textX,
          rowY + 19
        );
        cx += col.width;
      });
    }

    ctx.restore();

    // Outer table border
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    drawRoundedRectPath(
      ctx,
      MARGIN_X,
      tableY,
      TABLE_W,
      HEADER_H + bodyHeight,
      8,
      8,
      8,
      8
    );
    ctx.stroke();

    // Page footer
    ctx.fillStyle = '#64748B';
    ctx.font = `500 10px ${khmerSans}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      businessName?.trim() ? `Fieldbook — ${businessName.trim()}` : 'Fieldbook — Sales Report',
      MARGIN_X,
      FOOTER_Y
    );
    ctx.textAlign = 'right';
    ctx.fillText(`Page ${pageIndex + 1} / ${totalPages}`, PAGE_W - MARGIN_X, FOOTER_Y);

    const imgData = canvas.toDataURL('image/png');
    if (pageIndex > 0) {
      pdf.addPage('a4', 'landscape');
    }
    pdf.addImage(imgData, 'PNG', 0, 0, 297, 210, undefined, 'FAST');
  });

  pdf.save(`fieldbook-sales-report-${todayIso}.pdf`);
}
