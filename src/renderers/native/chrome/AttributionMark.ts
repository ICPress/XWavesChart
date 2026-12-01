// XWaves modification, 2026-11-29: independent ICPress/XWaves branding with a permanent Vela text link.
// Rendered by default on every chart. Per the NOTICE file, products may disable it (`renderer.set('attribution', false)`)
// ONLY if they display an equivalent visible attribution elsewhere in their UI, which the
// same file also allows them to restyle or reposition to fit their design.

import { msg } from '../../../core/i18n/message';
import { textOf } from '../../../core/i18n/text';
import type { Translator } from '../../../core/i18n/types';
import { isDarkColor } from '../../../core/color';
import { ICPRESS_DARK, ICPRESS_LIGHT, XWAVES_DARK, XWAVES_LIGHT } from './xwaves-logos';
import { css } from '@luxalgo/vela-ui/css';


/** Where the mark links — the canonical project page. */
export const ATTRIBUTION_URL = 'https://velacharts.dev/?utm_source=vela&utm_medium=attribution';

const STYLE_ID = 'vela-attribution-styles';
const CSS = css`@layer vela.chrome {

/* The whole overlay is transparent and passes chart interactions through; only the credit is a link. */
.vela-attribution {
    display: flex;
    align-items: flex-end;
    justify-content: flex-start;
    gap: 8px;
    pointer-events: none;
}
.vela-attribution .xwaves-credit-group {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    min-width: 0;
    flex: 0 1 auto;
}
.vela-attribution .xwaves-logo-stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: fit-content;
    min-width: 0;
}
.vela-attribution img { display: block; object-fit: contain; object-position: left bottom; max-width: 100%; }
.vela-attribution .icpress-chart-logo {
    height: 35px;
    width: auto;
    opacity: 0.4;
    filter: grayscale(1) brightness(0.8) contrast(0.9);
}
.vela-attribution .xwaves-chart-logo {
    height: 25px;
    width: auto;
    max-width: 100%;
    object-position: right bottom;
    flex: 0 1 auto;
    align-self: flex-end;
}
.vela-attribution .xwaves-vela-credit {
    color: inherit;
    font: 500 11px/1.3 "IBM Plex Sans", system-ui, sans-serif;
    text-decoration: underline;
    pointer-events: auto;
    white-space: normal;
    text-shadow: 0 1px 3px var(--vela-attr-shadow);
    background: var(--xwaves-credit-bg, transparent);
    border-radius: 3px;
    padding: 1px 3px;
}
.vela-attribution .xwaves-vela-credit:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }

}`;

function ensureStyles(doc: Document): void {
    let s = doc.getElementById(STYLE_ID) as HTMLStyleElement | null;
    if (!s) {
        s = doc.createElement('style');
        s.id = STYLE_ID;
        doc.head.appendChild(s);
    }
    s.textContent = CSS;
}

/**
 * Ink for the attribution text — a hard two-way switch on the plot background, never a
 * mid-tone: the credit stays either fully white or fully black.
 */
export function attributionMarkColor(background: string): string {
    return isDarkColor(background) ? '#ffffff' : '#000000';
}

/**
 * Ink + lift for one plot background (call after any theme / `layout.background` change).
 * The shadow flips with the ink: a black mark under a black shadow reads as unswitched mud.
 */
export function applyAttributionMarkTheme(el: HTMLElement, background: string): void {
    const dark = isDarkColor(background);
    el.style.color = dark ? '#ffffff' : '#000000';
    el.style.setProperty('--vela-attr-shadow', dark ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.75)');
    el.style.setProperty('--xwaves-credit-bg', background);
    const icpress = el.querySelector<HTMLImageElement>('.icpress-chart-logo');
    const xwaves = el.querySelector<HTMLImageElement>('.xwaves-chart-logo');
    if (icpress) icpress.src = dark ? ICPRESS_DARK : ICPRESS_LIGHT;
    if (xwaves) xwaves.src = dark ? XWAVES_DARK : XWAVES_LIGHT;
}

/**
 * Build a HOST-supplied mark for the same corner. The string is inserted as HTML inside a
 * positioned wrapper, so plain text renders as plain text and markup renders as markup —
 * it is DEVELOPER-supplied branding, never a place to pass user input through. The
 * wrapper carries no link and no theming of its own beyond the ink color, so the content
 * looks exactly as its author wrote it.
 */
export function createCustomMark(doc: Document, html: string, background: string): HTMLElement {
    const el = doc.createElement('div');
    el.className = 'vela-attribution-custom';
    Object.assign(el.style, {
        position: 'absolute',
        zIndex: '6',
        pointerEvents: 'auto',
        display: 'flex',
        alignItems: 'center',
        lineHeight: '1',
    });
    el.style.color = attributionMarkColor(background);
    el.innerHTML = html;
    // A mark visible on screen belongs in the PNG export too — the renderer rasterizes
    // every `data-vela-screenshot` overlay (a hidden mark is skipped by the rasterizer).
    el.dataset.velaScreenshot = '1';
    return el;
}

/** The mark's tooltip; Vela's name is never translated. */
const ATTRIBUTION_LABEL = msg('chart.attribution', 'Charting by Vela');

/** Re-read the attribution tooltip; the visible project name is never hidden. */
export function relabelAttributionMark(el: HTMLElement, i18n?: Translator | null): void {
    const link = el.querySelector<HTMLAnchorElement>('.xwaves-vela-credit');
    if (!link) return;
    const label = textOf(i18n, ATTRIBUTION_LABEL);
    link.title = label;
    link.setAttribute('aria-label', label);
}

/** Build the two transparent marks and independent upstream credit. The caller owns positioning. */
export function createAttributionMark(doc: Document, background: string, i18n?: Translator | null): HTMLElement {
    ensureStyles(doc);
    const root = doc.createElement('div');
    root.className = 'vela-attribution';
    Object.assign(root.style, { position: 'absolute', zIndex: '6', pointerEvents: 'none' });
    root.dataset.velaScreenshot = '1';
    const group = doc.createElement('div');
    group.className = 'xwaves-credit-group';
    const logoStack = doc.createElement('div');
    logoStack.className = 'xwaves-logo-stack';
    const icpress = doc.createElement('img');
    icpress.className = 'icpress-chart-logo';
    icpress.alt = 'ICPress';
    Object.assign(icpress.style, { height: '35px', width: 'auto', maxWidth: '100%', objectFit: 'contain', flexShrink: '0', opacity: '0.4', filter: 'grayscale(1) brightness(0.8) contrast(0.9)' });
    const link = doc.createElement('a');
    link.className = 'xwaves-vela-credit';
    link.href = ATTRIBUTION_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Charting by Vela';
    const xwaves = doc.createElement('img');
    xwaves.className = 'xwaves-chart-logo';
    xwaves.alt = 'XWaves';
    Object.assign(xwaves.style, { height: '25px', width: 'auto', maxWidth: '100%', objectFit: 'contain', flexShrink: '0' });
    logoStack.append(icpress, xwaves);
    group.append(logoStack, link);
    root.append(group);
    applyAttributionMarkTheme(root, background);
    relabelAttributionMark(root, i18n);
    return root;
}
