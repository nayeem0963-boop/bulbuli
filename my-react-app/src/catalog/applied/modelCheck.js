import { output } from './linear.js'

export const RIDES = { observed: [[0,20],[1,35],[3,65]], maxHours:4 }
export const RENTAL_RULES = [{ rate:15,start:0 }, { rate:15,start:20 }, { rate:20,start:15 }]
export const matchesRental = (rule) => RIDES.observed.every(([hours,cost]) => output(rule,hours) === cost)
export const rentalCost = (rule,hours) => hours >= 0 && hours <= RIDES.maxHours ? output(rule,hours) : null
