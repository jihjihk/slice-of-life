// Mapping of NYC neighborhoods to boroughs
export const BOROUGH_MAP = {
  // Manhattan
  'Noho': 'manhattan',
  'NoHo': 'manhattan',
  'East Village': 'manhattan',
  'West Village': 'manhattan',
  'South Village': 'manhattan',
  'Greenwich Village': 'manhattan',
  'LES': 'manhattan',
  'Lower East Side': 'manhattan',
  'UES': 'manhattan',
  'Upper East Side': 'manhattan',
  'UWS': 'manhattan',
  'Upper West Side': 'manhattan',
  'Midtown': 'manhattan',
  'Midtown East': 'manhattan',
  'Midtown West': 'manhattan',
  'Chelsea': 'manhattan',
  'Gramercy': 'manhattan',
  'Flatiron': 'manhattan',
  'Herald Square': 'manhattan',
  'FiDi': 'manhattan',
  'Financial District': 'manhattan',
  'Tribeca': 'manhattan',
  'SoHo': 'manhattan',
  'East Harlem': 'manhattan',
  'Harlem': 'manhattan',
  'Central Park North': 'manhattan',
  'Central Park': 'manhattan',
  'Meatpacking District': 'manhattan',
  'Hudson Yards': 'manhattan',
  'Times Square': 'manhattan',
  'Hell\'s Kitchen': 'manhattan',

  // Brooklyn
  'Williamsburg': 'brooklyn',
  'Bushwick': 'brooklyn',
  'Greenpoint': 'brooklyn',
  'East Williamsburg': 'brooklyn',
  'DUMBO': 'brooklyn',
  'Brooklyn Heights': 'brooklyn',
  'Park Slope': 'brooklyn',
  'South Slope': 'brooklyn',
  'Prospect Heights': 'brooklyn',
  'Prospect Park': 'brooklyn',
  'Brooklyn Bridge Park': 'brooklyn',
  'Gowanus': 'brooklyn',
  'Red Hook': 'brooklyn',
  'Ridgewood': 'brooklyn',

  // Queens
  'Astoria': 'queens',
  'LIC': 'queens',
  'Long Island City': 'queens',
  'Maspeth': 'queens',
  'Roosevelt Island': 'queens',

  // Bronx
  'Bronx': 'bronx',

  // Staten Island
  'Staten Island': 'staten island',

  // Union Square spans multiple neighborhoods
  'Union Square': 'manhattan'
};

export function getBorough(neighborhood) {
  if (!neighborhood) return 'unknown';

  // Try exact match first
  const borough = BOROUGH_MAP[neighborhood];
  if (borough) return borough;

  // Try case-insensitive match
  const lowerNeighborhood = neighborhood.toLowerCase();
  for (const [key, value] of Object.entries(BOROUGH_MAP)) {
    if (key.toLowerCase() === lowerNeighborhood) {
      return value;
    }
  }

  // Default to checking if it contains borough names
  if (lowerNeighborhood.includes('brooklyn')) return 'brooklyn';
  if (lowerNeighborhood.includes('queens')) return 'queens';
  if (lowerNeighborhood.includes('bronx')) return 'bronx';
  if (lowerNeighborhood.includes('manhattan')) return 'manhattan';

  return 'unknown';
}
