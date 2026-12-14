import { SITE_CONFIG } from '../config/siteConfig';
import type { Property } from '../types';

function sanitizePdfText(input: string): string {
  // PDF Type1 Helvetica supports standard printable ASCII cleanly
  return input
    .replace(/₹/g, 'INR ')
    .replace(/[–—]/g, '-')
    .replace(/[•·]/g, '*')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars = 78): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildPropertyPdfBytes(property: Property): Uint8Array {
  const rawSections: string[] = [
    `${SITE_CONFIG.brandName.toUpperCase()} - PROPERTY BROCHURE SUMMARY`,
    `${SITE_CONFIG.tagline}`,
    '------------------------------------------------------------------------------',
    `Property Name: ${property.name}`,
    `Developer: ${property.developerName}`,
    `Location: ${property.location} (${property.city})`,
    `Stage: ${property.categoryLabel} | ${property.possessionStatus}`,
    `Configuration: ${property.propertyType}`,
    `Target Group Price*: ${property.startingPriceLabel} (List Reference: ${property.developerListPriceLabel})`,
    `Active Group Size: ${property.currentInterestedBuyers} / ${property.groupSizeMax} Buyers (${property.groupSizeMin}-${property.groupSizeMax} Cohort)`,
    `Group Benefit*: ${property.groupBenefitSummary}`,
    `Cashback Terms*: ${property.cashbackBenefit}`,
    '',
    'PROJECT OVERVIEW:',
    ...wrapLines(property.overview, 78),
    '',
    'ILLUSTRATIVE FLOOR PLANS:',
    ...property.floorPlans.map(
      (fp) =>
        `* ${fp.label} - ${fp.areaSqFt} sq.ft. | ${fp.illustrativePrice} (${fp.bedrooms} Bed, ${fp.bathrooms} Bath)`
    ),
    '',
    'MASTER PLAN CHECKS & VERIFICATION:',
    ...property.masterPlanNotes.flatMap((note) => wrapLines(`* ${note}`, 76)),
    '',
    'PLANNED AMENITIES:',
    ...wrapLines(property.amenities.join(', '), 78),
    '',
    'RERA & COMPLIANCE NOTICE:',
    ...wrapLines(property.reraNote, 78),
    '',
    'CONTACT & ADVISORY DESK:',
    `Email: ${SITE_CONFIG.contact.email}`,
    ...wrapLines(`Office: ${SITE_CONFIG.contact.address}`, 78),
  ];

  const lines = rawSections.slice(0, 44);
  const streamLines: string[] = [
    'BT',
    '/F1 11 Tf',
    '48 765 Td',
    '15 TL',
  ];

  lines.forEach((line, idx) => {
    const safe = sanitizePdfText(line);
    if (idx === 0) {
      streamLines.push('/F2 13 Tf');
      streamLines.push(`(${safe}) Tj`);
      streamLines.push('T*');
      streamLines.push('/F1 10 Tf');
    } else {
      streamLines.push(`(${safe}) Tj`);
      streamLines.push('T*');
    }
  });
  streamLines.push('ET');

  const contentStream = streamLines.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}

export function getPropertyBrochureFilename(property: Property): string {
  return `${property.slug}-brochure.pdf`;
}

export function getPropertyPdfDisplayName(property: Property): string {
  return `${property.name} (${getPropertyBrochureFilename(property)})`;
}

export function downloadPropertyBrochurePdf(property: Property): string {
  const filename = getPropertyBrochureFilename(property);
  const bytes = buildPropertyPdfBytes(property);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
