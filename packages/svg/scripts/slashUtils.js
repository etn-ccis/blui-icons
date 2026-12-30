#!/usr/bin/env node

'use strict';

const DEFAULT_SLASH_COLOR = 'currentColor';

const SLASH_PATH = 'M2.22 2.21 L0.80 3.63 L20.40 23.23 L21.82 21.81 Z';
const GAP_PATH = 'M3.64 0.79 L2.22 2.21 L21.82 21.81 L23.24 20.39 Z';
const CLIP_BAND_PATH = 'M-24.36 -27.21 L-27.20 -24.37 L48.40 51.23 L51.24 48.39 Z';

/**
 * Injects a vector clipping mask into an SVG string:
 *   1. Wraps all existing icon paths in <g clip-path="url(#slash-clip)">
 *      so the icon is cut out in both the gap and the gray slash band.
 *   2. Appends only the gray slash polygon on top — the gap is left as empty
 *      canvas (transparent), matching the same technique used in
 *      theme_light_dark.svg where the space between moon and sun is unpainted.
 *
 * Uses clipPath + evenodd instead of <mask> for React Native compatibility
 * (react-native-svg renders <mask> contents as visible elements).
 *
 * @param {string} svg - Raw SVG file contents.
 * @returns {string} Modified SVG string.
 */
function applySlashMask(svg) {
    let result = svg;

    result = result
        .replace(/<clipPath\b[^>]*\bid=["']slash-clip["'][^>]*>[\s\S]*?<\/clipPath>/gi, '')
        .replace(/<mask\b[^>]*\bid=["']slash-mask["'][^>]*>[\s\S]*?<\/mask>/gi, '')
        .replace(
            /<[^>]+\b(?:data-name=["']slash-(?:overlay|highlight)["']|id=["'](?:slash-clip|slash-mask)["'])[^>]*\/?>/gi,
            ''
        )
        .replace(/\n/g, '')
        .trim();

    const svgMatch = result.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
    if (!svgMatch) return result;

    const svgOpen = result.match(/<svg\b[^>]*>/i)?.[0];
    if (!svgOpen) return result;

    let inner = svgMatch[1].trim();
    inner = inner
        .replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/gi, (defsBlock) => {
            const defsInner = defsBlock
                .replace(/^<defs\b[^>]*>/i, '')
                .replace(/<\/defs>$/i, '')
                .trim();
            result = result.replace(defsBlock, `<defs>${defsInner}</defs>`);
            return '';
        })
        .trim();

    const currentSvg = result.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/i);
    inner = currentSvg ? currentSvg[1].trim() : inner;

    let defsInner = '';
    const defsMatch = inner.match(/<defs\b[^>]*>([\s\S]*?)<\/defs>/i);
    if (defsMatch) {
        defsInner = defsMatch[1].trim();
        inner = inner.replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/i, '').trim();
    }

    const clipD = `M0 0 L24 0 L24 24 L0 24 Z ${CLIP_BAND_PATH}`;
    const clip = `<clipPath id="slash-clip"><path d="${clipD}" clip-rule="evenodd" fill-rule="evenodd"/></clipPath>`;
    const defs = `<defs>${defsInner}${clip}</defs>`;

    return `${svgOpen}${defs}<g clip-path="url(#slash-clip)">${inner}</g><path data-name="slash-overlay" d="${SLASH_PATH}" fill="${DEFAULT_SLASH_COLOR}"/></svg>`;
}

module.exports = { applySlashMask, SLASH_PATH, GAP_PATH, CLIP_BAND_PATH, DEFAULT_SLASH_COLOR };
