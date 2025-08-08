'use client';

import { Button } from '@/components/ui/button';
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  Image,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  UnderlineIcon,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Digite o conteúdo...',
  disabled = false,
  readOnly = false,
  className = '',
  minHeight = '200px',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  const handleContentChange = useCallback(() => {
    if (editorRef.current && !readOnly && !disabled) {
      const content = editorRef.current.innerHTML;
      onChange(content);
    }
  }, [onChange, readOnly, disabled]);

  const makeImageResizable = useCallback(
    (img: HTMLImageElement) => {
      if (readOnly || disabled) return;

      // Remove any existing resize handles
      const existingHandles = document.querySelectorAll('.image-resize-handle');
      existingHandles.forEach((handle) => handle.remove());

      // Create resize container
      const container = document.createElement('div');
      container.style.position = 'relative';
      container.style.display = 'inline-block';
      container.style.border = '2px dashed #3b82f6';
      container.style.margin = '10px auto';
      container.classList.add('image-resize-container');

      // Wrap image in container
      if (img.parentNode) {
        img.parentNode.insertBefore(container, img);
        container.appendChild(img);
      }

      // Update image styles for resizing
      img.style.display = 'block';
      img.style.margin = '0';
      img.style.maxWidth = 'none';
      img.style.resize = 'none';

      // Create resize handles
      const handles = ['nw', 'ne', 'sw', 'se'];
      handles.forEach((position) => {
        const handle = document.createElement('div');
        handle.classList.add('image-resize-handle');
        handle.style.position = 'absolute';
        handle.style.width = '8px';
        handle.style.height = '8px';
        handle.style.backgroundColor = '#3b82f6';
        handle.style.border = '1px solid white';
        handle.style.cursor = `${position}-resize`;
        handle.style.zIndex = '1000';

        // Position handles
        switch (position) {
          case 'nw':
            handle.style.top = '-4px';
            handle.style.left = '-4px';
            break;
          case 'ne':
            handle.style.top = '-4px';
            handle.style.right = '-4px';
            break;
          case 'sw':
            handle.style.bottom = '-4px';
            handle.style.left = '-4px';
            break;
          case 'se':
            handle.style.bottom = '-4px';
            handle.style.right = '-4px';
            break;
        }

        container.appendChild(handle);

        // Add resize functionality
        let isResizing = false;
        let startX = 0;
        let startY = 0;
        let startWidth = 0;
        let startHeight = 0;

        handle.addEventListener('mousedown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          isResizing = true;
          startX = e.clientX;
          startY = e.clientY;
          startWidth = img.offsetWidth;
          startHeight = img.offsetHeight;

          const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing) return;

            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;

            let newWidth = startWidth;
            let newHeight = startHeight;

            switch (position) {
              case 'se':
                newWidth = startWidth + deltaX;
                newHeight = startHeight + deltaY;
                break;
              case 'sw':
                newWidth = startWidth - deltaX;
                newHeight = startHeight + deltaY;
                break;
              case 'ne':
                newWidth = startWidth + deltaX;
                newHeight = startHeight - deltaY;
                break;
              case 'nw':
                newWidth = startWidth - deltaX;
                newHeight = startHeight - deltaY;
                break;
            }

            // Maintain aspect ratio
            const aspectRatio = startWidth / startHeight;
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
              newHeight = newWidth / aspectRatio;
            } else {
              newWidth = newHeight * aspectRatio;
            }

            // Set minimum size
            newWidth = Math.max(50, newWidth);
            newHeight = Math.max(50, newHeight);

            // Set maximum size (editor width)
            const editorWidth = editorRef.current?.offsetWidth || 800;
            newWidth = Math.min(editorWidth - 40, newWidth);

            img.style.width = `${newWidth}px`;
            img.style.height = `${newHeight}px`;
          };

          const handleMouseUp = () => {
            isResizing = false;
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            handleContentChange();
          };

          document.addEventListener('mousemove', handleMouseMove);
          document.addEventListener('mouseup', handleMouseUp);
        });
      });

      // Add done button
      const doneButton = document.createElement('button');
      doneButton.textContent = '✓';
      doneButton.style.position = 'absolute';
      doneButton.style.top = '-30px';
      doneButton.style.right = '0';
      doneButton.style.backgroundColor = '#10b981';
      doneButton.style.color = 'white';
      doneButton.style.border = 'none';
      doneButton.style.borderRadius = '4px';
      doneButton.style.padding = '4px 8px';
      doneButton.style.cursor = 'pointer';
      doneButton.style.fontSize = '12px';
      doneButton.title = 'Finalizar redimensionamento';

      doneButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Remove container and restore original image
        const newImg = img.cloneNode(true) as HTMLImageElement;
        newImg.style.display = 'block';
        newImg.style.margin = '10px auto';
        newImg.style.maxWidth = '100%';
        newImg.addEventListener('click', function (e) {
          e.preventDefault();
          makeImageResizable(newImg);
        });

        if (container.parentNode) {
          container.parentNode.insertBefore(newImg, container);
          container.remove();
        }

        handleContentChange();
      });

      container.appendChild(doneButton);

      // Click outside to finish editing
      const handleClickOutside = (e: MouseEvent) => {
        if (!container.contains(e.target as Node)) {
          doneButton.click();
          document.removeEventListener('click', handleClickOutside);
        }
      };

      setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 100);
    },
    [readOnly, disabled, handleContentChange],
  );

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';

      // Make existing images clickable for resizing
      const images = editorRef.current.querySelectorAll('img');
      images.forEach((img) => {
        img.style.cursor = 'pointer';
        img.draggable = false;
        img.addEventListener('click', function (e) {
          e.preventDefault();
          if (!readOnly && !disabled) {
            makeImageResizable(img as HTMLImageElement);
          }
        });
      });
    }
  }, [value, readOnly, disabled, makeImageResizable]);

  const executeCommand = useCallback(
    (command: string, value?: string) => {
      if (readOnly || disabled) return;

      document.execCommand(command, false, value);
      editorRef.current?.focus();
      handleContentChange();
    },
    [readOnly, disabled, handleContentChange],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (readOnly || disabled) return;

      // Handle common shortcuts
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            executeCommand('bold');
            break;
          case 'i':
            e.preventDefault();
            executeCommand('italic');
            break;
          case 'u':
            e.preventDefault();
            executeCommand('underline');
            break;
        }
      }
    },
    [executeCommand, readOnly, disabled],
  );

  const insertLink = useCallback(() => {
    if (readOnly || disabled) return;

    const url = prompt('Digite a URL do link:');
    if (url) {
      executeCommand('createLink', url);
    }
  }, [executeCommand, readOnly, disabled]);

  const insertImage = useCallback(() => {
    if (readOnly || disabled) return;

    // Create a file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // Check file size (limit to 5MB)
        if (file.size > 5 * 1024 * 1024) {
          alert('A imagem deve ter no máximo 5MB');
          return;
        }

        // Convert to base64
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;

          // Insert the image into the editor
          if (editorRef.current) {
            editorRef.current.focus();

            // Create image element
            const img = document.createElement('img');
            img.src = base64;
            img.style.maxWidth = '100%';
            img.style.height = 'auto';
            img.style.display = 'block';
            img.style.margin = '10px auto';
            img.style.cursor = 'pointer';
            img.style.resize = 'both';
            img.style.overflow = 'auto';
            img.draggable = false;

            // Add click event to make image resizable
            img.addEventListener('click', function (e) {
              e.preventDefault();
              makeImageResizable(img);
            });

            // Insert at cursor position
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
              const range = selection.getRangeAt(0);
              range.deleteContents();
              range.insertNode(img);

              // Move cursor after image
              range.setStartAfter(img);
              range.setEndAfter(img);
              selection.removeAllRanges();
              selection.addRange(range);
            } else {
              // Fallback: append to end
              editorRef.current.appendChild(img);
            }

            handleContentChange();
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  }, [readOnly, disabled, handleContentChange]);

  const formatBlock = useCallback(
    (tag: string) => {
      if (readOnly || disabled) return;
      executeCommand('formatBlock', tag);
    },
    [executeCommand, readOnly, disabled],
  );

  const isCommandActive = useCallback((command: string): boolean => {
    return document.queryCommandState(command);
  }, []);

  const toolbarButtons = [
    {
      icon: BoldIcon,
      command: 'bold',
      title: 'Negrito (Ctrl+B)',
      action: () => executeCommand('bold'),
    },
    {
      icon: ItalicIcon,
      command: 'italic',
      title: 'Itálico (Ctrl+I)',
      action: () => executeCommand('italic'),
    },
    {
      icon: UnderlineIcon,
      command: 'underline',
      title: 'Sublinhado (Ctrl+U)',
      action: () => executeCommand('underline'),
    },
    {
      icon: ListIcon,
      command: 'insertUnorderedList',
      title: 'Lista com marcadores',
      action: () => executeCommand('insertUnorderedList'),
    },
    {
      icon: ListOrderedIcon,
      command: 'insertOrderedList',
      title: 'Lista numerada',
      action: () => executeCommand('insertOrderedList'),
    },
    {
      icon: LinkIcon,
      command: 'createLink',
      title: 'Inserir link',
      action: insertLink,
    },
    {
      icon: Image,
      command: 'insertImage',
      title: 'Inserir imagem',
      action: insertImage,
    },
    {
      icon: AlignLeftIcon,
      command: 'justifyLeft',
      title: 'Alinhar à esquerda',
      action: () => executeCommand('justifyLeft'),
    },
    {
      icon: AlignCenterIcon,
      command: 'justifyCenter',
      title: 'Centralizar',
      action: () => executeCommand('justifyCenter'),
    },
    {
      icon: AlignRightIcon,
      command: 'justifyRight',
      title: 'Alinhar à direita',
      action: () => executeCommand('justifyRight'),
    },
  ];

  if (readOnly || disabled) {
    return (
      <div className={`w-full p-3 border border-gray-300 rounded-md bg-gray-50 ${className}`} style={{ minHeight }}>
        <div
          dangerouslySetInnerHTML={{ __html: value || `<p class="text-gray-500">${placeholder}</p>` }}
          className="prose prose-sm max-w-none"
        />
      </div>
    );
  }

  return (
    <div className={`w-full border border-gray-300 rounded-md overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 bg-gray-50 border-b border-gray-200">
        {/* Format dropdown */}
        <select
          onChange={(e) => formatBlock(e.target.value)}
          className="text-xs border border-gray-300 rounded px-2 py-1 mr-2"
          defaultValue=""
        >
          <option value="">Formato</option>
          <option value="h1">Título 1</option>
          <option value="h2">Título 2</option>
          <option value="h3">Título 3</option>
          <option value="p">Parágrafo</option>
        </select>

        {/* Toolbar buttons */}
        {toolbarButtons.map((button) => {
          const Icon = button.icon;
          const isActive = isCommandActive(button.command);

          return (
            <Button
              key={button.command}
              type="button"
              variant="ghost"
              size="sm"
              title={button.title}
              onClick={button.action}
              className={`h-8 w-8 p-0 ${isActive ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'}`}
            >
              <Icon className="h-4 w-4" />
            </Button>
          );
        })}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable={!readOnly && !disabled}
        onInput={handleContentChange}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsEditorFocused(true)}
        onBlur={() => setIsEditorFocused(false)}
        className={`w-full p-3 outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset prose prose-sm max-w-none ${
          isEditorFocused ? 'bg-white' : 'bg-white'
        }`}
        style={{ minHeight }}
        data-placeholder={placeholder}
        suppressContentEditableWarning={true}
      />

      <style jsx>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          font-style: italic;
        }

        .prose h1 {
          font-size: 1.5rem;
          font-weight: bold;
          margin: 0.5rem 0;
        }

        .prose h2 {
          font-size: 1.25rem;
          font-weight: bold;
          margin: 0.5rem 0;
        }

        .prose h3 {
          font-size: 1.125rem;
          font-weight: bold;
          margin: 0.5rem 0;
        }

        .prose p {
          margin: 0.5rem 0;
        }

        .prose ul,
        .prose ol {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }

        .prose a {
          color: #2563eb;
          text-decoration: underline;
        }

        .prose a:hover {
          color: #1d4ed8;
        }
      `}</style>
    </div>
  );
}
