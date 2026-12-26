import type { Exhibit } from './types'
export const outcomes: Record<Exhibit, string> = {
  buds: 'Visitors can inspect the case, earbuds and internal battery in one scene.',
  hoy: 'Both languages lead to a room-specific WhatsApp enquiry.',
  coffee: 'Visitors can scrub through the pour in either direction.',
  chicking: 'Diners can narrow the menu by flavour and search within it.',
  giorgio: 'Guests can explore the dining room and browse dishes by course.',
  civic: 'More than 16,000 verifiable documents issued across three languages.',
  rides:
    'The calibrated model reached 0.78 ROC-AUC on held-out trips. Predicting the size of the surcharge remained unreliable.',
  aero: 'Eight parts share the same choices in the configurator, cart and AR preview.',
  bakery: 'The ordering and booking project includes 70 tests.',
  strata: 'One scroll sequence reveals four separately labelled layers.',
  health: 'County teams can access consolidated data for public health decisions.',
  churn: 'Recall reached 0.73 and accuracy reached 92.4%.',
  onyx: 'Six paint finishes carry through to a panoramic cabin tour.',
  aurelia: 'Two walkable properties with a floor plan and 118 automated unit tests.',
  stream: 'Five models compared on more than 100,000 ratings.',
}
export const decisions: Record<Exhibit, [string, string]> = {
  buds: [
    'Split the imported geometry at the seam and rotate the lid around a hinge.',
    'A different case model would need its own seam and hinge coordinates.',
  ],
  hoy: [
    'Keep availability and rates in a small configuration file.',
    'The owner needs to update availability when a room changes hands.',
  ],
  coffee: [
    'Use image sequences for precise control of each frame.',
    'Decoded frames need memory, especially on mobile.',
  ],
  chicking: [
    'Keep the branch hours and menu in local data files.',
    'Changes to prices or hours require a fresh deployment.',
  ],
  giorgio: [
    'Drive the walkthrough from scroll position so visitors set the pace.',
    'The transitions need careful timing on short screens.',
  ],
  civic: [
    'Service approvals vary by department. Versioned workflows let each service follow its own route.',
    'A shared workflow engine reduces duplicate logic, but each change needs a clear record of which version an application follows.',
  ],
  rides: [
    'Only use information available before pickup. Split trips by time and calibrate the classifier.',
    'A future trip is harder to predict than a random held-out record. A time split gives a more realistic test.',
  ],
  aero: [
    'Use one material specification for the web viewer and AR, and load AR code on demand.',
    'The first AR launch needs an extra download. Visitors who only configure the shoe avoid that cost.',
  ],
  bakery: [
    'Validate prices on the server and use serializable transactions when a table is reserved.',
    'Conflicting bookings may need a retry. That is preferable to confirming the same table twice.',
  ],
  strata: [
    'Generate the can from a profile curve and synchronize its layers with scroll position.',
    'Procedural geometry gives precise control over the reveal. It also requires tuning the camera and labels for small screens.',
  ],
  health: [
    'Bring county health data into one platform so the team can analyse it together.',
    'A shared view makes comparison easier. Differences in how each source defines a measure still need to be checked.',
  ],
  churn: [
    'Use SMOTE to address class imbalance and compare four model families, including XGBoost.',
    'A model that predicts everyone stays scores 86% accuracy. Recall shows how many departures it actually catches.',
  ],
  onyx: [
    'Keep the selected paint colour while switching from the exterior model to a panoramic cabin.',
    'A panorama shows interior details efficiently but limits the viewer to selected seating positions.',
  ],
  aurelia: [
    'Link a dollhouse cutaway to eye-level rooms and a floor plan.',
    'Photographic textures and furniture increase the load on mobile devices, so the tour includes a lighter mode.',
  ],
  stream: [
    'Compare neighborhood and matrix factorization models against MovieLens ratings.',
    'Low average prediction error does not guarantee useful recommendations for a new viewer with few ratings.',
  ],
}

export const roles: Record<Exhibit, string> = {
  buds: '3D modelling and interaction',
  hoy: 'Bilingual rental listings and enquiries',
  coffee: 'Scroll animation and drink configurator',
  chicking: 'Menu search and interactive product display',
  giorgio: 'Restaurant redesign and motion direction',
  civic: 'Service workflows, payments and record search',
  rides: 'Trip analysis, feature engineering and model evaluation',
  onyx: 'Vehicle configurator, inventory and viewing requests',
  aurelia: '3D walkthrough, room navigation and enquiry flow',
  aero: 'Material rendering, pricing, cart and AR',
  bakery: 'Menu, order management and reservations',
  strata: 'Scroll choreography, geometry and labels',
  health: 'County health data integration and reporting',
  churn: 'Class balancing, model comparison and evaluation',
  stream: 'Recommendation models and error analysis',
}
