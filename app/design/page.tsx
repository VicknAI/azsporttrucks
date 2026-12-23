import { Designer } from '@/components/designer/designer';
import { pageMetadata, siteUrl } from '@/lib/seo';
import './designer.css';

export const metadata = pageMetadata({
  path: '/design',
  title: 'Classic Truck Color Visualizer & Build Designer | AZ Sport Trucks',
  description: 'Visualize classic Chevy 3100, C10, K10, K5 Blazer, OBS, Ford pickup and 1979 Bronco paint colors. Try solid and two-tone finishes, compare four views, and share your build with AZ Sport Trucks.',
});

export default function DesignPage() {
  return (
    <Designer>
      <section className="designer-guide" aria-labelledby="designer-guide-title">
        <div className="designer-guide-intro">
          <p className="eyebrow">FROM AN IDEA TO YOUR NEXT BUILD</p>
          <h2 id="designer-guide-title">Classic truck color visualizer</h2>
          <p>See how a new paint scheme could look before planning your build. The AZ Sport Trucks designer lets you compare body colors, solid and two-tone paint layouts, and contrasting roofs on classic pickups, Blazers, and Broncos. Try a factory-inspired combination or make it your own.</p>
        </div>
        <div className="designer-guide-columns">
          <div>
            <h3>Choose your classic truck</h3>
            <p>Try the 1947–1955 Chevrolet 3100, including the 1955 First Series. Choose a solid color or paint the upper cab separately. Compare the stock wheels, 18″ or 20″ American Racing Torq Thrust II, and 20″ chrome COYS C-70 XL Forged at stock height, 2″ lower, 4″ lower, or laying frame.</p>
            <p>Explore studio previews for 1967–1987 Chevrolet C10 two-wheel-drive and K10 four-wheel-drive pickups, 1969–1994 full-size Chevrolet Blazers, the Chevrolet OBS regular cab short box, 1978–1979 Ford F-100 and F-150 pickups, and the 1979 Ford Bronco. Both Ford pickup models support solid and two-tone paint in gloss or satin, plus a contrasting cab roof and pillars. The 1978 pickup previews show the Custom-style round-headlight front end; the 1979 pickup previews use rectangular headlights.</p>
            <p>Choose an earlier C10 or K10 as 1967, 1968, 1969–1970, or 1971–1972. The paired years share the same preview artwork. Square-body C10 and K10 choices each cover seven groups: 1973–1974, 1975–1976, 1977–1979, 1980, 1981–1982, 1983–1984, and 1985–1987. The 1977–1979 Custom Deluxe-style truck pairs round headlights and a dark grille with tan/white paint. The 1980 Silverado-style truck has single rectangular headlights and a silver grille. Later groups show the angular hood and fenders and stacked rectangular headlights, including bumper-mounted front signals on the 1981–1982 preview. Try the white 1981–1982, navy/silver 1983–1984, or black 1985–1987 reference looks.</p>
            <p>Both square-body ranges offer four views, solid and two-tone paint, chrome molding, and wheel options. C10 previews start at a factory-style two-wheel-drive height with street tires. All 1973–1987 C10 groups also offer the silver US Mag UC143 Scottsdale in staggered 20″ and 22″ sets. Their contrasting cab treatment colors the roof and cab back while the door window frames retain the body color. In 1987, two-wheel-drive trucks were designated R10 and four-wheel-drive trucks V10; they are included in the 1985–1987 C10 and K10 groups here. The 1967 and 1968 C10s and K10s offer Rocker two-tone paint below the lower body crease. On 1967–1972 C10 and K10 pickups, contrasting cab color covers the roof and pillars. 1969–1975 K5 options include different hardtop colors and a top-off view. Compare the pictured stance with 2-inch lower, 4-inch lower, or laying frame; lowered K5 previews use street tires with Street, Torq Thrust II, and Rocket Racing Attack wheel choices.</p>
            <p>For an early K5 Blazer, choose 1969–1970 or 1971–1972. Each pair shares its preview artwork. The 1973–1974 K5 group and separate 1975 Blazer start with teal/white paint, a factory-style height and thin-whitewall street tires. Their full hardtop can be white, black, body color, or removed to reveal blue upholstery and a white roll bar. Compare the original wheel covers with Baja or KMC wheels, or choose a lowered stance with street wheels.</p>
            <p>Choose a 1976–1980, 1981–1988, or 1989–1991 K5 to paint the rear hardtop separately from the steel front cab. The 1992–1994 full-size Blazer has a fixed roof. These later Blazers keep the pictured ride height.</p>
            <p>Every C10 and K5 offers the 20″ chrome COYS C-70 XL Forged. Select it under Wheels &amp; tires, then switch to a three-quarter view to see the deeper rear lip and thin white tire stripe. Nick can confirm fitment for your build.</p>
            <p>Choose Chevrolet OBS for a 1988–2002 GMT400 regular cab short box with a Fleetside bed. Try solid paint or contrasting rockers and pick a cab roof color. Compare stock height, a 2-inch or 4-inch drop, and laying frame. Compare the stock wheels with the American Racing VN215 Torq Thrust II or US Mag’s gunmetal and black Ramblers, polished OBS, and silver Scottsdale.</p>
            <p>The 1979 Bronco offers a white, black, or body-color rear hardtop and a Top off option. The fixed steel front cab stays body color. Try its blue/white reference paint or your own colors, with black vinyl upholstery and the pictured lifted stance. Compare the original white wheels with polished or black American Racing Baja wheels and raw-machined KMC Impact Monoblock or Beadlock wheels.</p>
          </div>
          <div>
            <h3>Design, compare, and share</h3>
            <ol>
              <li>Choose a manufacturer, model, and year or year group under Vehicle.</li>
              <li>Open Paint &amp; finish to try a body color, gloss or satin finish, and a solid or two-tone layout.</li>
              <li>Compare side, front three-quarter, rear three-quarter, and straight-front views.</li>
                <li>Open Parts &amp; pricing to compare engine packages and chassis for your truck. Add your choices to the build or ask Nick for help.</li>
                <li>Save, share or download your design with your selected parts. Choose Get parts pricing for a parts inquiry or Quote my full build to discuss the entire project.</li>
            </ol>
          </div>
        </div>
        <p className="designer-guide-note">Screen colors and artwork are illustrative. Confirm final paint, parts and fitment for your truck. <a href="#build-parts">Ask Nick about parts pricing or a full build.</a></p>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'AZ Sport Trucks Classic Truck Color Visualizer',
        url: `${siteUrl}/design`,
        description: 'Compare paint colors, solid and two-tone layouts, and four views of classic Chevrolet and Ford trucks.',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and a modern web browser.',
        isAccessibleForFree: true,
        publisher: { '@type': 'Organization', name: 'AZ Sport Trucks', url: `${siteUrl}/` },
      }) }} />
    </Designer>
  );
}
