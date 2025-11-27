import TurndownService from 'turndown';
import fs from 'fs';
import path from 'path';
import { storage } from './storage';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  emDelimiter: '*',
  strongDelimiter: '**',
  linkStyle: 'inlined',
});

// Gestion des divs placeholders pour vidéos
turndownService.addRule('resizableVideoPlaceholder', {
  filter: function (node: any) {
    return node.nodeName === 'DIV' && node.getAttribute('data-type') === 'resizableVideo';
  },
  replacement: function (content, node: any) {
    const src = node.getAttribute('data-src');
    if (!src) return '';
    
    const filename = path.basename(src);
    
    // Les placeholders retournent toujours des liens simples
    return `\n\n[🎬 ${filename}](attachments/${filename})\n\n`;
  }
});

// Configuration pour gérer les vidéos et PDFs personnalisés de TipTap
turndownService.addRule('video', {
  filter: 'video',
  replacement: function (content, node: any) {
    const src = node.getAttribute('src');
    if (!src) return '';
    
    const showPreview = node.getAttribute('data-show-preview') !== 'false';
    const filename = path.basename(src);
    
    // Si showPreview=false, retourner un lien simple
    if (!showPreview) {
      return `\n\n[🎬 ${filename}](attachments/${filename})\n\n`;
    }
    
    const width = node.getAttribute('width') || node.style.width;
    const height = node.getAttribute('height') || node.style.height;
    
    // Construction du markdown avec dimensions si présentes
    let markdown = `![Video](attachments/${filename})`;
    
    // Obsidian supporte la syntaxe `![alt|widthxheight](path)` pour les dimensions
    if (width || height) {
      const w = width ? parseInt(width) || width : '';
      const h = height ? parseInt(height) || height : '';
      
      if (w && h) {
        markdown = `![Video|${w}x${h}](attachments/${filename})`;
      } else if (w) {
        markdown = `![Video|${w}](attachments/${filename})`;
      }
    }
    
    return `\n\n${markdown}\n\n`;
  }
});

turndownService.addRule('resizablePDF', {
  filter: function (node: any) {
    return node.nodeName === 'DIV' && node.getAttribute('data-type') === 'resizablePDF';
  },
  replacement: function (content, node: any) {
    const src = node.getAttribute('data-src');
    const filename = node.getAttribute('data-filename') || 'document.pdf';
    const showPreview = node.getAttribute('data-show-preview') !== 'false';
    const width = node.getAttribute('data-width');
    const height = node.getAttribute('data-height');
    if (!src) return '';
    const attachmentName = path.basename(src);
    
    // Si showPreview=false, retourner juste un lien simple sans dimensions
    if (!showPreview) {
      return `\n\n[📄 ${filename}](attachments/${attachmentName})\n\n`;
    }
    
    if (width && height) {
      return `\n\n[📄 ${filename}|${width}x${height}](attachments/${attachmentName})\n\n`;
    }
    return `\n\n[📄 ${filename}](attachments/${attachmentName})\n\n`;
  }
});

// Gestion des divs placeholders pour images
turndownService.addRule('resizableImagePlaceholder', {
  filter: function (node: any) {
    return node.nodeName === 'DIV' && node.getAttribute('data-type') === 'resizableImage';
  },
  replacement: function (content, node: any) {
    const src = node.getAttribute('data-src');
    const alt = node.getAttribute('data-alt') || 'Image';
    if (!src) return '';
    
    let imagePath: string;
    if (src.startsWith('/attached_assets/') || src.startsWith('/uploads/')) {
      const filename = path.basename(src);
      imagePath = `attachments/${filename}`;
    } else {
      imagePath = src;
    }
    
    // Les placeholders retournent toujours des liens simples
    return `\n\n[📷 ${alt}](${imagePath})\n\n`;
  }
});

// Gestion des images avec chemins relatifs et dimensions
turndownService.addRule('images', {
  filter: 'img',
  replacement: function (content, node: any) {
    const src = node.getAttribute('src');
    const alt = node.getAttribute('alt') || 'Image';
    const showPreview = node.getAttribute('data-show-preview') !== 'false';
    const width = node.getAttribute('width') || node.style.width;
    const height = node.getAttribute('height') || node.style.height;
    
    if (!src) return '';
    
    // Si c'est un chemin local, le convertir en relatif
    let imagePath: string;
    if (src.startsWith('/attached_assets/') || src.startsWith('/uploads/')) {
      const filename = path.basename(src);
      imagePath = `attachments/${filename}`;
    } else {
      imagePath = src;
    }
    
    // Si showPreview=false, retourner un lien simple
    if (!showPreview) {
      return `\n\n[📷 ${alt}](${imagePath})\n\n`;
    }
    
    // Construction du markdown avec dimensions si présentes
    let markdown = `![${alt}](${imagePath})`;
    
    // Obsidian supporte la syntaxe `![alt|widthxheight](path)` pour les dimensions
    if (width || height) {
      const w = width ? parseInt(width) || width : '';
      const h = height ? parseInt(height) || height : '';
      
      if (w && h) {
        markdown = `![${alt}|${w}x${h}](${imagePath})`;
      } else if (w) {
        markdown = `![${alt}|${w}](${imagePath})`;
      }
    }
    
    return markdown;
  }
});

interface ExportOptions {
  includeArchived?: boolean;
  vaultPath?: string;
  noteIds?: string[];
}

export async function exportToObsidian(options: ExportOptions = {}): Promise<{
  success: boolean;
  notesExported: number;
  filescopied: number;
  vaultPath: string;
  errors: string[];
}> {
  const vaultPath = options.vaultPath || path.join(process.cwd(), 'obsidian-vault');
  const attachmentsPath = path.join(vaultPath, 'attachments');
  const errors: string[] = [];
  let notesExported = 0;
  let filesCopied = 0;

  try {
    // S'assurer que les dossiers existent
    if (!fs.existsSync(vaultPath)) {
      fs.mkdirSync(vaultPath, { recursive: true });
    }
    if (!fs.existsSync(attachmentsPath)) {
      fs.mkdirSync(attachmentsPath, { recursive: true });
    }

    // Récupérer toutes les notes
    let notes = await storage.getNotes(options.includeArchived || false);
    
    // Filtrer par noteIds si fourni
    if (options.noteIds && options.noteIds.length > 0) {
      notes = notes.filter(note => options.noteIds!.includes(note.id));
    }
    
    // Récupérer les catégories et sous-catégories pour le frontmatter
    const categories = await storage.getCategories();
    const categoryMap = new Map(categories.map(c => [c.id, c]));
    
    const subcategories = await storage.getSubcategories();
    const subcategoryMap = new Map(subcategories.map(s => [s.id, s]));

    // Fichiers médias à copier
    const mediaToCopy: string[] = [];

    for (const note of notes) {
      try {
        // Convertir HTML en Markdown
        const markdown = turndownService.turndown(note.content || '');

        // Extraire les fichiers médias du contenu HTML
        const mediaRegex = /\/attached_assets\/([^"'\s)]+)/g;
        let match;
        while ((match = mediaRegex.exec(note.content || '')) !== null) {
          if (!mediaToCopy.includes(match[1])) {
            mediaToCopy.push(match[1]);
          }
        }

        // Créer les tags depuis categoryId et subcategoryId
        const tags: string[] = [];
        if (note.categoryId) {
          const cat = categoryMap.get(note.categoryId);
          if (cat) tags.push(cat.name);
        }
        if (note.subcategoryId) {
          const subcat = subcategoryMap.get(note.subcategoryId);
          if (subcat) tags.push(subcat.name);
        }

        const frontmatter = [
          '---',
          `title: "${note.title || 'Sans titre'}"`,
          `id: "${note.id}"`,
          `created: ${note.createdAt ? new Date(note.createdAt).toISOString() : new Date().toISOString()}`,
          `updated: ${note.updatedAt ? new Date(note.updatedAt).toISOString() : new Date().toISOString()}`,
          tags.length > 0 ? `tags: [${tags.map(t => `"${t}"`).join(', ')}]` : '',
          note.isFavorite ? `favorite: true` : '',
          note.archivedAt ? `archived: true` : '',
          '---',
          ''
        ].filter(line => line !== '').join('\n');

        // Créer le contenu complet
        const fullContent = `${frontmatter}\n# ${note.title || 'Sans titre'}\n\n${markdown}`;

        // Utiliser l'ID de la note comme nom de fichier - garantie d'unicité absolue
        // C'est la solution la plus robuste car l'ID est unique dans la base de données
        const filename = `${note.id}.md`;
        const filePath = path.join(vaultPath, filename);

        // Écrire le fichier
        fs.writeFileSync(filePath, fullContent, 'utf-8');
        notesExported++;

      } catch (error: any) {
        errors.push(`Erreur lors de l'export de la note "${note.title}": ${error.message}`);
      }
    }

    // Copier tous les fichiers médias
    const assetsDir = path.join(process.cwd(), 'attached_assets');
    for (let i = 0; i < mediaToCopy.length; i++) {
      const filename = mediaToCopy[i];
      try {
        const sourcePath = path.join(assetsDir, filename);
        const destPath = path.join(attachmentsPath, filename);

        if (fs.existsSync(sourcePath)) {
          fs.copyFileSync(sourcePath, destPath);
          filesCopied++;
        }
      } catch (error: any) {
        errors.push(`Erreur lors de la copie de ${filename}: ${error.message}`);
      }
    }

    // Créer un fichier .obsidian/app.json pour la configuration du vault
    const obsidianConfigDir = path.join(vaultPath, '.obsidian');
    if (!fs.existsSync(obsidianConfigDir)) {
      fs.mkdirSync(obsidianConfigDir, { recursive: true });
    }

    const appConfig = {
      attachmentFolderPath: "attachments",
      useMarkdownLinks: true,
      newLinkFormat: "relative"
    };

    fs.writeFileSync(
      path.join(obsidianConfigDir, 'app.json'),
      JSON.stringify(appConfig, null, 2),
      'utf-8'
    );

    return {
      success: true,
      notesExported,
      filescopied: filesCopied,
      vaultPath,
      errors
    };

  } catch (error: any) {
    errors.push(`Erreur globale: ${error.message}`);
    return {
      success: false,
      notesExported,
      filescopied: filesCopied,
      vaultPath,
      errors
    };
  }
}
