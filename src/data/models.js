// Contratos de datos para futura persistencia. No implican que exista una base de datos.
export const Country = { id: 'string', name: 'string', slug: 'string', description: 'string', imageUrl: 'string' }
export const City = { id: 'string', countryId: 'string', name: 'string', slug: 'string' }
export const Guide = { id: 'string', cityId: 'string', name: 'string', languages: 'string[]', bio: 'string', specialties: 'string[]', experienceIds: 'string[]', verifiedAt: 'ISO date | null', demo: 'boolean' }
export const Experience = { id: 'string', cityId: 'string', title: 'string', description: 'string', durationMinutes: 'number | null', indicativePrice: 'number | null', currency: 'string | null', availability: 'unknown | confirmed by WAYLO' }
export const GuideRequest = { id: 'string', travelerName: 'string', email: 'string', destinationCityId: 'string | null', preferences: 'string', status: 'pending | reviewing | assigned | confirmed', createdAt: 'ISO date' }
export const GuideAssignment = { id: 'string', requestId: 'string', guideId: 'string', assignedBy: 'admin id', status: 'proposed | confirmed', assignedAt: 'ISO date' }
