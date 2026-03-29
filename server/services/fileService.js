import ExcelJS from 'exceljs';
import { Document, Paragraph, Table, TableRow, TableCell, TextRun, Packer, WidthType } from 'docx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DOWNLOADS_DIR = path.join(__dirname, '../public/downloads');

// Ensure downloads directory exists
if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

export const generateExcelReport = async (type, data) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(`${type} Report`);

  if (type === 'inventory') {
    worksheet.columns = [
      { header: 'SKU', key: 'sku', width: 15 },
      { header: 'Name', key: 'name', width: 30 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Price (Rs.)', key: 'price', width: 15 },
      { header: 'Stock', key: 'stock', width: 10 },
      { header: 'Unit', key: 'unit', width: 10 }
    ];
    worksheet.addRows(data);
  } else if (type === 'customers') {
    worksheet.columns = [
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Visits', key: 'visits', width: 10 },
      { header: 'Total Spent (Rs.)', key: 'totalSpent', width: 20 }
    ];
    worksheet.addRows(data);
  }

  // Style Header Row
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' } // Blue-600
  };

  const fileName = `${type}_report_${Date.now()}.xlsx`;
  const filePath = path.join(DOWNLOADS_DIR, fileName);
  await workbook.xlsx.writeFile(filePath);

  return `/downloads/${fileName}`;
};

export const generateWordReport = async (type, data) => {
  let headers, rows;

  if (type === 'inventory') {
    headers = ['SKU', 'Name', 'Category', 'Price', 'Stock'];
    rows = data.map(item => [
      item.sku || 'N/A', 
      item.name || 'N/A', 
      item.category || 'N/A', 
      `Rs. ${item.price}`, 
      String(item.stock)
    ]);
  } else if (type === 'customers') {
    headers = ['Name', 'Phone', 'Status', 'Visits', 'Spent'];
    rows = data.map(item => [
      item.name || 'N/A', 
      item.phone || 'N/A', 
      item.status || 'N/A', 
      String(item.visits), 
      `Rs. ${item.totalSpent}`
    ]);
  }

  const tableRows = [
    // Header Row
    new TableRow({
      children: headers.map(header => new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: header, bold: true })] })],
        shading: { fill: "D9E2F3" }
      }))
    }),
    // Data Rows
    ...rows.map(row => new TableRow({
      children: row.map(cellText => new TableCell({
        children: [new Paragraph({ text: cellText })]
      }))
    }))
  ];

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          children: [
            new TextRun({ text: `Grocory AI - ${type.toUpperCase()} Report`, bold: true, size: 32 })
          ],
          spacing: { after: 400 }
        }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: tableRows
        })
      ]
    }]
  });

  const buffer = await Packer.toBuffer(doc);
  const fileName = `${type}_report_${Date.now()}.docx`;
  const filePath = path.join(DOWNLOADS_DIR, fileName);
  fs.writeFileSync(filePath, buffer);

  return `/downloads/${fileName}`;
};
