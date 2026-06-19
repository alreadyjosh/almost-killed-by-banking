export const DEPARTMENTS = [
  { id: 'DISD',  name: 'Service Desk',              year: 1, sem: 1, color: '#4488ff', pa: 'marc',    team: ['marc','salvatore','lucia','hugo'] },
  { id: 'CDAN',  name: 'Data Warehouse',             year: 1, sem: 2, color: '#44bbaa', pa: 'koray',   team: ['koray','andreas','tim','markusP','thomas','ilonka'] },
  { id: 'DIAC',  name: 'Application Management',     year: 2, sem: 3, color: '#bb44aa', pa: 'sabrina', team: ['sabrina','simon','vuko','marcF','victor','blertim'] },
  { id: 'DIIA',  name: 'Automation & Integration',    year: 2, sem: 4, color: '#ffaa44', pa: 'taulant', team: ['taulant','konsti','beat','schneidi','beni','petros','kevin'] },
  { id: 'SPRACH', name: 'Sprachaufenthalt',           year: 3, sem: 5, color: '#44cc44', pa: null,      team: [] },
  { id: 'DDPA',  name: 'Product & Assets',            year: 3, sem: 6, color: '#cc6644', pa: 'florian', team: ['florian','jan','christoph','isabelle','maren','martin'] },
  { id: 'DIIA2', name: 'Automation & Integration',    year: 4, sem: 7, color: '#ffaa44', pa: 'taulant', team: ['taulant','konsti','schneidi','beni','kevin','petros'] },
  { id: 'WUNSCH', name: 'Wunscheinsatz',              year: 4, sem: 8, color: '#ff44ff', pa: null,      team: [] },
];

export const DESK_CLUSTERS = [
  { x: -7, z: 6 },
  { x: -7, z: 15 },
  { x: -7, z: 24 },
  { x:  7, z: 6 },
  { x:  7, z: 15 },
  { x:  7, z: 24 },
];

export const SEAT_OFFSETS = [
  { dx: -0.85, dz: -1.65, rotY: 0 },
  { dx:  0.85, dz: -1.65, rotY: 0 },
  { dx: -0.85, dz:  1.65, rotY: Math.PI },
  { dx:  0.85, dz:  1.65, rotY: Math.PI },
];

export function getSeatWorldPos(clusterIdx, seatIdx) {
  const c = DESK_CLUSTERS[clusterIdx];
  const s = SEAT_OFFSETS[seatIdx];
  return { x: c.x + s.dx, z: c.z + s.dz, rotY: s.rotY };
}
