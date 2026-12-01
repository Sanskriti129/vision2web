
/// <reference types="vite/client" />

import React, {
  useEffect,
  useRef,
  useState
} from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = 'http://127.0.0.1:8000';

type PreviewMode = 'desktop' | 'mobile';

function Icon({
  name,
  size = 20
}: {
  name: string;
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    sparkles: (
      <>
        <path d="m12 3 1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9L12 3Z" />
        <path d="m19 18 .5 1.5L21 20l-1.5.5L19 22l-.5-1.5L17 20l1.5-.5L19 18Z" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5" />
        <path d="M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
      </>
    ),
    code: (
      <>
        <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" />
      </>
    ),
    monitor: (
      <>
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M8 22h8m-4-4v4" />
      </>
    ),
    phone: (
      <>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M5.5 9A7 7 0 0 1 18 7l2 5M4 12l2 5a7 7 0 0 0 12.5-2" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="12" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    close: <path d="M18 6 6 18M6 6l12 12" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
      </>
    ),
    wand: (
      <>
        <path d="m4 20 12-12 4 4L8 24M14 10l4 4" />
        <path d="M5 3v4M3 5h4M18 2v4m-2-2h4" />
      </>
    ),
    undo: (
      <>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10a6 6 0 0 1 0 12h-2" />
      </>
    )
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.sparkles}
    </svg>
  );
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [html, setHtml] = useState('');
  const [status, setStatus] = useState(
    'Your creative workspace is ready.'
  );
  const [busy, setBusy] = useState(false);
  const [previewMode, setPreviewMode] =
    useState<PreviewMode>('desktop');
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [imagePreview, setImagePreview] =
    useState<string | null>(null);

  // PHASE 4
  const [editInstruction, setEditInstruction] =
    useState('');
  const [previousHtml, setPreviousHtml] =
    useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const imagePreviewRef = useRef<string | null>(null);
  const busyRef = useRef(false);

  const hasHtml = html.trim().length > 0;

  // ========================================
  // GLOWING CURSOR
  // ========================================

  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;

    if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }

    let x = -500;
    let y = -500;
    let targetX = -500;
    let targetY = -500;
    let frame = 0;

    function move(event: MouseEvent) {
      targetX = event.clientX;
      targetY = event.clientY;
    }

    function animate() {
      x += (targetX - x) * 0.13;
      y += (targetY - y) * 0.13;

      glow!.style.transform =
        `translate3d(${x - 220}px, ${y - 220}px, 0)`;

      frame = requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', move, {
      passive: true
    });

    animate();

    return () => {
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreviewRef.current) {
        URL.revokeObjectURL(imagePreviewRef.current);
      }
    };
  }, []);

  // ========================================
  // API HELPERS
  // ========================================

  function getErrorMessage(error: unknown) {
    return error instanceof Error
      ? error.message
      : String(error);
  }

  async function readResponse(response: Response) {
    const data = await response.json().catch(() => {
      throw new Error(
        'Unexpected server response. Check the backend.'
      );
    });

    if (!response.ok) {
      throw new Error(
        typeof data.detail === 'string'
          ? data.detail
          : 'AI request failed.'
      );
    }

    if (
      typeof data.html !== 'string' ||
      !data.html.trim()
    ) {
      throw new Error('AI returned an empty website.');
    }

    return data as { html: string };
  }

  // ========================================
  // TEXT TO WEBSITE
  // ========================================

  async function generate() {
    if (busyRef.current) return;

    if (!prompt.trim()) {
      setStatus('Describe your website to get started.');
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setStatus('Vision2Web AI is crafting your website...');

    try {
      const response = await fetch(`${API}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt.trim()
        })
      });

      const data = await readResponse(response);

      setHtml(data.html);
      setPreviousHtml(null);
      setCopied(false);

      setStatus(
        'Your website is ready! Explore the live preview.'
      );
    } catch (error) {
      setStatus('Error: ' + getErrorMessage(error));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  // ========================================
  // SCREENSHOT UPLOAD
  // ========================================

  function selectScreenshot(file?: File) {
    if (!file || busyRef.current) return;

    if (
      ![
        'image/png',
        'image/jpeg',
        'image/webp'
      ].includes(file.type)
    ) {
      setStatus('Choose a PNG, JPG or WebP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatus('Screenshot must be smaller than 5 MB.');
      return;
    }

    if (imagePreviewRef.current) {
      URL.revokeObjectURL(imagePreviewRef.current);
    }

    const url = URL.createObjectURL(file);

    imagePreviewRef.current = url;
    setImagePreview(url);
    setSelectedFile(file);

    setStatus(
      `${file.name} is ready for AI reconstruction.`
    );
  }

  function removeScreenshot() {
    if (imagePreviewRef.current) {
      URL.revokeObjectURL(imagePreviewRef.current);
      imagePreviewRef.current = null;
    }

    setImagePreview(null);
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function generateFromScreenshot() {
    if (busyRef.current || !selectedFile) return;

    busyRef.current = true;
    setBusy(true);
    setStatus(
      'Vision2Web AI is reconstructing your screenshot...'
    );

    try {
      const formData = new FormData();

      formData.append('file', selectedFile);
      formData.append(
        'prompt',
        prompt.trim() ||
        'Recreate this screenshot as a responsive website.'
      );

      const response = await fetch(
        `${API}/generate-from-image`,
        {
          method: 'POST',
          body: formData
        }
      );

      const data = await readResponse(response);

      setHtml(data.html);
      setPreviousHtml(null);
      setCopied(false);

      setStatus(
        'Screenshot transformed into a website!'
      );
    } catch (error) {
      setStatus('Error: ' + getErrorMessage(error));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  // ========================================
  // PHASE 4 - AI WEBSITE EDITING
  // ========================================

  async function editWebsite() {
    if (busyRef.current) return;

    if (!hasHtml) {
      setStatus('Generate a website before editing.');
      return;
    }

    if (!editInstruction.trim()) {
      setStatus('Enter your editing instructions.');
      return;
    }

    busyRef.current = true;
    setBusy(true);
    setStatus(
      'Vision2Web AI is applying your changes...'
    );

    const originalHtml = html;

    try {
      const response = await fetch(
        `${API}/edit-website`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            html: originalHtml,
            instruction: editInstruction.trim()
          })
        }
      );

      const data = await readResponse(response);

      setPreviousHtml(originalHtml);
      setHtml(data.html);
      setEditInstruction('');
      setCopied(false);

      setStatus(
        'Website updated successfully! ' +
        'You can undo the last AI edit.'
      );
    } catch (error) {
      setStatus('Error: ' + getErrorMessage(error));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function undoLastEdit() {
    if (busyRef.current || previousHtml === null) {
      return;
    }

    setHtml(previousHtml);
    setPreviousHtml(null);
    setCopied(false);
    setStatus('Previous website version restored.');
  }

  // ========================================
  // DOWNLOAD, COPY AND RESET
  // ========================================

  function download() {
    if (!hasHtml) return;

    const blob = new Blob([html], {
      type: 'text/html;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = 'vision2web-website.html';

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Website downloaded successfully.');
  }

  async function copyCode() {
    if (!hasHtml) return;

    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setStatus('HTML copied to clipboard.');
    } catch {
      setStatus(
        'Clipboard unavailable. Copy the code manually.'
      );
    }
  }

  function reset() {
    if (busyRef.current) return;

    setPrompt('');
    setHtml('');
    setShowCode(false);
    setPreviewMode('desktop');
    setCopied(false);
    setEditInstruction('');
    setPreviousHtml(null);
    removeScreenshot();

    setStatus('Your creative workspace is ready.');
  }

  const examples = [
    {
      label: 'Luxury Store',
      text: 'Create a premium luxury skincare store with midnight black and champagne gold colors, a hero section, three product cards and a contact section.'
    },
    {
      label: 'Coffee Shop',
      text: 'Create a modern artisan coffee shop website with warm colors, a hero section, menu cards and customer reviews.'
    },
    {
      label: 'Portfolio',
      text: 'Create a futuristic developer portfolio with a dark violet theme, hero section, skills, projects and contact form.'
    }
  ];

  return (
    <div className="app">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="cursor-glow" ref={glowRef} />

      {/* HEADER */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Icon name="sparkles" size={23} />
          </div>

          <div>
            <h1>
              Vision<span>2</span>Web
            </h1>
            <p>AI CREATIVE STUDIO</p>
          </div>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span className="live-dot" />
            AI WORKSPACE
          </div>

          <span className="version">
            STUDIO 4.0
          </span>
        </div>
      </header>

      <div className="page-content">

        {/* HERO */}
        <section className="hero reveal">
          <div className="hero-eyebrow">
            <Icon name="sparkles" size={15} />
            THE FUTURE OF WEB CREATION
          </div>

          <h2>
            Imagine it.
            <br />
            <span>Bring it to life.</span>
          </h2>

          <p>
            Turn your ideas and screenshots into beautiful,
            responsive websites with the power of AI.
            Refine every detail using simple instructions.
          </p>

          <div className="hero-pills">
            <span>✦ AI Generation</span>
            <span>✦ Screenshot to Code</span>
            <span>✦ AI Website Editing</span>
          </div>
        </section>

        {/* MAIN WORKSPACE */}
        <main className="workspace">

          {/* WEBSITE BUILDER */}
          <section className="panel editor reveal">

            <div className="section-heading">
              <div className="section-icon">
                <Icon name="sparkles" size={20} />
              </div>

              <div>
                <h2>AI Website Builder</h2>
                <p>Describe your vision. We'll build it.</p>
              </div>
            </div>

            <div className="field-heading">
              <label htmlFor="prompt">
                Your creative prompt
              </label>
              <span>TEXT TO WEBSITE</span>
            </div>

            <div className="prompt-shell">
              <div className="prompt-accent">
                <Icon name="sparkles" size={17} />
              </div>

              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  'Describe your dream website...\n\n' +
                  'Example: Create a luxury soap website ' +
                  'with black and gold colors, product ' +
                  'cards and elegant typography.'
                }
                rows={8}
                maxLength={4000}
                disabled={busy}
              />

              <div className="prompt-footer">
                <span>
                  Be creative and detailed.
                </span>
                <span>{prompt.length}/4000</span>
              </div>
            </div>

            <div className="examples">
              <p>TRY AN INSPIRATION</p>

              <div className="example-chips">
                {examples.map((example) => (
                  <button
                    key={example.label}
                    className="example-chip"
                    disabled={busy}
                    onClick={() => setPrompt(example.text)}
                  >
                    <Icon name="sparkles" size={13} />
                    {example.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="actions">
              <button
                className="primary-btn"
                onClick={generate}
                disabled={busy || !prompt.trim()}
              >
                <Icon name="sparkles" size={18} />
                {busy
                  ? 'Creating your website...'
                  : 'Generate Website'}
                {!busy && <Icon name="arrow" size={18} />}
              </button>

              <button
                className="secondary"
                onClick={reset}
                disabled={busy}
              >
                <Icon name="refresh" size={16} />
                Reset
              </button>
            </div>

            {busy && (
              <div className="loading">
                <span className="spinner" />
                <div>
                  <strong>AI is working its magic</strong>
                  <small>
                    Processing your request.
                    Please wait...
                  </small>
                </div>
              </div>
            )}

            {/* SCREENSHOT TO WEBSITE */}
            <div className="upload-area">
              <div className="section-heading">
                <div className="section-icon upload-icon">
                  <Icon name="image" size={20} />
                </div>

                <div>
                  <h3>Screenshot to Website</h3>
                  <p>Turn any design into working HTML.</p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                className="hidden-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={(e) =>
                  selectScreenshot(e.target.files?.[0])
                }
              />

              <div
                className={
                  `dropzone ${dragging ? 'dragging' : ''} ` +
                  `${imagePreview ? 'has-image' : ''}`
                }
                role="button"
                tabIndex={busy ? -1 : 0}
                aria-label="Upload website screenshot"
                aria-disabled={busy}
                onClick={() => {
                  if (!busy) {
                    fileInputRef.current?.click();
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    !busy &&
                    (e.key === 'Enter' || e.key === ' ')
                  ) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (!busy) setDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);

                  if (!busy) {
                    selectScreenshot(
                      e.dataTransfer.files[0]
                    );
                  }
                }}
              >
                {imagePreview ? (
                  <div className="selected-image">
                    <img
                      src={imagePreview}
                      alt="Selected screenshot"
                    />

                    <div className="selected-image-details">
                      <strong>{selectedFile?.name}</strong>
                      <span>
                        Ready · Click to replace
                      </span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="drop-icon">
                      <Icon name="upload" size={27} />
                    </div>

                    <strong>
                      Drop your screenshot here
                    </strong>

                    <p>
                      or <span>browse your files</span>
                    </p>

                    <small>
                      PNG, JPG, WEBP · MAX 5 MB
                    </small>
                  </>
                )}
              </div>

              {selectedFile && (
                <button
                  className="remove-file"
                  onClick={removeScreenshot}
                  disabled={busy}
                >
                  <Icon name="close" size={14} />
                  Remove screenshot
                </button>
              )}

              <button
                className="screenshot-btn"
                onClick={generateFromScreenshot}
                disabled={busy || !selectedFile}
              >
                <Icon name="sparkles" size={18} />
                {busy
                  ? 'Analyzing screenshot...'
                  : 'Generate from Screenshot'}
                <Icon name="arrow" size={17} />
              </button>
            </div>

            {/* PHASE 4 AI EDITOR */}
            <div className="upload-area">
              <div className="section-heading">
                <div className="section-icon">
                  <Icon name="wand" size={20} />
                </div>

                <div>
                  <h3>AI Website Editor</h3>
                  <p>
                    Refine your website with a simple prompt.
                  </p>
                </div>
              </div>

              <div className="ai-edit-shell">
                <div className="ai-edit-label">
                  <Icon name="sparkles" size={15} />
                  DESCRIBE YOUR CHANGES
                </div>

                <textarea
                  className="ai-edit-textarea"
                  value={editInstruction}
                  onChange={(e) =>
                    setEditInstruction(e.target.value)
                  }
                  placeholder={
                    'Example: Add a fourth product, ' +
                    'change the heading to purple, ' +
                    'and add customer reviews. ' +
                    'Keep everything else the same.'
                  }
                  rows={5}
                  maxLength={4000}
                  disabled={busy}
                />

                <div className="ai-edit-footer">
                  <span>
                    {hasHtml
                      ? 'Website ready for editing'
                      : 'Generate a website first'}
                  </span>
                  <span>
                    {editInstruction.length}/4000
                  </span>
                </div>
              </div>

              <div className="ai-edit-actions">
                <button
                  className="primary-btn"
                  onClick={editWebsite}
                  disabled={
                    busy ||
                    !hasHtml ||
                    !editInstruction.trim()
                  }
                >
                  <Icon name="sparkles" size={18} />
                  {busy
                    ? 'Applying Changes...'
                    : 'Edit Website with AI'}
                  {!busy && <Icon name="arrow" size={17} />}
                </button>

                <button
                  className="secondary"
                  onClick={undoLastEdit}
                  disabled={
                    busy ||
                    previousHtml === null
                  }
                >
                  <Icon name="undo" size={16} />
                  Undo Last Edit
                </button>
              </div>

              <p className="ai-edit-help">
                AI updates your existing HTML while
                attempting to preserve the original design.
              </p>
            </div>

            {/* STATUS */}
            <div
              className={
                `status ${status.startsWith('Error:')
                  ? 'error'
                  : ''}`
              }
              role="status"
              aria-live="polite"
            >
              <span className="status-dot" />
              {status}
            </div>
          </section>

          {/* LIVE PREVIEW */}
          <section className="panel preview reveal">

            <div className="section-heading preview-heading">
              <div className="section-icon">
                <Icon name="globe" size={20} />
              </div>

              <div>
                <h2>Live Preview</h2>
                <p>Your creation, in real time.</p>
              </div>
            </div>

            <div className="preview-toolbar">
              <div className="device-switch">
                <button
                  className={
                    previewMode === 'desktop'
                      ? 'active'
                      : ''
                  }
                  onClick={() =>
                    setPreviewMode('desktop')
                  }
                >
                  <Icon name="monitor" size={18} />
                  <span>Desktop</span>
                </button>

                <button
                  className={
                    previewMode === 'mobile'
                      ? 'active'
                      : ''
                  }
                  onClick={() =>
                    setPreviewMode('mobile')
                  }
                >
                  <Icon name="phone" size={17} />
                  <span>Mobile</span>
                </button>
              </div>

              <button
                className="download-btn"
                onClick={download}
                disabled={!hasHtml}
              >
                <Icon name="download" size={17} />
                Download HTML
              </button>
            </div>

            <div className="browser-window">
              <div className="browser-top">
                <div className="browser-dots">
                  <i /><i /><i />
                </div>

                <div className="browser-address">
                  <Icon name="globe" size={13} />
                  vision2web / preview
                </div>

                <span className="browser-label">
                  LIVE
                </span>
              </div>

              {hasHtml ? (
                <div
                  className={
                    `preview-container ${previewMode}`
                  }
                >
                  <iframe
                    title="Generated website preview"
                    sandbox="allow-scripts"
                    referrerPolicy="no-referrer"
                    srcDoc={html}
                  />
                </div>
              ) : (
                <div className="placeholder">
                  <div className="placeholder-graphic">
                    <div className="mock-browser">
                      <div className="mock-top">
                        <i /><i /><i />
                      </div>

                      <div className="mock-content">
                        <div className="mock-title" />
                        <div className="mock-line" />
                        <div className="mock-line short" />

                        <div className="mock-cards">
                          <span /><span /><span />
                        </div>
                      </div>
                    </div>

                    <div className="placeholder-sparkle">
                      <Icon name="sparkles" size={25} />
                    </div>
                  </div>

                  <h3>Your canvas awaits</h3>

                  <p>
                    Generate a website or upload a
                    screenshot to see your creation here.
                  </p>
                </div>
              )}
            </div>

            <div className="preview-footer">
              <span>
                <span className="preview-ready-dot" />
                {hasHtml
                  ? 'PREVIEW READY'
                  : 'AWAITING GENERATION'}
              </span>

              <span>RESPONSIVE WORKSPACE</span>
            </div>
          </section>
        </main>

        {/* SOURCE CODE STUDIO */}
        <section className="panel code-panel reveal">
          <div className="code-section-header">
            <div className="section-heading">
              <div className="section-icon code-icon">
                <Icon name="code" size={21} />
              </div>

              <div>
                <h2>Source Code Studio</h2>
                <p>
                  Your website's HTML, ready to explore.
                </p>
              </div>
            </div>

            <div className="code-actions">
              <span className="html-badge">
                HTML5
              </span>

              <button
                className="secondary"
                onClick={copyCode}
                disabled={!hasHtml}
              >
                <Icon
                  name={copied ? 'check' : 'copy'}
                  size={16}
                />
                {copied ? 'Copied' : 'Copy Code'}
              </button>

              <button
                className="code-toggle"
                onClick={() => setShowCode(!showCode)}
                aria-expanded={showCode}
              >
                <Icon name="code" size={17} />
                {showCode
                  ? 'Hide Code'
                  : 'Show HTML Code'}
                <span className="toggle-chevron">
                  {showCode ? '⌃' : '⌄'}
                </span>
              </button>
            </div>
          </div>

          <div
            className={
              `code-expand ${showCode ? 'expanded' : ''}`
            }
          >
            <div className="code-editor-window">
              <div className="code-editor-top">
                <div className="code-editor-dots">
                  <i /><i /><i />
                </div>

                <div className="code-tab">
                  <Icon name="code" size={15} />
                  index.html
                </div>

                <span>
                  {html.split('\n').length} lines
                </span>
              </div>

              <textarea
                className="code-editor"
                value={html}
                onChange={(e) => {
                  setHtml(e.target.value);
                  setPreviousHtml(null);
                  setCopied(false);
                }}
                placeholder={
                  '<!DOCTYPE html>\n' +
                  '<html>\n' +
                  '  <!-- Generated website -->\n' +
                  '</html>'
                }
                spellCheck={false}
                rows={20}
                aria-label="Editable HTML source code"
              />

              <div className="code-editor-bottom">
                <span>
                  <span className="editor-dot" />
                  HTML
                </span>

                <span>
                  UTF-8 · Vision2Web Studio
                </span>
              </div>
            </div>
          </div>

          {!showCode && (
            <div className="code-closed-hint">
              <Icon name="code" size={17} />
              Your generated source code lives here.
              Open the editor to view or customize it.
            </div>
          )}
        </section>

        <footer className="footer">
          <div className="footer-brand">
            <Icon name="sparkles" size={16} />
            Vision2Web Studio
          </div>

          <span>
            From imagination to implementation.
          </span>
        </footer>
      </div>

      {/* ADDITIONAL PHASE 4 STYLING */}
      <style>{`
        .ai-edit-shell {
          border: 1px solid rgba(167,132,255,.26);
          border-radius: 17px;
          background: rgba(7,9,27,.7);
          overflow: hidden;
          transition: border-color .3s, box-shadow .3s;
        }

        .ai-edit-shell:focus-within {
          border-color: rgba(180,140,255,.8);
          box-shadow: 0 0 32px rgba(139,92,246,.15);
        }

        .ai-edit-label {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 16px 18px 0;
          color: #bda4ff;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .ai-edit-textarea {
          display: block;
          width: 100%;
          min-height: 145px;
          padding: 17px 19px;
          border: none;
          outline: none;
          resize: vertical;
          background: transparent;
          color: #f1edff;
          font-size: 13px;
          line-height: 1.8;
        }

        .ai-edit-textarea::placeholder {
          color: #73779a;
        }

        .ai-edit-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 17px;
          border-top: 1px solid rgba(157,140,255,.12);
          color: #898cb2;
          font-size: 10px;
        }

        .ai-edit-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 15px;
        }

        .ai-edit-actions .primary-btn {
          flex: 1;
          min-width: 190px;
        }

        .ai-edit-help {
          margin: 13px 0 0;
          color: #8e91b4;
          font-size: 11px;
          line-height: 1.7;
        }

        @media (max-width: 500px) {
          .ai-edit-actions {
            flex-direction: column;
          }

          .ai-edit-actions .primary-btn,
          .ai-edit-actions .secondary {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
