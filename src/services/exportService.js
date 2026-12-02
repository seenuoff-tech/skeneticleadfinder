import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const EXPORT_COLUMNS = [
  { key: 'businessName', label: 'Business Name', defaultSelected: true },
  { key: 'category', label: 'Category', defaultSelected: true },
  { key: 'phone', label: 'Phone Number', defaultSelected: true },
  { key: 'address', label: 'Address', defaultSelected: true },
  { key: 'websiteStatus', label: 'Website Availability', defaultSelected: true },
  { key: 'websiteUrl', label: 'Website URL', defaultSelected: true },
  { key: 'rating', label: 'Google Rating', defaultSelected: true },
  { key: 'totalReviews', label: 'Total Reviews', defaultSelected: true },
  { key: 'leadStatus', label: 'Lead Status', defaultSelected: true },
  { key: 'notes', label: 'Notes', defaultSelected: false },
  { key: 'googleMapsUri', label: 'Google Maps Link', defaultSelected: true }
];

function getCellValue(row, key) {
  switch (key) {
    case 'websiteStatus':
      return row.hasWebsite ? 'With Website' : 'No Website Listed';
    case 'websiteUrl':
      return row.websiteUrl || 'Not Listed';
    case 'rating':
      return row.rating !== null && row.rating !== undefined ? String(row.rating) : 'N/A';
    case 'totalReviews':
      return row.totalReviews !== undefined ? String(row.totalReviews) : '0';
    case 'leadStatus':
      return row.leadStatus || 'Unsaved';
    case 'phone':
      return row.phone || 'Not Available';
    case 'address':
      return row.address || 'Not Available';
    case 'notes':
      return row.notes || '';
    case 'googleMapsUri':
      return row.googleMapsUri || '';
    default:
      return row[key] ?? '';
  }
}

function formatDateSlug() {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportToCsv(rows, selectedKeys, datasetLabel = 'leads') {
  const columns = EXPORT_COLUMNS.filter((c) => selectedKeys.includes(c.key));
  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = columns.map((c) => escapeCsv(c.label)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((c) => escapeCsv(getCellValue(row, c.key))).join(',')
  );

  const csvContent = [headerLine, ...dataLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `skenetic-${datasetLabel}-${formatDateSlug()}.csv`);
}

export function exportToExcel(rows, selectedKeys, datasetLabel = 'leads') {
  const columns = EXPORT_COLUMNS.filter((c) => selectedKeys.includes(c.key));
  const formattedRows = rows.map((row) => {
    const record = {};
    for (const col of columns) {
      record[col.label] = getCellValue(row, col.key);
    }
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(formattedRows);
  worksheet['!cols'] = columns.map((col) => {
    const maxLen = Math.max(
      col.label.length,
      ...formattedRows.map((r) => String(r[col.label] || '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 3, 14), 48) };
  });

  const withoutWebsite = rows.filter((r) => !r.hasWebsite).length;
  const withWebsite = rows.filter((r) => r.hasWebsite).length;
  const summaryRows = [
    { Metric: 'Report Source', Value: 'Skenetic Digital Lead Finder' },
    { Metric: 'Generated On', Value: new Date().toLocaleString() },
    { Metric: 'Total Exported Records', Value: rows.length },
    { Metric: 'No Website Listed (Opportunities)', Value: withoutWebsite },
    { Metric: 'With Website', Value: withWebsite },
    { Metric: 'Attribution', Value: 'Business listings include Google Places API (New) & Sample Workspace data where marked.' }
  ];
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 34 }, { wch: 64 }];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Business Leads');
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  triggerDownload(blob, `skenetic-${datasetLabel}-${formatDateSlug()}.xlsx`);
}

export function exportToPdf(rows, selectedKeys, datasetLabel = 'leads') {
  const columns = EXPORT_COLUMNS.filter((c) => selectedKeys.includes(c.key));
  const doc = new jsPDF({
    orientation: columns.length > 4 ? 'landscape' : 'portrait',
    unit: 'pt',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Skenetic Digital Navy Header Banner
  doc.setFillColor(9, 33, 67);
  doc.rect(0, 0, pageWidth, 68, 'F');

  // Gold accent bar
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 68, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Skenetic Digital Lead Finder', 36, 30);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(212, 175, 55);
  const withoutWebsite = rows.filter((r) => !r.hasWebsite).length;
  doc.text(
    `Lead Prospect Report · ${rows.length} Businesses (${withoutWebsite} No Website Listed) · ${new Date().toLocaleDateString()}`,
    36,
    50
  );

  // Relative column weights so long URLs don't squash other columns
  const WEIGHTS = {
    businessName: 3, category: 2, phone: 2.2, address: 4, websiteStatus: 2,
    websiteUrl: 3, rating: 1.2, totalReviews: 1.3, leadStatus: 1.6, notes: 3, googleMapsUri: 1.6
  };
  const usableWidth = pageWidth - 72;
  const totalWeight = columns.reduce((s, c) => s + (WEIGHTS[c.key] || 2), 0);
  const columnStyles = {};
  columns.forEach((c, i) => {
    columnStyles[i] = { cellWidth: (usableWidth * (WEIGHTS[c.key] || 2)) / totalWeight };
  });
  const mapsIdx = columns.findIndex((c) => c.key === 'googleMapsUri');
  const urlIdx = columns.findIndex((c) => c.key === 'websiteUrl');

  const head = [columns.map((c) => c.label)];
  const body = rows.map((row) =>
    columns.map((c) => {
      if (c.key === 'googleMapsUri') return row.googleMapsUri ? 'Open Map' : '';
      if (c.key === 'websiteUrl' && row.websiteUrl) {
        return row.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      }
      return getCellValue(row, c.key);
    })
  );

  autoTable(doc, {
    startY: 88,
    head,
    body,
    tableWidth: usableWidth,
    columnStyles,
    didDrawCell: (data) => {
      if (data.section !== 'body') return;
      const row = rows[data.row.index];
      let url = null;
      if (data.column.index === mapsIdx) url = row?.googleMapsUri;
      if (data.column.index === urlIdx) url = row?.websiteUrl;
      if (url) {
        doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url });
      }
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 5,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [9, 33, 67],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      overflow: 'linebreak'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    margin: { left: 36, right: 36, bottom: 42 },
    didDrawPage: (data) => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        'Skenetic Digital Internal Lead Generation · Business listing attribution: Powered by Google Places API (New)',
        36,
        pageHeight - 20
      );
      doc.text(
        `Page ${data.pageNumber}`,
        pageWidth - 68,
        pageHeight - 20
      );
    }
  });

  doc.save(`skenetic-${datasetLabel}-${formatDateSlug()}.pdf`);
}
