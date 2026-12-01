// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { applyAttributionMarkTheme, attributionMarkColor, createAttributionMark, createCustomMark } from '../src/renderers/native/chrome/AttributionMark';
import { ICPRESS_DARK, ICPRESS_LIGHT, XWAVES_DARK, XWAVES_LIGHT } from '../src/renderers/native/chrome/xwaves-logos';

describe('attributionMarkColor', () => {
    it('is white on dark chart backgrounds', () => {
        expect(attributionMarkColor('#151619')).toBe('#ffffff');
        expect(attributionMarkColor('#000000')).toBe('#ffffff');
        expect(attributionMarkColor('rgb(30, 32, 38)')).toBe('#ffffff');
    });

    it('is black on light chart backgrounds', () => {
        expect(attributionMarkColor('#ffffff')).toBe('#000000');
        expect(attributionMarkColor('#f8fafc')).toBe('#000000');
        expect(attributionMarkColor('#fff')).toBe('#000000');
        expect(attributionMarkColor('rgb(240, 240, 240)')).toBe('#000000');
    });

    it('switches with no mid-tone in between as the background brightens', () => {
        const ramp = ['#101010', '#404040', '#606060', '#a0a0a0', '#d0d0d0', '#ffffff'];
        const inks = ramp.map((bg) => attributionMarkColor(bg));
        expect(new Set(inks)).toEqual(new Set(['#ffffff', '#000000']));
        expect(inks[0]).toBe('#ffffff');
        expect(inks[inks.length - 1]).toBe('#000000');
        // one crossover only — never white → gray → black
        const flips = inks.filter((ink, i) => i > 0 && ink !== inks[i - 1]).length;
        expect(flips).toBe(1);
    });
});

describe('attribution mark screenshot opt-in', () => {
    // The PNG export rasterizes only overlays tagged `data-vela-screenshot`; a mark
    // that loses the tag silently vanishes from every exported chart.
    it('the built-in mark opts into the PNG export', () => {
        const mark = createAttributionMark(document, '#151619');
        expect(mark.dataset.velaScreenshot).toBe('1');
    });

    it('a host-supplied custom mark opts in the same way', () => {
        const mark = createCustomMark(document, 'ACME', '#151619');
        expect(mark.dataset.velaScreenshot).toBe('1');
    });
});

describe('XWaves default chart branding', () => {
    it('shows both transparent brands and a separate, always-visible upstream link', () => {
        const mark = createAttributionMark(document, '#0E141F');
        const icpress = mark.querySelector<HTMLImageElement>('.icpress-chart-logo')!;
        const xwaves = mark.querySelector<HTMLImageElement>('.xwaves-chart-logo')!;
        const credit = mark.querySelector<HTMLAnchorElement>('.xwaves-vela-credit')!;
        expect(icpress.alt).toBe('ICPress');
        expect(icpress.src).toBe(ICPRESS_DARK);
        expect(xwaves.alt).toBe('XWaves');
        expect(xwaves.src).toBe(XWAVES_DARK);
        expect(credit.href).toContain('https://velacharts.dev/');
        expect(credit.textContent).toBe('Charting by Vela');
        expect(credit.title).toBe('Charting by Vela');
        expect(mark.style.pointerEvents).toBe('none');
        expect(document.getElementById('vela-attribution-styles')?.textContent).toContain('height: 50px');
        expect(document.getElementById('vela-attribution-styles')?.textContent).toContain('height: 25px');
        applyAttributionMarkTheme(mark, '#ffffff');
        expect(icpress.src).toBe(ICPRESS_LIGHT);
        expect(xwaves.src).toBe(XWAVES_LIGHT);
        expect(credit.textContent).toBe('Charting by Vela');
    });
});
