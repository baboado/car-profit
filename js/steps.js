// The steps a car goes through. These return a changed copy and never touch his price guess.
export const STATUSES = ['watching', 'won', 'lost', 'fixing', 'forSale', 'sold'];
const before = { won: 'watching', lost: 'watching', fixing: 'won', forSale: 'fixing', sold: 'forSale' };
const fromAuction = ['won-fees', 'won-transport'];
const otherCosts = (car) => (car.costs ?? []).filter((c) => !fromAuction.includes(c.id));

export const auctionCost = (car, id) => car.costs?.find((c) => c.id === id)?.amount ?? null;

export function markWon(car, paid, fees, transport) {
  const costs = [
    { id: 'won-fees', type: 'fees', amount: fees },
    { id: 'won-transport', type: 'transport', amount: transport },
  ].filter((c) => c.amount);
  const status = car.status === 'watching' || car.status === 'lost' ? 'won' : car.status;
  return { ...car, status, paid, costs: [...costs, ...otherCosts(car)] };
}

export const markSold = (car, price, fees, date) => ({ ...car, status: 'sold', sale: { price, fees: fees ?? 0, date } });

export const canStepBack = (car) => car.status in before;
// Going back from Won removes the price paid. Going back from Sold removes the sale.
export function stepBack(car) {
  const next = { ...car, status: before[car.status] };
  if (car.status === 'won') return { ...next, paid: null, bought: null, costs: otherCosts(car) };
  if (car.status === 'sold') return { ...next, sale: null };
  return next;
}

export function saveCost(car, cost) {
  const costs = car.costs ?? [];
  return { ...car, costs: costs.some((c) => c.id === cost.id) ? costs.map((c) => (c.id === cost.id ? cost : c)) : [...costs, cost] };
}
export const removeCost = (car, id) => ({ ...car, costs: (car.costs ?? []).filter((c) => c.id !== id) });

// A part is "bought" when a cost with its id exists, so the two can never disagree.
export const partCostId = (partId) => 'part-' + partId;
export const partCost = (car, partId) => car.costs?.find((c) => c.id === partCostId(partId));
export const removePart = (car, partId) => ({ ...removeCost(car, partCostId(partId)), parts: (car.parts ?? []).filter((p) => p.id !== partId) });
