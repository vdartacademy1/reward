export const calculateWorkingExperienceMonths = (joinDate?: string): number => {
  if (!joinDate) return 0;
  const join = new Date(joinDate);
  if (isNaN(join.getTime())) return 0;
  const now = new Date();
  let months = (now.getFullYear() - join.getFullYear()) * 12;
  months += now.getMonth() - join.getMonth();
  // If join day is later than today, subtract one month
  if (now.getDate() < join.getDate()) months -= 1;
  return Math.max(0, months);
};

export const formatJoinDate = (joinDate?: string) => {
  if (!joinDate) return 'Unknown';
  const d = new Date(joinDate);
  if (isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

/**
 * Nominee Eligibility Rules for Credo Awards:
 * - Must have 3+ months of service
 * - Cannot have already won this award (check previous votes/awards)
 */
export const getCredoNomineeEligibility = (
  nominee: { id: string; joinDate?: string },
  rewardId: string,
  previousVotes: any[]
): {
  eligible: boolean;
  reason: string;
} => {
  // Check months of service
  const months = nominee.joinDate ? calculateWorkingExperienceMonths(nominee.joinDate) : 0;
  
  if (months < 3) {
    return {
      eligible: false,
      reason: `Not eligible yet - ${months} months (need 3+ months)`
    };
  }

  // Check if already won this Credo award
  const hasWonAward = previousVotes.some(v => 
    v.nomineeId === nominee.id && 
    v.rewardId === rewardId
  );

  if (hasWonAward) {
    return {
      eligible: false,
      reason: 'Already received this Credo award'
    };
  }

  return {
    eligible: true,
    reason: 'Eligible to be nominated'
  };
};

