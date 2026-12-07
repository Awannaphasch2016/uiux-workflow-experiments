/** Public API of the domain layer. See README.md. */
export * from './types';
export * from './errors';
export * from './money';
export * from './dates';
export { sha256Hex, randomToken, newId } from './hash';
export { mutating, makeCtx } from './core';
export * from './permissions';
export * from './auth';
export * from './settings';
export * from './catalog';
export {
  receiveLot, setLotCost, correctLotQty, correctLotDate, listLotsAwaitingCost, adjustOut, adjustIn, listAdjustments,
  onHand, fifoLots, allocateFifo, allocsCost, movementCost, ADJUST_REASON_LABEL,
  type LotView, type ReceiveInput, type AdjustOutInput, type AdjustInInput, type AdjustmentView,
} from './stock';
export * from './orders';
export * from './reports';
export * from './import';
export * from './quotations';
export { latestIssued, currentRevision, revisionLabel, confirmedTotal, refundDue } from './quotationCalc';
export * from './payments';
export * from './customerLink';
export * from './surveys';
export * from './workorders';
export * from './audit';
export * from './pdpa';
export * from './emptyDb';
export * from './seed';
export { setClock, withClock, adminCtx, ctxOf } from './fixtures';
export * from './locate';
export { normalizePhone, isValidTaxId, isHttpUrl, MAX_PRICE, MAX_PAYMENT, MAX_QTY } from './validation';
