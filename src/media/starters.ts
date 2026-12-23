import civic from './starters/civic-starter.mp4?inline'
import rides from './starters/rides-starter.mp4'
import onyx from './starters/onyx-starter.mp4'
import aurelia from './starters/aurelia-starter.mp4'
import aero from './starters/aero-starter.mp4'
import strata from './starters/strata-starter.mp4'
import health from './starters/health-starter.mp4'
import churn from './starters/churn-starter.mp4'
import stream from './starters/stream-starter.mp4'

// Only the opening clip travels with the page. Load later clips ahead of the
// gallery without competing with the opening artwork on slow connections.
export const starters: Record<string, string> = {
  civic,
  rides,
  onyx,
  aurelia,
  aero,
  strata,
  health,
  churn,
  stream,
}
