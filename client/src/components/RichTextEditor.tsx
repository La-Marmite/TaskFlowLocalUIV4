import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import { TextStyle } from '@tiptap/extension-text-style';
import { Extension, Node } from '@tiptap/core';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import TiptapImage from '@tiptap/extension-image';
import { Color } from '@tiptap/extension-color';
import { Bold, Italic, List, ListOrdered, Quote, Undo, Redo, Link as LinkIcon, Clock, X, Type, UnderlineIcon, Highlighter, Image as ImageIcon, Video as VideoIcon, FileText, MoreVertical } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useEffect, useRef, useState } from 'react';

const FontSize = Extension.create({
  name: 'fontSize',

  addOptions() {
    return {
      types: ['textStyle'],
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize.replace(/['"]+/g, ''),
            renderHTML: attributes => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize: (fontSize: string) => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize }).run();
      },
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run();
      },
    };
  },
});

const ResizableImage = TiptapImage.extend({
  name: 'resizableImage',
  
  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
        default: null,
      },
      title: {
        default: null,
      },
      width: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const width = element.getAttribute('width') || element.style.width;
          // Convertir les chaînes numériques en nombres pour cohérence
          return width && /^\d+$/.test(width) ? parseInt(width, 10) : width;
        },
        renderHTML: (attributes: any) => {
          if (!attributes.width) {
            return {};
          }
          // Ajouter "px" pour les nombres et chaînes numériques
          const width = attributes.width;
          const widthWithUnit = typeof width === 'number' || /^\d+$/.test(width) ? `${width}px` : width;
          return { width: width.toString(), style: `width: ${widthWithUnit}` };
        },
      },
      height: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const height = element.getAttribute('height') || element.style.height;
          // Convertir les chaînes numériques en nombres pour cohérence
          return height && /^\d+$/.test(height) ? parseInt(height, 10) : height;
        },
        renderHTML: (attributes: any) => {
          if (!attributes.height) {
            return {};
          }
          // Ajouter "px" pour les nombres et chaînes numériques
          const height = attributes.height;
          const heightWithUnit = typeof height === 'number' || /^\d+$/.test(height) ? `${height}px` : height;
          return { height: height.toString(), style: `height: ${heightWithUnit}` };
        },
      },
      showPreview: {
        default: true,
        parseHTML: (element: HTMLElement) => {
          const show = element.getAttribute('data-show-preview');
          return show !== 'false';
        },
        renderHTML: (attributes: any) => {
          return { 'data-show-preview': String(attributes.showPreview !== false) };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'img[src]',
      },
      {
        tag: 'div[data-type="resizableImage"]',
        getAttrs: (element: HTMLElement) => ({
          src: element.getAttribute('data-src'),
          alt: element.getAttribute('data-alt'),
          width: element.getAttribute('data-width') || null,
          height: element.getAttribute('data-height') || null,
          showPreview: element.getAttribute('data-show-preview') !== 'false',
        }),
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const showPreview = HTMLAttributes['data-show-preview'] !== 'false';
    const src = HTMLAttributes.src || '';
    const alt = HTMLAttributes.alt || '';
    const width = HTMLAttributes.width;
    const height = HTMLAttributes.height;

    if (showPreview) {
      // Mode preview : rendu img complet
      const attrs: any = { src, alt };
      if (width) attrs.width = width.toString();
      if (height) attrs.height = height.toString();
      if (HTMLAttributes['data-show-preview']) {
        attrs['data-show-preview'] = HTMLAttributes['data-show-preview'];
      }
      return ['img', attrs];
    } else {
      // Mode placeholder : rendu div sans lien
      return [
        'div',
        {
          'data-type': 'resizableImage',
          'data-src': src,
          'data-alt': alt,
          'data-width': width || '',
          'data-height': height || '',
          'data-show-preview': 'false',
          class: 'border rounded p-4 bg-muted/30 my-2'
        },
        [
          'div',
          {
            class: 'flex items-center gap-2'
          },
          [
            'svg',
            {
              xmlns: 'http://www.w3.org/2000/svg',
              width: '20',
              height: '20',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2',
            },
            ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }],
            ['circle', { cx: '8.5', cy: '8.5', r: '1.5' }],
            ['polyline', { points: '21 15 16 10 5 21' }]
          ],
          `📷 ${alt || 'Image'}`
        ]
      ];
    }
  },

  addCommands() {
    return {
      setImage: (options: { src: string; alt?: string; title?: string; width?: string | number; height?: string | number }) => ({ commands }: any) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        });
      },
      setImageSize: (options: { width?: string | number; height?: string | number }) => ({ commands }: any) => {
        return commands.updateAttributes(this.name, options);
      },
    } as any;
  },

  addNodeView() {
    return ({ node, getPos, editor }: any) => {
      const container = document.createElement('div');
      container.className = 'image-wrapper-resizable';
      container.style.position = 'relative';
      container.style.display = 'inline-block';
      container.style.maxWidth = '100%';
      container.style.margin = '8px 0';

      const showPreview = node.attrs.showPreview !== false;

      // Menu wrapper
      const menuWrapper = document.createElement('div');
      menuWrapper.className = 'absolute bottom-1 left-2 z-20';
      menuWrapper.style.position = 'relative';

      // Bouton menu trois points
      const menuBtn = document.createElement('button');
      menuBtn.className = 'w-8 h-8 flex items-center justify-center bg-background/80 border rounded hover:bg-muted opacity-70 hover:opacity-100 transition-opacity';
      menuBtn.innerHTML = showPreview ? '⋮' : '⋯';
      menuBtn.style.fontSize = '20px';
      menuBtn.style.fontWeight = 'bold';
      
      // Menu déroulant
      const dropdown = document.createElement('div');
      dropdown.className = 'hidden absolute bottom-full left-0 mb-1 bg-background border rounded shadow-lg min-w-[120px] z-30';
      dropdown.style.display = 'none';
      
      const createMenuItem = (text: string, onClick: () => void) => {
        const item = document.createElement('button');
        item.className = 'w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors';
        item.textContent = text;
        item.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
          dropdown.style.display = 'none';
        };
        return item;
      };

      // Option Télécharger
      const downloadItem = createMenuItem('Télécharger', () => {
        const link = document.createElement('a');
        link.href = node.attrs.src || '';
        link.download = node.attrs.alt || 'image';
        link.click();
      });

      // Option Preview
      const previewItem = createMenuItem('Preview', () => {
        if (typeof getPos === 'function') {
          const pos = getPos();
          editor.chain()
            .focus()
            .setNodeSelection(pos)
            .updateAttributes('resizableImage', {
              showPreview: !showPreview,
            })
            .run();
          menuBtn.innerHTML = showPreview ? '⋯' : '⋮';
        }
      });

      // Option Ouvrir
      const openItem = createMenuItem('Ouvrir', () => {
        window.open(node.attrs.src || '', '_blank');
      });

      dropdown.appendChild(downloadItem);
      dropdown.appendChild(previewItem);
      dropdown.appendChild(openItem);

      menuBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
      };

      // Fermer le menu si on clique ailleurs
      document.addEventListener('click', (e) => {
        if (!menuWrapper.contains(e.target as HTMLElement)) {
          dropdown.style.display = 'none';
        }
      });

      menuWrapper.appendChild(menuBtn);
      menuWrapper.appendChild(dropdown);

      if (showPreview) {
        // Mode preview : afficher l'image avec redimensionnement
        const img = document.createElement('img');
        img.src = node.attrs.src || '';
        img.alt = node.attrs.alt || '';
        img.title = node.attrs.title || '';
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.style.display = 'block';
        img.style.borderRadius = '4px';
        
        // Normaliser width/height en ajoutant "px" si nécessaire
        if (node.attrs.width) {
          const width = node.attrs.width;
          if (typeof width === 'number' || /^\d+$/.test(width)) {
            img.style.width = `${width}px`;
          } else {
            img.style.width = width;
          }
        }
        if (node.attrs.height) {
          const height = node.attrs.height;
          if (typeof height === 'number' || /^\d+$/.test(height)) {
            img.style.height = `${height}px`;
          } else {
            img.style.height = height;
          }
        }

        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        resizeHandle.style.position = 'absolute';
        resizeHandle.style.bottom = '4px';
        resizeHandle.style.right = '4px';
        resizeHandle.style.width = '12px';
        resizeHandle.style.height = '12px';
        resizeHandle.style.backgroundColor = 'rgba(59, 130, 246, 0.8)';
        resizeHandle.style.cursor = 'nwse-resize';
        resizeHandle.style.borderRadius = '2px';
        resizeHandle.style.opacity = '0';
        resizeHandle.style.transition = 'opacity 0.2s';
        resizeHandle.style.zIndex = '10';

        container.addEventListener('mouseenter', () => {
          resizeHandle.style.opacity = '1';
        });

        container.addEventListener('mouseleave', () => {
          resizeHandle.style.opacity = '0';
        });

        let isResizing = false;

        resizeHandle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          isResizing = true;
          const startX = e.clientX;
          const startWidth = img.offsetWidth;

          const onMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;
            const deltaX = e.clientX - startX;
            const newWidth = Math.max(50, Math.min(startWidth + deltaX, 1200));
            img.style.width = `${newWidth}px`;
            img.style.height = 'auto';
          };

          const onMouseUp = () => {
            if (isResizing && typeof getPos === 'function') {
              const newWidth = img.offsetWidth;
              const newHeight = img.offsetHeight;
              const pos = getPos();
              
              editor.chain()
                .focus()
                .setNodeSelection(pos)
                .updateAttributes('resizableImage', {
                  width: newWidth,
                  height: newHeight,
                })
                .run();
            }
            isResizing = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
          };

          document.addEventListener('mousemove', onMouseMove);
          document.addEventListener('mouseup', onMouseUp);
        });

        container.appendChild(img);
        container.appendChild(resizeHandle);
        container.appendChild(menuWrapper);
      } else {
        // Mode lien : afficher un placeholder cliquable
        const placeholder = document.createElement('div');
        placeholder.className = 'border rounded p-4 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer';
        placeholder.innerHTML = `
          <div class="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
            <span class="text-sm font-medium">${node.attrs.alt || 'Image'}</span>
          </div>
        `;
        container.appendChild(placeholder);
        container.appendChild(menuWrapper);
      }

      return {
        dom: container,
      };
    };
  },
});

const ResizableVideo = Node.create({
  name: 'resizableVideo',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      width: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const width = element.getAttribute('width') || element.style.width;
          return width && /^\d+$/.test(width) ? parseInt(width, 10) : width;
        },
        renderHTML: (attributes: any) => {
          if (!attributes.width) {
            return {};
          }
          const width = attributes.width;
          const widthWithUnit = typeof width === 'number' || /^\d+$/.test(width) ? `${width}px` : width;
          return { width: width.toString(), style: `width: ${widthWithUnit}` };
        },
      },
      height: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const height = element.getAttribute('height') || element.style.height;
          return height && /^\d+$/.test(height) ? parseInt(height, 10) : height;
        },
        renderHTML: (attributes: any) => {
          if (!attributes.height) {
            return {};
          }
          const height = attributes.height;
          const heightWithUnit = typeof height === 'number' || /^\d+$/.test(height) ? `${height}px` : height;
          return { height: height.toString(), style: `height: ${heightWithUnit}` };
        },
      },
      showPreview: {
        default: true,
        parseHTML: (element: HTMLElement) => {
          const show = element.getAttribute('data-show-preview');
          return show !== 'false';
        },
        renderHTML: (attributes: any) => {
          return { 'data-show-preview': String(attributes.showPreview !== false) };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'video[src]',
        getAttrs: (element) => {
          if (typeof element === 'string') return {};
          return {
            src: element.getAttribute('src'),
            width: element.getAttribute('width') || element.style.width,
            height: element.getAttribute('height') || element.style.height,
            showPreview: element.getAttribute('data-show-preview') !== 'false',
          };
        },
      },
      {
        tag: 'div[data-type="resizableVideo"]',
        getAttrs: (element) => {
          if (typeof element === 'string') return {};
          return {
            src: element.getAttribute('data-src'),
            width: element.getAttribute('data-width') || null,
            height: element.getAttribute('data-height') || null,
            showPreview: false,
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const showPreview = HTMLAttributes.showPreview !== false;
    
    if (showPreview) {
      // Mode preview : rendu vidéo normale
      const attrs: any = { 
        src: HTMLAttributes.src, 
        controls: true, 
        class: 'max-w-full rounded my-2',
        'data-show-preview': 'true'
      };
      
      if (HTMLAttributes.width) {
        const width = HTMLAttributes.width;
        const widthWithUnit = typeof width === 'number' || /^\d+$/.test(width) ? `${width}px` : width;
        attrs.style = `width: ${widthWithUnit}`;
        attrs.width = width.toString();
      }
      
      if (HTMLAttributes.height) {
        const height = HTMLAttributes.height;
        const heightWithUnit = typeof height === 'number' || /^\d+$/.test(height) ? `${height}px` : height;
        attrs.style = attrs.style ? `${attrs.style}; height: ${heightWithUnit}` : `height: ${heightWithUnit}`;
        attrs.height = height.toString();
      }
      
      return ['video', attrs];
    } else {
      // Mode placeholder : rendu sans lien
      return [
        'div',
        {
          'data-type': 'resizableVideo',
          'data-src': HTMLAttributes.src,
          'data-width': HTMLAttributes.width || '',
          'data-height': HTMLAttributes.height || '',
          'data-show-preview': 'false',
          class: 'border rounded p-4 bg-muted/30 my-2'
        },
        [
          'div',
          {
            class: 'flex items-center gap-2'
          },
          '🎬 Vidéo'
        ]
      ];
    }
  },

  addCommands() {
    return {
      setVideo: (options: { src: string }) => ({ commands }: any) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        });
      },
    } as any;
  },

  addNodeView() {
    return ({ node, editor, getPos }: any) => {
      const container = document.createElement('div');
      container.style.position = 'relative';
      container.style.display = 'inline-block';
      container.style.maxWidth = '100%';
      container.className = 'my-2';

      const showPreview = node.attrs.showPreview !== false;

      // Menu wrapper
      const menuWrapper = document.createElement('div');
      menuWrapper.className = 'absolute bottom-1 left-2 z-20';
      menuWrapper.style.position = 'relative';

      // Bouton menu trois points
      const menuBtn = document.createElement('button');
      menuBtn.className = 'w-8 h-8 flex items-center justify-center bg-background/80 border rounded hover:bg-muted opacity-70 hover:opacity-100 transition-opacity';
      menuBtn.innerHTML = showPreview ? '⋮' : '⋯';
      menuBtn.style.fontSize = '20px';
      menuBtn.style.fontWeight = 'bold';
      
      // Menu déroulant
      const dropdown = document.createElement('div');
      dropdown.className = 'hidden absolute bottom-full left-0 mb-1 bg-background border rounded shadow-lg min-w-[120px] z-30';
      dropdown.style.display = 'none';
      
      const createMenuItem = (text: string, onClick: () => void) => {
        const item = document.createElement('button');
        item.className = 'w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors';
        item.textContent = text;
        item.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
          dropdown.style.display = 'none';
        };
        return item;
      };

      // Option Télécharger
      const downloadItem = createMenuItem('Télécharger', () => {
        const link = document.createElement('a');
        link.href = node.attrs.src || '';
        link.download = 'video';
        link.click();
      });

      // Option Preview
      const previewItem = createMenuItem('Preview', () => {
        if (typeof getPos === 'function') {
          const pos = getPos();
          editor.chain()
            .focus()
            .setNodeSelection(pos)
            .updateAttributes('resizableVideo', {
              showPreview: !showPreview,
            })
            .run();
          menuBtn.innerHTML = showPreview ? '⋯' : '⋮';
        }
      });

      // Option Ouvrir
      const openItem = createMenuItem('Ouvrir', () => {
        window.open(node.attrs.src || '', '_blank');
      });

      dropdown.appendChild(downloadItem);
      dropdown.appendChild(previewItem);
      dropdown.appendChild(openItem);

      menuBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
      };

      // Fermer le menu si on clique ailleurs
      document.addEventListener('click', (e) => {
        if (!menuWrapper.contains(e.target as HTMLElement)) {
          dropdown.style.display = 'none';
        }
      });

      menuWrapper.appendChild(menuBtn);
      menuWrapper.appendChild(dropdown);

      if (showPreview) {
        // Mode preview : afficher la vidéo avec redimensionnement
        const video = document.createElement('video');
        video.src = node.attrs.src || '';
        video.controls = true;
        video.className = 'rounded';
        video.style.display = 'block';
        video.style.maxWidth = '100%';

        if (node.attrs.width) {
          const width = node.attrs.width;
          if (typeof width === 'number' || /^\d+$/.test(width)) {
            video.style.width = `${width}px`;
          } else {
            video.style.width = width;
          }
        }

        if (node.attrs.height) {
          const height = node.attrs.height;
          if (typeof height === 'number' || /^\d+$/.test(height)) {
            video.style.height = `${height}px`;
          } else {
            video.style.height = height;
          }
        }

        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        resizeHandle.style.position = 'absolute';
        resizeHandle.style.bottom = '4px';
        resizeHandle.style.right = '4px';
        resizeHandle.style.width = '12px';
        resizeHandle.style.height = '12px';
        resizeHandle.style.backgroundColor = 'rgba(59, 130, 246, 0.8)';
        resizeHandle.style.cursor = 'nwse-resize';
        resizeHandle.style.borderRadius = '2px';
        resizeHandle.style.opacity = '0';
        resizeHandle.style.transition = 'opacity 0.2s';
        resizeHandle.style.zIndex = '10';

        container.addEventListener('mouseenter', () => {
          resizeHandle.style.opacity = '1';
        });

        container.addEventListener('mouseleave', () => {
          resizeHandle.style.opacity = '0';
        });

        let isResizing = false;

        resizeHandle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          isResizing = true;
          const startX = e.clientX;
          const startWidth = video.offsetWidth;

          const onMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;
            const deltaX = e.clientX - startX;
            const newWidth = Math.max(100, startWidth + deltaX);
            video.style.width = `${newWidth}px`;
            video.style.height = 'auto';
          };

          const onMouseUp = () => {
            if (isResizing && typeof getPos === 'function') {
              const newWidth = video.offsetWidth;
              const newHeight = video.offsetHeight;
              const pos = getPos();
              
              editor.chain()
                .focus()
                .setNodeSelection(pos)
                .updateAttributes('resizableVideo', {
                  width: newWidth,
                  height: newHeight,
                })
                .run();
            }
            isResizing = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
          };

          document.addEventListener('mousemove', onMouseMove);
          document.addEventListener('mouseup', onMouseUp);
        });

        container.appendChild(video);
        container.appendChild(resizeHandle);
        container.appendChild(menuWrapper);
      } else {
        // Mode lien : afficher un placeholder cliquable
        const placeholder = document.createElement('div');
        placeholder.className = 'border rounded p-4 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer';
        placeholder.innerHTML = `
          <div class="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span class="text-sm font-medium">Vidéo</span>
          </div>
        `;
        container.appendChild(placeholder);
        container.appendChild(menuWrapper);
      }

      return {
        dom: container,
      };
    };
  },
});

const ResizablePDF = Node.create({
  name: 'resizablePDF',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      filename: {
        default: 'document.pdf',
      },
      width: {
        default: null,
        parseHTML: (element) => {
          const width = element.getAttribute('data-width');
          return width ? parseInt(width, 10) : null;
        },
        renderHTML: (attributes) => {
          if (!attributes.width) return {};
          return { 'data-width': attributes.width };
        },
      },
      height: {
        default: 600,
        parseHTML: (element) => {
          const height = element.getAttribute('data-height');
          return height ? parseInt(height, 10) : 600;
        },
        renderHTML: (attributes) => {
          return { 'data-height': attributes.height || 600 };
        },
      },
      showPreview: {
        default: true,
        parseHTML: (element) => {
          const show = element.getAttribute('data-show-preview');
          return show !== 'false';
        },
        renderHTML: (attributes) => {
          return { 'data-show-preview': attributes.showPreview };
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="resizablePDF"]',
        getAttrs: (element) => {
          if (typeof element === 'string') return {};
          return {
            src: element.getAttribute('data-src'),
            filename: element.getAttribute('data-filename') || 'document.pdf',
            width: element.getAttribute('data-width') ? parseInt(element.getAttribute('data-width')!, 10) : null,
            height: element.getAttribute('data-height') ? parseInt(element.getAttribute('data-height')!, 10) : 600,
            showPreview: element.getAttribute('data-show-preview') !== 'false',
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const filename = HTMLAttributes.filename || 'document.pdf';
    const src = HTMLAttributes.src || '';
    const width = HTMLAttributes.width;
    const height = HTMLAttributes.height || 600;
    const showPreview = HTMLAttributes.showPreview !== false;
    
    if (showPreview) {
      // Mode preview : rendu iframe complète
      return [
        'div',
        { 
          'data-type': 'resizablePDF', 
          'data-src': src,
          'data-filename': filename,
          'data-width': width || '',
          'data-height': height,
          'data-show-preview': 'true',
          class: 'pdf-wrapper my-4 border rounded bg-muted/30 overflow-hidden',
          style: width ? `width: ${width}px;` : '',
        },
        [
          'div',
          { class: 'p-3 border-b bg-muted/50 flex items-center justify-between' },
          [
            'div',
            { class: 'flex items-center gap-2' },
            [
              'svg',
              {
                xmlns: 'http://www.w3.org/2000/svg',
                width: '20',
                height: '20',
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '2',
                class: 'text-red-500',
              },
              ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
              ['polyline', { points: '14 2 14 8 20 8' }],
            ],
            ['span', { class: 'font-medium text-sm' }, filename],
          ],
        ],
        [
          'iframe',
          {
            src: `${src}#toolbar=0`,
            class: 'w-full border-0',
            style: `height: ${height}px;`,
          },
        ],
      ];
    } else {
      // Mode placeholder : rendu sans lien
      return [
        'div',
        {
          'data-type': 'resizablePDF',
          'data-src': src,
          'data-filename': filename,
          'data-width': width || '',
          'data-height': height,
          'data-show-preview': 'false',
          class: 'border rounded p-4 bg-muted/30 my-2'
        },
        [
          'div',
          {
            class: 'flex items-center gap-2'
          },
          [
            'svg',
            {
              xmlns: 'http://www.w3.org/2000/svg',
              width: '20',
              height: '20',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2',
              class: 'text-red-500',
            },
            ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
            ['polyline', { points: '14 2 14 8 20 8' }],
          ],
          `📄 ${filename}`
        ]
      ];
    }
  },

  addCommands() {
    return {
      setResizablePDF: (options: { src: string; filename: string }) => ({ commands }: any) => {
        return commands.insertContent({
          type: this.name,
          attrs: options,
        });
      },
    } as any;
  },

  addNodeView() {
    return ({ node, editor, getPos }: any) => {
      const wrapper = document.createElement('div');
      wrapper.style.position = 'relative';
      wrapper.style.display = 'inline-block';
      wrapper.style.maxWidth = '100%';
      wrapper.className = 'my-2';

      const showPreview = node.attrs.showPreview !== false;

      // Menu wrapper
      const menuWrapper = document.createElement('div');
      menuWrapper.className = 'absolute bottom-1 left-2 z-20';
      menuWrapper.style.position = 'relative';

      // Bouton menu trois points
      const menuBtn = document.createElement('button');
      menuBtn.className = 'w-8 h-8 flex items-center justify-center bg-background/80 border rounded hover:bg-muted opacity-70 hover:opacity-100 transition-opacity';
      menuBtn.innerHTML = showPreview ? '⋮' : '⋯';
      menuBtn.style.fontSize = '20px';
      menuBtn.style.fontWeight = 'bold';
      
      // Menu déroulant
      const dropdown = document.createElement('div');
      dropdown.className = 'hidden absolute bottom-full left-0 mb-1 bg-background border rounded shadow-lg min-w-[120px] z-30';
      dropdown.style.display = 'none';
      
      const createMenuItem = (text: string, onClick: () => void) => {
        const item = document.createElement('button');
        item.className = 'w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors';
        item.textContent = text;
        item.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
          dropdown.style.display = 'none';
        };
        return item;
      };

      // Option Télécharger
      const downloadItem = createMenuItem('Télécharger', () => {
        const link = document.createElement('a');
        link.href = node.attrs.src || '';
        link.download = node.attrs.filename || 'document.pdf';
        link.click();
      });

      // Option Preview
      const previewItem = createMenuItem('Preview', () => {
        if (typeof getPos === 'function') {
          const pos = getPos();
          editor.chain()
            .focus()
            .setNodeSelection(pos)
            .updateAttributes('resizablePDF', {
              showPreview: !showPreview,
            })
            .run();
          menuBtn.innerHTML = showPreview ? '⋯' : '⋮';
        }
      });

      // Option Ouvrir
      const openItem = createMenuItem('Ouvrir', () => {
        window.open(node.attrs.src || '', '_blank');
      });

      dropdown.appendChild(downloadItem);
      dropdown.appendChild(previewItem);
      dropdown.appendChild(openItem);

      menuBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
      };

      // Fermer le menu si on clique ailleurs
      document.addEventListener('click', (e) => {
        if (!menuWrapper.contains(e.target as HTMLElement)) {
          dropdown.style.display = 'none';
        }
      });

      menuWrapper.appendChild(menuBtn);
      menuWrapper.appendChild(dropdown);

      if (showPreview) {
        // Mode preview : afficher l'iframe PDF avec header et redimensionnement
        const container = document.createElement('div');
        container.className = 'pdf-wrapper border rounded bg-muted/30 overflow-hidden';
        
        if (node.attrs.width) {
          const width = node.attrs.width;
          if (typeof width === 'number' || /^\d+$/.test(width)) {
            container.style.width = `${width}px`;
          } else {
            container.style.width = width;
          }
        }
        
        const header = document.createElement('div');
        header.className = 'p-3 border-b bg-muted/50 flex items-center justify-between';
        
        const leftSection = document.createElement('div');
        leftSection.className = 'flex items-center gap-2';
        
        const icon = document.createElement('div');
        icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-red-500"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`;
        
        const filename = document.createElement('span');
        filename.className = 'font-medium text-sm';
        filename.textContent = node.attrs.filename || 'document.pdf';
        
        leftSection.appendChild(icon);
        leftSection.appendChild(filename);
        
        header.appendChild(leftSection);
        
        const iframe = document.createElement('iframe');
        iframe.src = `${node.attrs.src || ''}#toolbar=0`;
        iframe.className = 'w-full border-0';
        
        const height = node.attrs.height || 600;
        if (typeof height === 'number' || /^\d+$/.test(height)) {
          iframe.style.height = `${height}px`;
        } else {
          iframe.style.height = height;
        }

        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'resize-handle';
        resizeHandle.style.position = 'absolute';
        resizeHandle.style.bottom = '4px';
        resizeHandle.style.right = '4px';
        resizeHandle.style.width = '12px';
        resizeHandle.style.height = '12px';
        resizeHandle.style.backgroundColor = 'rgba(59, 130, 246, 0.8)';
        resizeHandle.style.cursor = 'nwse-resize';
        resizeHandle.style.borderRadius = '2px';
        resizeHandle.style.opacity = '0';
        resizeHandle.style.transition = 'opacity 0.2s';
        resizeHandle.style.zIndex = '10';

        wrapper.addEventListener('mouseenter', () => {
          resizeHandle.style.opacity = '1';
        });

        wrapper.addEventListener('mouseleave', () => {
          resizeHandle.style.opacity = '0';
        });

        let isResizing = false;

        resizeHandle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          isResizing = true;
          const startX = e.clientX;
          const startY = e.clientY;
          const startWidth = container.offsetWidth;
          const startHeight = iframe.offsetHeight;

          const onMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            const newWidth = Math.max(300, startWidth + deltaX);
            const newHeight = Math.max(200, startHeight + deltaY);
            container.style.width = `${newWidth}px`;
            iframe.style.height = `${newHeight}px`;
          };

          const onMouseUp = () => {
            if (isResizing && typeof getPos === 'function') {
              const newWidth = container.offsetWidth;
              const newHeight = iframe.offsetHeight;
              const pos = getPos();
              
              editor.chain()
                .focus()
                .setNodeSelection(pos)
                .updateAttributes('resizablePDF', {
                  width: newWidth,
                  height: newHeight,
                })
                .run();
            }
            isResizing = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
          };

          document.addEventListener('mousemove', onMouseMove);
          document.addEventListener('mouseup', onMouseUp);
        });

        container.appendChild(header);
        container.appendChild(iframe);
        wrapper.appendChild(container);
        wrapper.appendChild(resizeHandle);
        wrapper.appendChild(menuWrapper);
      } else {
        // Mode lien : afficher un placeholder cliquable
        const placeholder = document.createElement('div');
        placeholder.className = 'border rounded p-4 bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer';
        placeholder.innerHTML = `
          <div class="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-red-500">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            <span class="text-sm font-medium">${node.attrs.filename || 'document.pdf'}</span>
          </div>
        `;
        wrapper.appendChild(placeholder);
        wrapper.appendChild(menuWrapper);
      }

      return {
        dom: wrapper,
      };
    };
  },
});

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onFirstEdit?: () => void;
  placeholder?: string;
  title?: string;
  onTitleChange?: (title: string) => void;
  timeSpent?: string;
  onClose?: () => void;
}

// Palette de couleurs par défaut pour le surlignage
const DEFAULT_HIGHLIGHT_COLORS = [
  '#FFD700', // Jaune
  '#FF6B6B', // Rouge clair
  '#4ECDC4', // Turquoise
  '#95E1D3', // Vert menthe
  '#FFB6C1', // Rose
  '#DDA0DD', // Violet clair
];

export function RichTextEditor({ 
  content, 
  onChange, 
  onFirstEdit, 
  placeholder = "Écrivez votre note...",
  title,
  onTitleChange,
  timeSpent,
  onClose
}: RichTextEditorProps) {
  const hasEditedRef = useRef(false);
  const [inputWidth, setInputWidth] = useState(200);
  const spanRef = useRef<HTMLSpanElement>(null);
  const [customColor, setCustomColor] = useState('#FFD700');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
      }),
      Underline,
      Highlight.configure({
        multicolor: true,
      }),
      ResizableImage.configure({
        inline: true,
        allowBase64: false,
      }),
      ResizableVideo,
      ResizablePDF,
      Color,
      TextStyle,
      FontSize,
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
      
      if (!hasEditedRef.current && onFirstEdit) {
        hasEditedRef.current = true;
        onFirstEdit();
      }
    },
  });

  // Cleanup l'éditeur au démontage pour éviter les duplications
  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
      hasEditedRef.current = false;
    }
  }, [content, editor]);

  useEffect(() => {
    if (spanRef.current) {
      const width = spanRef.current.offsetWidth;
      setInputWidth(Math.max(150, Math.min(width + 20, 500)));
    }
  }, [title]);

  if (!editor) {
    return null;
  }

  const addLink = () => {
    const url = window.prompt('URL du lien:');
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        try {
          const { uploadNoteFile } = await import('@/lib/api');
          const result = await uploadNoteFile(file);
          editor.chain().focus().setImage({ src: result.url }).run();
        } catch (error) {
          console.error('Error uploading image:', error);
          alert('Erreur lors de l\'upload de l\'image');
        }
      }
    };
    input.click();
  };

  const addVideo = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        try {
          const { uploadNoteFile } = await import('@/lib/api');
          const result = await uploadNoteFile(file);
          editor.chain().focus().insertContent({
            type: 'resizableVideo',
            attrs: { src: result.url },
          }).run();
        } catch (error) {
          console.error('Error uploading video:', error);
          alert('Erreur lors de l\'upload de la vidéo');
        }
      }
    };
    input.click();
  };

  const addPDF = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (file) {
        try {
          const { uploadNoteFile } = await import('@/lib/api');
          const result = await uploadNoteFile(file);
          editor.chain().focus().insertContent({
            type: 'resizablePDF',
            attrs: { src: result.url, filename: file.name },
          }).run();
        } catch (error) {
          console.error('Error uploading PDF:', error);
          alert('Erreur lors de l\'upload du PDF');
        }
      }
    };
    input.click();
  };

  const setFontSize = (size: string) => {
    const { from, to } = editor.state.selection;
    const hasSelection = from !== to;
    
    if (hasSelection) {
      editor.chain().focus().setFontSize(size).run();
    } else {
      editor.chain().focus().selectAll().setFontSize(size).run();
    }
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files);
    
    const maxSize = 50 * 1024 * 1024; // 50MB
    const allowedTypes = {
      image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      video: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
      pdf: ['application/pdf']
    };
    
    for (const file of files) {
      // Vérifier la taille
      if (file.size > maxSize) {
        alert(`Le fichier "${file.name}" est trop volumineux (max 50MB)`);
        continue;
      }
      
      // Vérifier le type
      const isImage = allowedTypes.image.includes(file.type);
      const isVideo = allowedTypes.video.includes(file.type);
      const isPDF = allowedTypes.pdf.includes(file.type);
      
      if (!isImage && !isVideo && !isPDF) {
        alert(`Le fichier "${file.name}" n'est pas supporté. Types acceptés: images (JPEG, PNG, WEBP, GIF), vidéos (MP4, WEBM, OGG, MOV), PDF`);
        continue;
      }
      
      try {
        const { uploadNoteFile } = await import('@/lib/api');
        const result = await uploadNoteFile(file);
        
        if (isImage) {
          editor.chain().focus().setImage({ src: result.url }).run();
        } else if (isVideo) {
          editor.chain().focus().insertContent({
            type: 'resizableVideo',
            attrs: { src: result.url },
          }).run();
        } else if (isPDF) {
          editor.chain().focus().insertContent({
            type: 'resizablePDF',
            attrs: { src: result.url, filename: file.name },
          }).run();
        }
      } catch (error) {
        console.error('Error uploading file:', error);
        const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
        alert(`Erreur lors de l'upload de "${file.name}": ${errorMessage}`);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 p-2 border-b bg-muted/30">
        {title !== undefined && onTitleChange && (
          <>
            <span
              ref={spanRef}
              className="invisible absolute text-lg font-bold whitespace-pre"
              aria-hidden="true"
            >
              {title || "Titre de la note..."}
            </span>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Titre de la note..."
              style={{ width: `${inputWidth}px` }}
              className="text-lg font-bold border-none shadow-none focus-visible:ring-0 bg-transparent min-w-[150px]"
            />
            <div className="w-px h-6 bg-border" />
          </>
        )}
        
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'bg-muted' : ''}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'bg-muted' : ''}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={editor.isActive('underline') ? 'bg-muted' : ''}
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={editor.isActive('highlight') ? 'bg-muted' : ''}
            >
              <Highlighter className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64" align="start">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium mb-2">Palette de couleurs</p>
                <div className="grid grid-cols-6 gap-2">
                  {DEFAULT_HIGHLIGHT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className="w-8 h-8 rounded border-2 border-border hover:border-primary transition-colors"
                      style={{ backgroundColor: color }}
                      onClick={() => {
                        editor.chain().focus().setHighlight({ color }).run();
                      }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium mb-2">Couleur personnalisée</p>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="w-10 h-10 rounded border-2 border-border cursor-pointer"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      editor.chain().focus().setHighlight({ color: customColor }).run();
                    }}
                  >
                    Appliquer
                  </Button>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => editor.chain().focus().unsetHighlight().run()}
              >
                Retirer le surlignage
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="sm">
              <Type className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setFontSize('12px')}>
              Petit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFontSize('14px')}>
              Normal
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFontSize('16px')}>
              Moyen
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFontSize('18px')}>
              Grand
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setFontSize('24px')}>
              Très grand
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="w-px h-6 bg-border" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'bg-muted' : ''}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'bg-muted' : ''}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive('blockquote') ? 'bg-muted' : ''}
        >
          <Quote className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addLink}
          className={editor.isActive('link') ? 'bg-muted' : ''}
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addImage}
          title="Insérer une image"
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addVideo}
          title="Insérer une vidéo"
        >
          <VideoIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={addPDF}
          title="Insérer un PDF"
        >
          <FileText className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-border" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo className="h-4 w-4" />
        </Button>

        <div className="flex-1" />
        
        {timeSpent && (
          <div className="flex items-center gap-2 px-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-mono">{timeSpent}</span>
          </div>
        )}
        
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>
      
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="flex-1 overflow-y-auto"
      >
        <EditorContent 
          editor={editor} 
          className="prose prose-sm dark:prose-invert max-w-none p-6 h-full focus:outline-none [&_.tiptap]:min-h-full [&_.tiptap]:text-foreground [&_.tiptap_p]:text-foreground [&_.tiptap]:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:selection:bg-primary/20 [&_.ProseMirror]:selection:text-foreground"
        />
      </div>
    </div>
  );
}
