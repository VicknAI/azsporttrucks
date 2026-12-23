import { staggeredWheelSets, stances, type Configuration, type View } from './manifest';

export type WheelPhotoMount = {
  faces: readonly (readonly [file: string, cx: number, cy: number, rx: number, ry: number, tilt: number])[];
  /** Sample the same clean rim from a full studio scene for both axles. */
  source?: readonly [cx: number, cy: number, rx: number, ry: number];
  /** The arch stencil can be traced at stock height or at full drop. */
  openings?: string;
  liner?: string;
  offset?: number;
  drop?: number;
  mirror?: boolean;
};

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
  /** Wheel ID, then stance. Some Blazers have different tires when lowered. */
  wheelPhotos?: Record<string, Record<string, WheelPhotoMount>>;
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
  /** Limit contrasting paint to the cab sheet metal as the body moves. */
  cabBoundary?: { path: string; glass: string; offsets: Record<string, number> };
  /** Lower contour and contact shadow in the laying-frame scene. */
  frameFloor?: { edge: string; shadow: string; strength: number };
  /** Extra center-band coverage, clipped to painted metal at each ride height. */
  centerBandMaskExtension?: {
    path: string;
    stanceOffsets: Record<string, number>;
  };
  /** Cover center-band seams with a separate pass over the body paint. */
  centerBandRepair?: { path: string; offsets: Record<string, number> };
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

// Project one design onto both fixed hubs. The deeper rear barrel is visible
// from the quarter views. The body clipping path hides the tops when lowered.
function renderStaggeredRims(c: Configuration, pack: StudioPack, prefix: string) {
  const mount = pack.rimMount;
  if (!mount?.hubs.length) return '';
  const set = staggeredWheelSets.find((option) => option.id === c.wheelId);
  if (!set) return '';
  const torq = set.style.id === 'vn215';
  const black = set.style.id === 'u121';
  const polished = set.style.id === 'uc144';
  const scottsdale = set.style.id === 'uc143';
  const id = `${prefix}-rims`;
  const gradient = (name: string, colors: string[], horizontal = false) =>
    `<linearGradient id="${id}-${name}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
  const repeat = (count: number, shape: string, offset = 0) => Array.from({ length: count }, (_, i) =>
    `<g transform="rotate(${offset + 360 * i / count})">${shape}</g>`).join('');
  const chrome = `url(#${id}-chrome)`;
  const metal = `url(#${id}-metal)`;
  const spokes = torq
    ? '<path d="M-9 -17 Q-9 -51 -21 -87 Q0 -94 21 -87 Q9 -51 9 -17 Z"/>'
    : '<path d="M-15 -22 Q-9 -31 -8 -44 L-8 -72 Q-8 -81 -14 -85 H14 Q8 -81 8 -72 L8 -44 Q9 -31 15 -22 Z"/>';
  // The UC144 has six broad polished spokes. The Scottsdale has ten
  // rectangular slots around a recessed silver center.
  const face = polished
    ? `<circle r="82" fill="none" stroke="${chrome}" stroke-width="6"/>
       ${repeat(6, `<path d="M-27 -30 L-15 -51 Q-13 -55 -14 -63 L-16 -76 Q-17 -80 -27 -81 V-88 H27 V-81 Q17 -80 16 -76 L14 -63 Q13 -55 15 -51 L27 -30 Z" fill="url(#${id}-polish)" stroke="#bab9b9" stroke-width="1.4"/>`)}
       <circle r="43" fill="url(#${id}-polish)"/>`
    : scottsdale
    ? `<circle r="83" fill="url(#${id}-silver)"/>
       ${repeat(10, '<path d="M-9 -77 Q0 -79 9 -77 Q12 -77 11 -74 L10 -69 Q10 -67 7 -67 Q0 -68 -7 -67 Q-10 -67 -10 -69 L-11 -74 Q-12 -77 -9 -77 Z" fill="#262529" stroke="#f7f6f4" stroke-width="1.3"/>')}
       <circle r="60" fill="url(#${id}-silver)" stroke="#949499" stroke-width="2"/>
       <circle r="55" fill="none" stroke="#f6f6f4" stroke-width="2"/>`
    : `<use href="#${id}-spokes"/><circle r="${torq ? 31 : 34}" fill="${metal}"/>`;
  const defs = `<defs>
    ${gradient('chrome', ['827f7e','fffcf6','cccac8','ffffff','444246','797777','fefdfa','b0adac','fffcf7'])}
    ${gradient('polish', ['8b8988','e4e3e2','f8f9fb','a1a1a6','ececee','bfbfc2','fefefe'], true)}
    ${gradient('silver', ['acadb3','e3e4e7','c8c9ce','b0b1b5','eeeeee'])}
    ${gradient('barrel', ['18191e','49494e','dad9d9','9b9899','252329','7e7b7a','dfdeda','928e8c'])}
    ${gradient('rotor', ['19191d','484748','686461','86807b','4e4946'])}
    ${gradient('metal', black ? ['09090c','28282c','050507','141418','434448','111114'] :
      torq ? ['212126','444349','79777a','56555a','28282d'] :
        ['242429','78777b','48474b','4f4e52','9c9999','2e2d31'], true)}
    <radialGradient id="${id}-shade" cx="50%" cy="75%" r="78%"><stop offset=".38" stop-color="#09090c" stop-opacity="0"/><stop offset="1" stop-color="#040507" stop-opacity=".63"/></radialGradient>
    <linearGradient id="${id}-arch-shadow" x2="0" y2="1"><stop offset=".2" stop-color="#070709" stop-opacity=".76"/><stop offset=".56" stop-color="#070709" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}-cap" cx="26%" cy="32%" r="70%"><stop stop-color="#fff"/><stop offset=".46" stop-color="#dededc"/><stop offset=".74" stop-color="#948e89"/><stop offset="1" stop-color="#e9e6e4"/></radialGradient>
    <clipPath id="${id}-dish"><circle r="82"/></clipPath>
    <clipPath id="${id}-opening"><circle r="89"/></clipPath>
    <g id="${id}-spokes" fill="${metal}" stroke="${black ? '#09090c' : '#222125'}" stroke-width="1.6">${repeat(torq ? 5 : 10, spokes)}</g>
    <g id="${id}-lugs"><circle cy="-25" r="6.3" fill="#131318"/><circle cy="-25" r="4" fill="${polished ? '#28262b' : chrome}" stroke="#767579"/></g>
  </defs>`;

  const rims = mount.hubs.map(([x, y, rx, ry, tilt, direction], axle) => {
    // A little rubber stays visible beyond the lip on the narrow far wheel.
    const scale = (set.diameter + 1) / 16 * (rx / ry < 0.55 ? 0.95 : 1);
    const dish = axle ? 79 : 83;
    const width = axle ? set.rear : set.front;
    const depth = direction * (width - 6) * 5;
    const angle = (axle ? 19 : -6) + (torq ? 0 : 6) + (polished ? 30 : 0);
    return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${rx * scale / 100} ${ry * scale / 100})">
      <circle r="102" fill="#141416" stroke="#242426" stroke-width="3"/>
      <circle r="98" fill="url(#${id}-barrel)" stroke="${chrome}" stroke-width="4"/>
      <circle r="92" fill="none" stroke="${chrome}" stroke-width="2"/>
      <g clip-path="url(#${id}-opening)">
        <circle cx="${depth}" r="${dish}" fill="#111115" stroke="${chrome}" stroke-width="3"/>
        <g transform="translate(${depth} 0)">
          <g transform="translate(${direction * 8} 0) scale(${20 / set.diameter})">
            <circle r="57" fill="url(#${id}-rotor)" stroke="#29282a" stroke-width="3"/>
            <circle r="49" fill="none" stroke="#aba29a" stroke-opacity=".36"/>
            <circle r="34" fill="#302e2e" stroke="#585554" stroke-width="2"/>
            <path d="M40 -32 Q70 -31 62 20 L46 30 L38 13 Z" fill="#353336"/>
          </g>
          <g transform="scale(${dish / 82}) rotate(${angle})" clip-path="url(#${id}-dish)">
            ${polished || scottsdale ? '' : `<use href="#${id}-spokes" transform="translate(${direction * 7} 2)" opacity=".42"/>`}
            ${face}
            ${polished || scottsdale ? `<circle r="31" fill="${chrome}" stroke="#6e6d6c" stroke-width="2"/>` : ''}
            ${repeat(5, `<use href="#${id}-lugs"/>`, torq ? 36 : 18)}
          </g>
          <g transform="translate(${-direction * 6} 0)">
            <circle r="${torq ? 17 : 14.5}" fill="${chrome}" stroke="#232329" stroke-width="2"/>
            <circle r="11" fill="url(#${id}-cap)" stroke="#928f8d" stroke-width="1.5"/>
          </g>
        </g>
        <circle r="89" fill="url(#${id}-shade)"/>
      </g>
      <path d="M-74 61 A96 96 0 0 0 70 66" fill="none" stroke="#fffdfa" stroke-width="2.2"/>
      ${c.stance === 'frame' ? `<circle r="102" fill="url(#${id}-arch-shadow)"/>` : ''}
    </g>`;
  });
  const faces = `<g data-layer="staggered-rims" data-wheel="${set.id}">${defs}${rims.join('')}</g>`;
  return clipToFenders(mount, c, id, faces);
}

function clipToFenders(mount: NonNullable<StudioPack['rimMount']>, c: Configuration, id: string, faces: string) {
  if (!mount.openings) return faces;
  const rise = mount.rise?.[c.stance] ?? 0;
  return `<clipPath id="${id}-arches"><path d="${mount.openings}" transform="translate(0 -${rise})"/></clipPath><g clip-path="url(#${id}-arches)">${faces}</g>`;
}

function renderWheelPhotos(c: Configuration, pack: StudioPack, prefix: string) {
  const mount = pack.wheelPhotos?.[c.wheelId]?.[c.stance];
  if (!mount?.faces.length) return '';
  const id = `${prefix}-photos`;
  const drop = Math.min(48, mount.drop ?? 0);
  const arches = mount.openings
    ? `<clipPath id="${id}-arches"><path d="${mount.openings}" transform="translate(0 ${mount.offset ?? 0})"/></clipPath>` : '';
  const liner = mount.liner ? `<path fill="#111213" d="${mount.liner}"/>` : '';
  // Full-scene donors are mapped into the same unit circle as isolated photos.
  const [sx, sy, sw, sh] = mount.source ?? [0, 0, 1, 1];
  const bounds = mount.source
    ? `x="${-sx / sw}" y="${-sy / sh}" width="${pack.width / sw}" height="${pack.height / sh}"`
    : 'x="-1" y="-1" width="2" height="2"';
  // Work in a unit circle for each face. The dark shoulder hides the white
  // lettering on the original sidewall, leaving the tread and contact patch intact.
  const faces = mount.faces.map(([file, x, y, rx, ry, tilt]) =>
    `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${mount.mirror ? -rx : rx} ${ry})">
      <ellipse rx="1.09" ry="1.065" fill="#161619"/>
      <image href="${file}" ${bounds} preserveAspectRatio="none" clip-path="url(#${id}-face)"/>
      <ellipse rx="1.09" ry="1.065" fill="url(#${id}-shade)"/>
    </g>`).join('');
  return `<defs>
    ${arches}
    <clipPath id="${id}-face"><circle r="1"/></clipPath>
    <linearGradient id="${id}-shade" x2="0" y2="1">
      <stop offset="${drop / 120}" stop-color="#05060a" stop-opacity=".65"/>
      <stop offset="${.35 + drop / 120}" stop-color="#05060a" stop-opacity=".06"/>
      <stop offset="1" stop-color="#05060a" stop-opacity=".12"/>
    </linearGradient>
  </defs><g data-layer="wheel-photos"${arches ? ` clip-path="url(#${id}-arches)"` : ''}>${liner}${faces}</g>`;
}

// The original lowered packs have cut lines from moving the body over the
// floor. Blend in the same floor just below them, outside the truck only.
function renderFrameFloor(floor: NonNullable<StudioPack['frameFloor']>, prefix: string) {
  const id = `${prefix}-floor`;
  const bounds = 'x="0" y="254" width="768" height="210"';
  return `<defs>
    <filter id="${id}-feather" filterUnits="userSpaceOnUse" ${bounds}><feGaussianBlur stdDeviation="1.25"/></filter>
    <mask id="${id}-clip" maskUnits="userSpaceOnUse" ${bounds}>
      <path d="${floor.edge} V470 H0 Z" fill="white" filter="url(#${id}-feather)"/>
    </mask>
    <filter id="${id}-soft" filterUnits="userSpaceOnUse" ${bounds}><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="${id}-contact" filterUnits="userSpaceOnUse" ${bounds}><feGaussianBlur stdDeviation="2.5"/></filter>
    <linearGradient id="${id}-ends">
      <stop stop-color="white" stop-opacity="0"/><stop offset=".07" stop-color="white"/>
      <stop offset=".93" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id}-blend" maskUnits="userSpaceOnUse" ${bounds}>
      <path d="${floor.edge}" fill="none" stroke="url(#${id}-ends)" stroke-width="42" filter="url(#${id}-soft)"/>
    </mask>
    <path id="${id}-shadow" d="${floor.shadow}" fill="none" stroke="#090a0e" stroke-linejoin="round" stroke-linecap="round"/>
  </defs><g data-layer="frame-floor" mask="url(#${id}-clip)">
    <g mask="url(#${id}-blend)"><use href="#${prefix}-scene" transform="translate(0 -186) scale(1 1.28)"/></g>
    <use href="#${id}-shadow" stroke-width="19" opacity="${.72 * floor.strength}" filter="url(#${id}-soft)"/>
    <use href="#${id}-shadow" stroke-width="6" opacity="${.92 * floor.strength}" filter="url(#${id}-contact)"/>
  </g>`;
}

// The lowered cutouts have a second outline just outside the roof. Blend
// the intact original cab into the backdrop, ending above the wheel wells.
function renderCabSource(pack: StudioPack, prefix: string, offset: number) {
  if (!offset) return '';
  const id = `${prefix}-cab-source`;
  return `<defs>
    <image id="${id}" href="${pack.root}/studio.png" width="${pack.width}" height="${pack.height}"/>
    <filter id="${id}-fade" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="19"/></filter>
    <mask id="${id}-blend" maskUnits="userSpaceOnUse" x="0" y="-${offset}" width="768" height="${offset + 220}">
      <rect x="106" y="-80" width="562" height="250" fill="white" filter="url(#${id}-fade)"/>
    </mask>
  </defs><g transform="translate(0 ${offset})" mask="url(#${id}-blend)">
    <use href="#${id}" transform="translate(0 2) scale(1 -2)"/>
    <use href="#${id}"/>
  </g>`;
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
  const tireScene = pack.rimMount ? wheelScenes?.['street-temp']?.[c.stance] : undefined;
  const wheelScene = wheelScenes?.[c.wheelId]?.[c.stance] ?? tireScene;
  const overlay = pack.detailOverlay?.baseSceneOnly && wheelScene ? undefined : pack.detailOverlay;
  const detailTone = overlay?.saturation === undefined ? ''
    : `<filter id="${prefix}-detail-tone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${overlay.saturation}"/></filter>`;
  const detailOverlay = overlay
    ? `<g data-layer="detail-overlay"><defs><clipPath id="${prefix}-detail-clip" clipPathUnits="userSpaceOnUse">${overlay.clipPath}</clipPath>${detailTone}</defs><image href="${overlay.file}" x="${overlay.offset[0]}" y="${overlay.offset[1]}" width="${overlay.size[0]}" height="${overlay.size[1]}" clip-path="url(#${prefix}-detail-clip)"${detailTone ? ` filter="url(#${prefix}-detail-tone)"` : ''}/></g>`
    : '';
  if (pack.paintScene) {
    const floor = c.stance === 'frame' && pack.frameFloor;
    const cab = pack.cabBoundary;
    const cabOffset = cab?.offsets[c.stance] ?? 0;
    const shadow = pack.wheelWellShadows?.[c.stance];
    const lowered = pack.loweredWheels;
    const offset = lowered?.offsets[c.stance];
    const fixedTires = lowered && offset !== undefined;
    const drop = pack.bodyDrop;
    // Lowered 1973–75 Blazers restore their tires over the painted scene.
    // Mount photos on that final tire layer, inside its moving fender clip.
    const photos = renderWheelPhotos(c, pack, prefix);
    const sceneDetails = renderCabSource(pack, prefix, cabOffset)
      + (shadow ? `<path data-layer="wheel-well-shadow" fill="#111213" d="${shadow}"/>` : '')
      + (fixedTires || drop ? '' : photos);
    const faces = wheelScene && wheelScene !== tireScene && (fixedTires ? lowered.faces : pack.wheelFaces);
    const scene = wheelScene && !faces ? wheelScene : (tireScene ?? `${root}/studio.png`);
    const rims = faces
      ? `<g data-layer="wheel-faces"><defs><image id="${prefix}-rims" href="${wheelScene}" width="${width}" height="${height}"/></defs>${faces.map(({ source, target, tilt }, index) => {
          const [sx, sy, sw, sh] = source;
          const [cx, cy, rx, ry] = target;
          const id = `${prefix}-rim-${index}`;
          const rotation = tilt ? ` transform="rotate(${tilt} ${cx} ${cy})"` : '';
          if (tireScene) {
            // Fade only the rubber around the rim. Keep the metal opaque so
            // the stock lip can't peek through the smaller 18-inch wheel.
            return `<defs>
              <radialGradient id="${id}-edge"><stop offset=".89" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
              <mask id="${id}" maskUnits="userSpaceOnUse" x="${cx - rx}" y="${cy - ry}" width="${2 * rx}" height="${2 * ry}">
                <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}-edge)"/>
              </mask>
            </defs><g${rotation} mask="url(#${id})"><use href="#${prefix}-rims" transform="translate(${cx} ${cy}) scale(${rx / sw} ${ry / sh}) translate(${-sx} ${-sy})"/></g>`;
          }
          return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><g${rotation} clip-path="url(#${id})"><use href="#${prefix}-rims" transform="translate(${cx} ${cy}) scale(${rx / sw} ${ry / sh}) translate(${-sx} ${-sy})"/></g>`;
        }).join('')}</g>`
      : '';
    const wheels = fixedTires
      ? `<g data-layer="grounded-wheels"><clipPath id="${prefix}-openings"><path d="${lowered.openings}" transform="translate(0 ${offset})"/></clipPath><clipPath id="${prefix}-liner"><path d="${lowered.liner}" transform="translate(0 ${offset})"/></clipPath><g clip-path="url(#${prefix}-openings)"><image href="${openTop ? pack.openTopRoot : pack.root}/studio.png" width="${width}" height="${height}"/><path d="${lowered.gaps}" fill="#09090b" clip-path="url(#${prefix}-liner)"/>${rims}${photos}</g></g>`
      : rims && pack.rimMount ? clipToFenders(pack.rimMount, c, `${prefix}-rims`, rims) : rims;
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
      if (cab && (name === 'paint' || (name === 'cab' && roofTint))) {
        // Reference the paint silhouette directly inside the cab mask. A
        // nested mask can stay blank when its image finishes loading last,
        // leaving a body-colored line along the crown until the view changes.
        const outline = name === 'cab' ? cab.path : `M0 -${cabOffset}H${width}V${height}H0Z ${cab.glass}`;
        const silhouette = (part: 'paint' | 'cab') =>
          `<image href="${root}/${part}-mask.png" width="${width}" height="${height}"/>`;
        const coverage = name === 'cab'
          ? `<g clip-path="url(#${prefix}-paint-edge)">${silhouette('cab')}${silhouette('paint')}</g>`
          : silhouette('paint');
        return `<clipPath id="${prefix}-${name}-edge"><path d="${outline}" clip-rule="evenodd" transform="translate(0 ${cabOffset})"/></clipPath>
          <mask id="${prefix}-${name}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" style="mask-type:alpha">
            <g clip-path="url(#${prefix}-${name}-edge)">${coverage}</g>
          </mask>`;
      }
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
      if (name === 'center-band' && pack.centerBandRepair) {
        const { path, offsets } = pack.centerBandRepair;
        const id = `${prefix}-${name}-repair`;
        const offset = offsets[c.stance] ?? 0;
        return `${layer}<clipPath id="${id}"><path d="${path}" transform="translate(0 ${offset})"/></clipPath><g clip-path="url(#${id})"><g mask="url(#${prefix}-paint-mask)"><use href="#${prefix}-texture" filter="url(#${prefix}-${name}-tint)"/></g></g>`;
      }
      return clipped ? `<g clip-path="url(#${prefix}-${name}-mask)">${layer}</g>` : layer;
    };
    // The 3100 paint mask includes the stock cap emblems. At stock height
    // cover those with the new wheels. When lowered, move only the painted
    // body and trim over the stationary wheels and floor.
    const shift = drop && (c.stance === 'drop2' || c.stance === 'drop4' || c.stance === 'frame') ? drop[c.stance] : 0;
    const mounted = (drop ? photos : '') + renderStaggeredRims(c, pack, prefix);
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
    const base = `<image data-layer="reference-artwork" href="${scene}" width="${width}" height="${height}"${floor ? ` id="${prefix}-scene"` : ''}/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${pack.viewport.join(' ')}" role="img" aria-label="${ariaLabel} customizable studio artwork"><defs><image id="${prefix}-texture" href="${root}/paint-texture.png" width="${width}" height="${height}"/>${maskDefinitions}${cabDefinition}${rockerDefinition}</defs>${ground}${base}${sceneDetails}<g data-layer="paint-mask">${tint('paint', c.color)}${c.paintMode === 'Two-tone' ? tint(cabPath ? 'upper-cab' : rocker ? 'rocker' : 'center-band', c.secondaryColor) : ''}</g><g data-layer="roof">${roofTint ? tint(!hardtop && c.cabPaint === 'Roof and pillars' ? 'cab' : 'roof', roofColor) : ''}</g>${detailOverlay}${wheels}${ground ? '</g>' : mounted}${floor ? renderFrameFloor(floor, prefix) : ''}</svg>`;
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
