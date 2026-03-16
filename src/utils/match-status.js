import { MATCHE_STATUS } from "../validations/match.validation.js";

export function getMatchStatus(startTime, endTime, now = new Date()) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error("Invalid date format for startTime or endTime");
  }

  if (now < start) {
    return MATCHE_STATUS.SCHEDULED;
  }

  if (now >= end) {
    return MATCHE_STATUS.FINISHED;
  }

  return MATCHE_STATUS.LIVE;
};

export async function syncMatchStatus (match, updatedStatus) {
  const nextStatus = getMatchStatus(match.startTime, match.endTime);

  if (!nextStatus) {
    return match.status;
  }

  if (match.status !== nextStatus) {
    await updatedStatus(nextStatus);
    match.status = nextStatus;
  }

  return match.status;
};
