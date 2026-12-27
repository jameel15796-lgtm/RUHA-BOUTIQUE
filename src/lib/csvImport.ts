/**
 * Clean CSV parser & template generator for Bulk Product Upload.
 * Supports 5, 10, 50+ products in one upload with strict field validation.
 */

export interface CsvProductRow {
  sku: string;
  name: string;
  department: 'clothing' | 'jewellery' | 'accessories';
  division: 'everyday' | 'signature' | '';
  collectionSlug: string;
  subcategory: string;
  colorSummary: string;
  priceInr: number;
  salePriceInr: number | null;
  sizes: string[];
  stockPerSize: number;
  saleMode: 'standard' | 'custom_made' | 'wholesale' | 'enquiry_only';
  shortNote: string;
  description: string;
  published: boolean;
}

export const CSV_TEMPLATE_HEADER =
  'sku,name,department,division,collection_slug,subcategory,color_summary,price_inr,sale_price_inr,sizes,stock_per_size,sale_mode,short_note,description,published';

export const CSV_TEMPLATE_SAMPLE = [
  CSV_TEMPLATE_HEADER,
  'RB-NEW-001,Ivory Silk Embroidered Kurta Set,clothing,signature,suits,embroidered-suits,Ivory & Champagne Gold,8999,7999,XS|S|M|L|XL|XXL|3XL|4XL|5XL,5,standard,Hand-embroidered silk kurta set.,Detailed description here.,false',
  'RB-NEW-002,Banarasi Inspired Gold Saree,clothing,signature,sarees,luxury-sarees,Antique Gold,12999,,Free Size|Unstitched Blouse|Blouse M|Blouse L,3,standard,Classic woven saree.,Detailed description here.,false',
].join('\n');

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function slugifyProductName(name: string, sku: string): string {
  const base = `${name}-${sku}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return base || `product-${Date.now()}`;
}

export function parseProductsCsv(csvText: string): {
  rows: CsvProductRow[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return { rows: [], errors: ['CSV must include a header row and at least one product row.'] };
  }

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (name: string) => header.indexOf(name);
  const requiredCols = ['sku', 'name', 'department', 'collection_slug', 'price_inr'];
  const missing = requiredCols.filter((c) => idx(c) < 0);
  if (missing.length > 0) {
    return { rows: [], errors: [`Missing required CSV columns: ${missing.join(', ')}`] };
  }

  const rows: CsvProductRow[] = [];
  const errors: string[] = [];
  const seenSkus = new Set<string>();

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const get = (name: string) => (idx(name) >= 0 ? (cols[idx(name)] || '').trim() : '');
    const sku = get('sku').toUpperCase();
    const name = get('name');
    const rawDept = get('department').toLowerCase();
    const rawDiv = get('division').toLowerCase();
    const collectionSlug = get('collection_slug').toLowerCase();
    const colorSummary = get('color_summary');
    const priceInr = Number(get('price_inr'));
    const rawSale = get('sale_price_inr');
    const salePriceInr = rawSale ? Number(rawSale) : null;
    const rawMode = get('sale_mode').toLowerCase() || 'standard';
    const sizes = (get('sizes') || 'XS|S|M|L|XL|XXL|3XL|4XL|5XL')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);
    const stockPerSize = Math.max(0, Math.floor(Number(get('stock_per_size') || '0')));

    if (!sku || !name) {
      errors.push(`Row ${i + 1}: SKU and name are required.`);
      continue;
    }
    if (seenSkus.has(sku)) {
      errors.push(`Row ${i + 1}: duplicate SKU "${sku}" inside CSV.`);
      continue;
    }
    seenSkus.add(sku);
    if (!['clothing', 'jewellery', 'accessories'].includes(rawDept)) {
      errors.push(`Row ${i + 1}: invalid department "${rawDept}".`);
      continue;
    }
    if (!Number.isFinite(priceInr) || priceInr < 0) {
      errors.push(`Row ${i + 1}: invalid price_inr "${get('price_inr')}".`);
      continue;
    }
    if (salePriceInr !== null && (!Number.isFinite(salePriceInr) || salePriceInr < 0)) {
      errors.push(`Row ${i + 1}: invalid sale_price_inr "${rawSale}".`);
      continue;
    }
    if (salePriceInr !== null && salePriceInr > priceInr) {
      errors.push(`Row ${i + 1}: sale_price_inr (${salePriceInr}) cannot exceed price_inr (${priceInr}).`);
      continue;
    }
    if (!['standard', 'custom_made', 'wholesale', 'enquiry_only'].includes(rawMode)) {
      errors.push(`Row ${i + 1}: invalid sale_mode "${rawMode}".`);
      continue;
    }

    rows.push({
      sku,
      name,
      department: rawDept as CsvProductRow['department'],
      division: rawDiv === 'everyday' || rawDiv === 'signature' ? rawDiv : '',
      collectionSlug,
      subcategory: get('subcategory') || collectionSlug,
      colorSummary,
      priceInr,
      salePriceInr,
      sizes,
      stockPerSize,
      saleMode: rawMode as CsvProductRow['saleMode'],
      shortNote: get('short_note'),
      description: get('description'),
      published: get('published').toLowerCase() === 'true',
    });
  }

  return { rows, errors };
}

export function downloadCsvTemplate(): void {
  const blob = new Blob([CSV_TEMPLATE_SAMPLE], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ruha-boutique-products-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}
