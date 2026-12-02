// The learning catalogue's cards, completed with the modes that are defined outside the (protected)
// catalogue file: the Pro Coder courses and the Adventure Run's Number Dash and Pattern Run.
import { withCourseModes } from '../courses/courseModes.js'
import { withAdventureModes } from '../games/bouncy-hop/adventureModes.js'

export const withLiveModes = (entry) => withAdventureModes(withCourseModes(entry))
