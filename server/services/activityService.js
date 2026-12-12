import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ actorId, action, entityType, entityId, description }) => {
  try {
    await ActivityLog.create({
      actor: actorId,
      action,
      entityType,
      entityId,
      description,
    });
  } catch {
    // Activity logging should never break primary request flow
  }
};
