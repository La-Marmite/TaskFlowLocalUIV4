import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import TurndownService from 'turndown';
import { storage } from './storage';
import type { Response } from 'express';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

// Helper function to sanitize note title for use as filename
function sanitizeFilename(title: string): string {
  return title
    .replace(/[<>:"/\\|?*]/g, '_')  // Replace invalid filename characters
    .replace(/\s+/g, '_')            // Replace spaces with underscores
    .replace(/_{2,}/g, '_')          // Replace multiple underscores with single
    .replace(/^_+|_+$/g, '')         // Trim underscores from start/end
    .substring(0, 100)                // Limit length
    || 'note';                        // Default if empty
}

turndownService.addRule('preserveLineBreaks', {
  filter: 'br',
  replacement: () => '  \n'
});

turndownService.addRule('images', {
  filter: 'img',
  replacement: (content, node) => {
    const alt = (node as HTMLImageElement).alt || 'image';
    const src = (node as HTMLImageElement).src || '';
    
    const imagePath = src.replace(/^.*\/attached_assets\//, 'attachments/');
    return `![${alt}](${imagePath})`;
  }
});

turndownService.addRule('videos', {
  filter: 'video',
  replacement: (content, node) => {
    const videoElem = node as HTMLVideoElement;
    const source = videoElem.querySelector('source');
    const src = source?.src || videoElem.src || '';
    const alt = videoElem.title || 'video';
    
    const videoPath = src.replace(/^.*\/attached_assets\//, 'attachments/');
    return `\n\n[🎥 ${alt}](${videoPath})\n\n`;
  }
});

turndownService.addRule('pdfs', {
  filter: (node) => {
    return node.nodeName === 'OBJECT' && (node as HTMLObjectElement).type === 'application/pdf';
  },
  replacement: (content, node) => {
    const data = (node as HTMLObjectElement).data || '';
    const alt = (node as HTMLObjectElement).title || 'PDF';
    
    const pdfPath = data.replace(/^.*\/attached_assets\//, 'attachments/');
    return `\n\n[📄 ${alt}](${pdfPath})\n\n`;
  }
});

interface LocalExportOptions {
  noteIds?: string[];
  includeArchived?: boolean;
  format: 'md' | 'zip';
}

export async function exportLocal(
  options: LocalExportOptions,
  res: Response
): Promise<void> {
  try {
    let notes = await storage.getNotes(options.includeArchived || false);
    
    if (options.noteIds && options.noteIds.length > 0) {
      notes = notes.filter(note => options.noteIds!.includes(note.id));
    }

    if (notes.length === 0) {
      res.status(400).json({ error: 'Aucune note à exporter' });
      return;
    }

    const categories = await storage.getCategories();
    const categoryMap = new Map(categories.map(c => [c.id, c]));
    
    const subcategories = await storage.getSubcategories();
    const subcategoryMap = new Map(subcategories.map(s => [s.id, s]));

    const mediaToCopy: string[] = [];

    if (options.format === 'md') {
      exportAsSingleMarkdown(notes, categoryMap, subcategoryMap, res);
    } else if (options.format === 'zip') {
      await exportAsZip(notes, categoryMap, subcategoryMap, mediaToCopy, res);
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'export' });
  }
}

async function exportAsSingleMarkdown(
  notes: any[],
  categoryMap: Map<string, any>,
  subcategoryMap: Map<string, any>,
  res: Response
): Promise<void> {
  let markdownContent = '# Mes Notes\n\n';
  markdownContent += `*Exporté le ${new Date().toLocaleString('fr-FR')}*\n\n`;
  markdownContent += `**${notes.length} note(s)**\n\n---\n\n`;

  for (const note of notes) {
    const markdown = turndownService.turndown(note.content || '');
    
    markdownContent += `## ${note.title || 'Sans titre'}\n\n`;
    
    const tags: string[] = [];
    if (note.categoryId) {
      const cat = categoryMap.get(note.categoryId);
      if (cat) tags.push(cat.name);
    }
    if (note.subcategoryId) {
      const subcat = subcategoryMap.get(note.subcategoryId);
      if (subcat) tags.push(subcat.name);
    }
    
    if (tags.length > 0) {
      markdownContent += `*Tags: ${tags.join(', ')}*\n\n`;
    }
    
    if (note.isFavorite) {
      markdownContent += `⭐ **Favori**\n\n`;
    }
    
    markdownContent += markdown + '\n\n';
    markdownContent += `*Créé: ${new Date(note.createdAt).toLocaleString('fr-FR')}*\n`;
    markdownContent += `*Modifié: ${new Date(note.updatedAt).toLocaleString('fr-FR')}*\n\n`;
    markdownContent += '---\n\n';
  }

  // Use note title as filename if exporting a single note
  const filename = notes.length === 1 
    ? `${sanitizeFilename(notes[0].title || 'Sans_titre')}.md`
    : `notes_${Date.now()}.md`;
  
  res.setHeader('Content-Type', 'text/markdown');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(markdownContent);
}

async function exportAsZip(
  notes: any[],
  categoryMap: Map<string, any>,
  subcategoryMap: Map<string, any>,
  mediaToCopy: string[],
  res: Response
): Promise<void> {
  const archive = archiver('zip', { zlib: { level: 9 } });
  
  // Use note title as filename if exporting a single note
  const filename = notes.length === 1 
    ? `${sanitizeFilename(notes[0].title || 'Sans_titre')}.zip`
    : `notes_${Date.now()}.zip`;
  
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  
  archive.pipe(res);

  let markdownContent = '# Mes Notes\n\n';
  markdownContent += `*Exporté le ${new Date().toLocaleString('fr-FR')}*\n\n`;
  markdownContent += `**${notes.length} note(s)**\n\n---\n\n`;

  for (const note of notes) {
    const markdown = turndownService.turndown(note.content || '');
    
    const mediaRegex = /\/attached_assets\/([^"'\s)]+)/g;
    let match;
    while ((match = mediaRegex.exec(note.content || '')) !== null) {
      if (!mediaToCopy.includes(match[1])) {
        mediaToCopy.push(match[1]);
      }
    }
    
    markdownContent += `## ${note.title || 'Sans titre'}\n\n`;
    
    const tags: string[] = [];
    if (note.categoryId) {
      const cat = categoryMap.get(note.categoryId);
      if (cat) tags.push(cat.name);
    }
    if (note.subcategoryId) {
      const subcat = subcategoryMap.get(note.subcategoryId);
      if (subcat) tags.push(subcat.name);
    }
    
    if (tags.length > 0) {
      markdownContent += `*Tags: ${tags.join(', ')}*\n\n`;
    }
    
    if (note.isFavorite) {
      markdownContent += `⭐ **Favori**\n\n`;
    }
    
    markdownContent += markdown + '\n\n';
    markdownContent += `*Créé: ${new Date(note.createdAt).toLocaleString('fr-FR')}*\n`;
    markdownContent += `*Modifié: ${new Date(note.updatedAt).toLocaleString('fr-FR')}*\n\n`;
    markdownContent += '---\n\n';
  }

  archive.append(markdownContent, { name: 'notes.md' });

  for (const mediaFile of mediaToCopy) {
    const fullPath = path.join(process.cwd(), 'attached_assets', mediaFile);
    if (fs.existsSync(fullPath)) {
      archive.file(fullPath, { name: `attachments/${mediaFile}` });
    }
  }

  return new Promise((resolve, reject) => {
    archive.on('error', reject);
    archive.on('finish', resolve);
    archive.finalize();
  });
}
