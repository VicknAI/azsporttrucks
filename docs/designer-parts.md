# Parts and build inquiries

[Recommended Parts for This Build](/design#build-parts) offers one engine package and one chassis per design. Customers can also ask for help with neither selected. The designer saves catalog IDs with the truck and resolves the names for sharing, review, and the offline build sheet.

The chassis list comes from `lib/chassis-data.ts`. The designer checks the model and the entire year group against the guide. Ride height changes the order of suggestions. Lowered Blazers need a separate fitment review because the guide covers 4×4 chassis. The black category illustration uses the [TCI C10 Pro-Touring chassis](https://totalcostinvolved.com/product/1963-1987-chevy-c10-truck-pro-touring-chassis/) as its reference. The manufacturer’s listed price differs from the guide, so the designer offers that package by quote. Confirm the selling price before displaying a figure.

The existing quote service receives the request type, engine package with drivetrain and SKU, and chassis name in the project description. These details appear in the notification and private review. Parts inquiries omit the budget and timeline questions. If the service is unavailable, the customer can send a prepared email.

## Measuring inquiries

The designer pushes these events to the existing Google Tag Manager data layer.

| Event | Trigger |
| --- | --- |
| `designer_quote_start` | The visitor opens a parts or full-build inquiry. |
| `designer_quote_received` | The quote service confirms receipt and returns a reference. |
| `designer_email_draft` | The fallback prepares an email. Delivery is unknown. |

Each event includes `quote_type` (`parts` or `build`) and `part_interest` (`engine`, `chassis`, `both`, or `none`). The event fields exclude contact details, free text, and request references.

Once the container forwards the events, compare sessions with a confirmed request against sessions that started an inquiry, grouped by quote type. Report drafts separately. Sales and booked builds require follow-up records from the shop.
