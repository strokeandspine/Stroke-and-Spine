// The iOS build hides dose calculators flagged `dosing: true`; keep that list explicit.
export default ({ IR, ok }) => {
  const dosing = IR.calcs.filter(c => c.dosing).map(c => c.id).sort().join(',');
  ok(dosing === 'heparin,lytic,macd,y90', 'dosing calculators flagged: ' + dosing);
};
