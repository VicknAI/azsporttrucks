import { staggeredWheelSets, stances, type Configuration, type View } from './manifest';

export type StudioPack = {
  root: string;
  fixedAppearance?: boolean;
  paintScene?: boolean;
  /** Newer studio sets can include a roof mask without a separate full-cab mask. */
  roofMask?: 'rear-hardtop' | 'cab-roof' | 'none';
  /** This pack includes an aligned mask below the lower body molding. */
  rockerPaint?: boolean;
  /** Single two-tone layout clipped to painted metal in this view. */
  rockerOnly?: 'mask' | { path: string; offsets: Record<string, number> };
  solidOnly?: boolean;
  rimMount?: {
    hubs: readonly (readonly [cx: number, cy: number, rx: number, ry: number, tilt: number, direction: number])[];
    openings?: string;
    rise?: Record<string, number>;
  };
  bodyDrop?: {
    edge: string; drop2: number; drop4: number; frame: number;
    /** Empty rows above the roof available to extend the studio backdrop. */
    sky?: number;
    /** Optional start of the body outline with the air dam extended or tucked. */
    airDam?: readonly [extended: string, tucked: string];
    /** Contact shadow in fixed floor coordinates at full drop. */
    frameShadow?: string;
  };
  upperCab?: string;
  /** Precisely traced missing body paint, in this pack's source coordinates. */
  paintMaskExtension?: string;
  /** Fill background leaks between the tires and lowered fenders in scene coordinates. */
  wheelWellShadows?: Partial<Record<Configuration['stance'], string>>;
  /** Place only the metal rims from wheelScenes over the stock studio scene. */
  wheelFaces?: {
    source: [cx: number, cy: number, rx: number, ry: number];
    target: [cx: number, cy: number, rx: number, ry: number];
    tilt?: number;
  }[];
  /** Reveal the fixed tire and floor behind the translated wheel arches. */
  loweredWheels?: {
    openings: string;
    /** The liner follows the fender while the gaps follow the fixed tire outlines. */
    liner: string;
    gaps: string;
    offsets: Record<string, number>;
    faces: NonNullable<StudioPack['wheelFaces']>;
  };
  /** Additional cab coverage in source coordinates, bounded by the body paint mask. */
  cabMaskExtension?: string;
  /** Extra center-band coverage, clipped to painted metal at each ride height. */
  centerBandMaskExtension?: {
    path: string;
    stanceOffsets: Record<string, number>;
  };
  /** Extra tint regions within the painted body, aligned to the selected stance. */
  paintRepairs?: {
    offsets: Record<string, number>;
    paths: Partial<Record<'center-band' | 'cab', string>>;
  };
  /** Static details drawn above paint, clipped by trusted SVG shapes in pack coordinates. */
  detailOverlay?: {
    file: string;
    clipPath: string;
    offset: [number, number];
    size: [number, number];
    saturation?: number;
    /** Keep base-scene details from covering a selected replacement wheel scene. */
    baseSceneOnly?: boolean;
  };
  stanceRoots?: Record<string, string>;
  openTopStanceRoots?: Record<string, string>;
  wheelScenes?: Record<string, Record<string, string>>;
  openTopWheelScenes?: Record<string, Record<string, string>>;
  openTopRoot?: string;
  width: number;
  height: number;
  viewport: [number, number, number, number];
  shadow: { cx: number; cy: number; rx: number; ry: number };
  stanceScale?: number;
  wheels: {
    file: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[];
};

// The inserts are rendered from 3D geometry for each axle and camera.
// Each row contains one axle's side, front-quarter and rear-quarter views.
// The Scottsdale includes a fourth view for the C10's opposite rear camera.
function renderStaggeredRims(c: Configuration, pack: StudioPack, prefix: string, view: View) {
  const mount = pack.rimMount;
  if (!mount?.hubs.length) return '';
  const set = staggeredWheelSets.find((option) => option.id === c.wheelId);
  if (!set) return '';
  const id = `${prefix}-rims`;
  const columns = set.style.id === 'uc143' ? 4 : 3;
  const column = view === 'side' ? 0 : view === 'front-quarter' ? 1 : mount.hubs[0][5] > 0 ? 2 : 3;
  const defs = `<defs>
    <image id="${id}-sheet" href="/designer/wheels/staggered-v2/${set.id}.webp" width="${104 * (columns + 1)}" height="416"/>
    <clipPath id="${id}-bead"><circle r="103"/></clipPath>
    <linearGradient id="${id}-shade" x2="0" y2="1">
      <stop stop-color="#09090c" stop-opacity="${c.stance === 'frame' ? .89 : c.stance === 'drop4' ? .36 : .16}"/>
      <stop offset="${c.stance === 'frame' ? .64 : .38}" stop-color="#09090c" stop-opacity="0"/>
    </linearGradient>
  </defs>`;
  const rims = mount.hubs.map(([x, y, rx, ry, tilt], axle) => {
    // Mount on the original bead, retaining a strip of rubber on the far tire.
    const scale = (set.diameter + 1) / 16 * (rx / ry < 0.55 ? .95 : 1);
    return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${rx * scale / 100} ${ry * scale / 100})" clip-path="url(#${id}-bead)">
      <circle r="103" fill="#161619"/>
      <use href="#${id}-sheet" transform="scale(${column ? 2 : 1} 1)" x="${column ? -104 * (column + 1.5) : -104}" y="${-104 - axle * 208}"/>
      <circle r="103" fill="url(#${id}-shade)"/>
    </g>`;
  });
  const faces = `<g data-layer="staggered-rims" data-wheel="${set.id}">${defs}${rims.join('')}</g>`;
  if (!mount.openings) return faces;
  const rise = mount.rise?.[c.stance] ?? 0;
  return `<clipPath id="${id}-arches"><path d="${mount.openings}" transform="translate(0 -${rise})"/></clipPath><g clip-path="url(#${id}-arches)">${faces}</g>`;
}

/** Composite supplied raster artwork; geometry and masks belong to the asset pack. */
export function renderStudio(
  c: Configuration,
  pack: StudioPack,
  prefix: string,
  view: View,
  ariaLabel: string,
): string {
  const { width, height } = pack;
  const openTop = c.roof === 'Top off' && Boolean(pack.openTopRoot);
  const root = openTop
    ? pack.openTopStanceRoots?.[c.stance] ?? pack.openTopRoot!
    : pack.stanceRoots?.[c.stance] ?? pack.root;
  const wheelScenes = openTop ? pack.openTopWheelScenes : pack.wheelScenes;
  const wheelScene = wheelScenes?.[c.wheelId]?.[c.stance] ??
    (pack.rimMount ? wheelScenes?.['street-temp']?.[c.stance] : undefined);
  const overlay = pack.detailOverlay?.baseSceneOnly && wheelScene ? undefined : pack.detailOverlay;
  const detailTone = overlay?.saturation === undefined ? ''
    : `<filter id="${prefix}-detail-tone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${overlay.saturation}"/></filter>`;
  const detailOverlay = overlay
    ? `<g data-layer="detail-overlay"><defs><clipPath id="${prefix}-detail-clip" clipPathUnits="userSpaceOnUse">${overlay.clipPath}</clipPath>${detailTone}</defs><image href="${overlay.file}" x="${overlay.offset[0]}" y="${overlay.offset[1]}" width="${overlay.size[0]}" height="${overlay.size[1]}" clip-path="url(#${prefix}-detail-clip)"${detailTone ? ` filter="url(#${prefix}-detail-tone)"` : ''}/></g>`
    : '';
  if (pack.paintScene) {
    const shadow = pack.wheelWellShadows?.[c.stance];
    const wells = shadow ? `<path data-layer="wheel-well-shadow" fill="#111213" d="${shadow}"/>` : '';
    const lowered = pack.loweredWheels;
    const offset = lowered?.offsets[c.stance];
    const fixedTires = lowered && offset !== undefined;
    const faces = wheelScene && (fixedTires ? lowered.faces : pack.wheelFaces);
    const scene = wheelScene && !faces ? wheelScene : `${root}/studio.png`;
    const rims = faces
      ? `<g data-layer="wheel-faces"><defs><image id="${prefix}-rims" href="${wheelScene}" width="${width}" height="${height}"/></defs>${faces.map(({ source, target, tilt }, index) => {
          const [sx, sy, sw, sh] = source;
          const [cx, cy, rx, ry] = target;
          const id = `${prefix}-rim-${index}`;
          const rotation = tilt ? ` transform="rotate(${tilt} ${cx} ${cy})"` : '';
          return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g${rotation} clip-path="url(#${id})"><use href="#${prefix}-rims" transform="translate(${cx} ${cy}) scale(${rx / sw} ${ry / sh}) translate(${-sx} ${-sy})"/></g>`;
        }).join('')}</g>`
      : '';
    const wheels = fixedTires
      ? `<g data-layer="grounded-wheels"><clipPath id="${prefix}-openings"><path d="${lowered.openings}" transform="translate(0 ${offset})"/></clipPath><clipPath id="${prefix}-liner"><path d="${lowered.liner}" transform="translate(0 ${offset})"/></clipPath><g clip-path="url(#${prefix}-openings)"><image href="${openTop ? pack.openTopRoot : pack.root}/studio.png" width="${width}" height="${height}"/><path d="${lowered.gaps}" fill="#09090b" clip-path="url(#${prefix}-liner)"/>${rims}</g></g>`
      : rims;
    const rocker = c.paintMode === 'Two-tone' && (pack.rockerOnly || (c.twoToneStyle === 'Rocker' && pack.rockerPaint));
    const rockerClip = pack.rockerOnly === 'mask' ? undefined : pack.rockerOnly;
    const cabPath = pack.upperCab;
    const masks = pack.solidOnly || cabPath ? ['paint'] : [
      'paint', ...(pack.rockerOnly ? [] : ['center-band']),
      ...(pack.roofMask ? [] : ['cab']),
      ...(pack.roofMask === 'none' ? [] : ['roof']),
      ...(rocker && !rockerClip ? ['rocker'] : []),
    ];
    const hardtop = pack.openTopRoot || pack.roofMask === 'rear-hardtop';
    const roofColor = hardtop
      ? c.roof === 'Body-color top' ? c.color : c.roof === 'Black top' ? '#171717' : '#e5e7e7'
      : c.roofColor;
    const roofTint = hardtop ? c.roof !== 'Top off' : c.contrastRoof;
    const maskDefinitions = masks.map((name) => {
      const extension = roofTint && pack.cabMaskExtension && (name === 'cab' || name === 'roof')
        ? `<path d="${pack.cabMaskExtension}" fill="white" mask="url(#${prefix}-paint-mask)"/>`
        : '';
      const paintExtension = name === 'paint' && pack.paintMaskExtension
        ? `<path d="${pack.paintMaskExtension}" fill="white"/>`
        : '';
      const band = pack.centerBandMaskExtension;
      const bandOffset = band?.stanceOffsets[c.stance];
      const bandExtension = name === 'center-band' && band && bandOffset !== undefined
        ? `<g mask="url(#${prefix}-paint-mask)"><path d="${band.path}" transform="translate(0 ${bandOffset})" fill="white"/></g>`
        : '';
      return `<mask id="${prefix}-${name}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" style="mask-type:alpha"><image href="${root}/${name}-mask.png" width="${width}" height="${height}"/>${paintExtension}${extension}${bandExtension}</mask>`;
    }).join('');
    const cabDefinition = cabPath && c.paintMode === 'Two-tone'
      ? `<clipPath id="${prefix}-upper-cab-mask"><path d="${cabPath}"/></clipPath>`
      : '';
    const rockerDefinition = rocker && rockerClip
      ? `<clipPath id="${prefix}-rocker-mask"><path d="${rockerClip.path}" transform="translate(0 ${rockerClip.offsets[c.stance] ?? 0})"/></clipPath>`
      : '';
    const tint = (name: string, color: string) => {
      const channels = [1, 3, 5].map(
        (i) => Number.parseInt(color.slice(i, i + 2), 16) / 255,
      );
      const filter = `<filter id="${prefix}-${name}-tint" color-interpolation-filters="sRGB"><feComponentTransfer>${channels.map((n, i) => `<feFunc${['R', 'G', 'B'][i]} type="table" tableValues="0 ${n / 3} ${(n * 2) / 3} ${n} ${c.finish === 'Gloss' ? 1 : n + (1 - n) * 0.45}"/>`).join('')}</feComponentTransfer></filter>`;
      const clipped = name === 'upper-cab' || (name === 'rocker' && rockerClip);
      const mask = clipped ? 'paint' : name;
      const layer = `${filter}<g mask="url(#${prefix}-${mask}-mask)"><use href="#${prefix}-texture" filter="url(#${prefix}-${name}-tint)"/></g>`;
      const repairs = pack.paintRepairs;
      const path = name === 'center-band' || name === 'cab' ? repairs?.paths[name] : undefined;
      if (path && repairs) {
        const id = `${prefix}-${name}-repair`;
        const offset = repairs.offsets[c.stance] ?? 0;
        return `${layer}<clipPath id="${id}"><path d="${path}" transform="translate(0 ${offset})"/></clipPath><g clip-path="url(#${id})"><g mask="url(#${prefix}-paint-mask)"><use href="#${prefix}-texture" filter="url(#${prefix}-${name}-tint)"/></g></g>`;
      }
      return clipped ? `<g clip-path="url(#${prefix}-${name}-mask)">${layer}</g>` : layer;
    };
    // Keep the floor and wheels at their original coordinates. Move the
    // painted body and its trim together, clipped at the wheel openings.
    const drop = pack.bodyDrop;
    const shift = drop && (c.stance === 'drop2' || c.stance === 'drop4' || c.stance === 'frame') ? drop[c.stance] : 0;
    const mounted = renderStaggeredRims(c, pack, prefix, view);
    let ground = '';
    if (drop && shift) {
      const framed = c.stance === 'frame';
      const lip = drop.airDam?.[framed ? 1 : 0] ?? '';
      const seam = drop.sky ? 5 : 0;
      const edge = `${lip}${drop.edge} V${seam} H0 Z`;
      // Extend only the empty studio backdrop into the strip vacated above
      // the cab. The unshifted roof would otherwise show through at full drop.
      const scale = drop.sky ? Math.max(1, (shift + seam) / (drop.sky - seam)) : 1;
      const sky = drop.sky
        ? `<use href="#${prefix}-ground" transform="translate(0 ${shift + seam}) scale(1 -${scale}) translate(0 -${seam})"/>`
        : '';
      const contact = framed && drop.frameShadow
        ? `<filter id="${prefix}-contact" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="4"/></filter><path d="${drop.frameShadow}" fill="#0c0c0e" filter="url(#${prefix}-contact)"/>`
        : '';
      ground = `<defs><clipPath id="${prefix}-body"><path d="${edge}"/></clipPath></defs><image${sky ? ` id="${prefix}-ground"` : ''} href="${scene}" width="${width}" height="${height}"/>${sky}${mounted}${contact}<g data-drop="${shift}" transform="translate(0 ${shift})" clip-path="url(#${prefix}-body)">`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${pack.viewport.join(' ')}" role="img" aria-label="${ariaLabel} customizable studio artwork"><defs><image id="${prefix}-texture" href="${root}/paint-texture.png" width="${width}" height="${height}"/>${maskDefinitions}${cabDefinition}${rockerDefinition}</defs>${ground}<image data-layer="reference-artwork" href="${scene}" width="${width}" height="${height}"/>${wells}<g data-layer="paint-mask">${tint('paint', c.color)}${c.paintMode === 'Two-tone' ? tint(cabPath ? 'upper-cab' : rocker ? 'rocker' : 'center-band', c.secondaryColor) : ''}</g><g data-layer="roof">${roofTint ? tint(!hardtop && c.cabPaint === 'Roof and pillars' ? 'cab' : 'roof', roofColor) : ''}</g>${detailOverlay}${wheels}${ground ? '</g>' : mounted}</svg>`;
  }
  if (pack.fixedAppearance) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${pack.viewport.join(' ')}" role="img" aria-label="${ariaLabel} red and white reference artwork"><image data-layer="reference-artwork" href="${root}/studio.png" width="${width}" height="${height}"/>${detailOverlay}</svg>`;
  }
  const body = `${root}/body.png`;
  const offset =
    (stances.find((s) => s.id === c.stance)?.offset || 0) *
    (pack.stanceScale ?? width / 800);
  const frontTrim = view === 'rear-quarter' ? c.trim.tailgate : c.trim.grille;
  const image = (file: string, extra = '') =>
    `<image href="${file}" width="${width}" height="${height}" ${extra}/>`;
  const filter = (id: string, color: string) => {
    const channels = [1, 3, 5].map(
      (i) => Number.parseInt(color.slice(i, i + 2), 16) / 255,
    );
    return `<filter id="${prefix}-${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${channels.map((n, i) => `<feFunc${['R', 'G', 'B'][i]} type="table" tableValues="0 ${(n * 0.23).toFixed(4)} ${(n * 0.63).toFixed(4)} ${n.toFixed(4)} ${Math.min(1, n + (c.finish === 'Gloss' ? 0.34 : 0.13)).toFixed(4)}"/>`).join('')}</feComponentTransfer></filter>`;
  };
  const masks = [
    'paint',
    'secondary',
    'roof',
    'grille',
    'bumper',
    'center-band',
    'cab',
  ];
  const tint = (name: string, color: string) =>
    `${filter(name, color)}<g mask="url(#${prefix}-${name}-mask)"><use href="#${prefix}-source" filter="url(#${prefix}-${name})"/></g>`;
  const trimColor = (value: string) =>
    value === 'Body color' ? c.color : '#24272c';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${pack.viewport.join(' ')}" role="img" aria-label="${ariaLabel} studio artwork study"><defs>
    ${image(body, `id="${prefix}-source"`)}
    <radialGradient id="${prefix}-studio"><stop stop-color="#3b424c"/><stop offset="1" stop-color="#14181e"/></radialGradient>
    ${masks.map((name) => `<mask id="${prefix}-${name}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" style="mask-type:alpha">${image(`${root}/${name}-mask.png`)}</mask>`).join('')}
    </defs><rect x="${pack.viewport[0]}" y="${pack.viewport[1]}" width="${pack.viewport[2]}" height="${pack.viewport[3]}" fill="url(#${prefix}-studio)"/>
    <ellipse cx="${pack.shadow.cx}" cy="${pack.shadow.cy}" rx="${pack.shadow.rx}" ry="${pack.shadow.ry}" fill="#000" opacity=".38"/>
    <g data-layer="tires-and-wheels">${pack.wheels.map((w) => `<image href="${root}/${w.file}" x="${w.x - w.width / 2}" y="${w.y - w.height / 2}" width="${w.width}" height="${w.height}"/>`).join('')}</g>
    <g transform="translate(0 ${offset})"><g data-layer="vehicle-body"><use href="#${prefix}-source"/></g>
    <g data-layer="paint-mask">${tint('paint', c.color)}${c.paintMode === 'Two-tone' ? tint(c.twoToneStyle === 'Center band' ? 'center-band' : 'secondary', c.secondaryColor) : ''}</g>
    <g data-layer="roof">${c.contrastRoof ? tint(c.cabPaint === 'Roof and pillars' ? 'cab' : 'roof', c.roofColor) : ''}</g>
    <g data-layer="trim">${frontTrim === 'Black' || frontTrim === 'Body color' ? tint('grille', trimColor(frontTrim)) : ''}${c.trim.bumper === 'Black' || c.trim.bumper === 'Body color' ? tint('bumper', trimColor(c.trim.bumper)) : ''}</g></g>${detailOverlay}</svg>`;
}
