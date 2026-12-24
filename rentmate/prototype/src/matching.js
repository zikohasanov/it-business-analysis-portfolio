export function formatAZN(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '0 ₼';
  return `${Number(amount).toLocaleString('az-AZ')} ₼`;
}

export function formatDateAZ(isoString) {
  if (!isoString) return 'Qeyd edilməyib';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

export function calculateCompatibility(currentUser, candidate) {
  if (!currentUser || !candidate || currentUser.id === candidate.id) return null;

  let weightedSum = 0;
  let totalWeightAvailable = 0;
  const reasons = [];

  // 1. Budget compatibility (30%)
  if (currentUser.budget && candidate.budget) {
    totalWeightAvailable += 30;
    const diff = Math.abs(Number(currentUser.budget) - Number(candidate.budget));
    const ratio = Math.max(0, 1 - diff / Math.max(currentUser.budget, candidate.budget, 1));
    weightedSum += ratio * 30;
    if (diff <= 50) {
      reasons.push('Büdcəniz bir-birinə çox uyğundur.');
    }
  }

  // 2. Location / University compatibility (20%)
  if ((currentUser.district && candidate.district) || (currentUser.university && candidate.university)) {
    totalWeightAvailable += 20;
    let locScore = 0;
    if (currentUser.district && candidate.district && currentUser.district === candidate.district) {
      locScore += 0.6;
      reasons.push(`Hər ikiniz ${candidate.district} rayonuna üstünlük verirsiniz.`);
    }
    if (currentUser.university && candidate.university && currentUser.university === candidate.university) {
      locScore += 0.4;
      reasons.push('Eyni universitetdə təhsil alırsınız.');
    }
    weightedSum += Math.min(1, locScore) * 20;
  }

  // 3. Lifestyle compatibility (20%)
  if (Array.isArray(currentUser.lifestyle) && currentUser.lifestyle.length > 0 &&
      Array.isArray(candidate.lifestyle) && candidate.lifestyle.length > 0) {
    totalWeightAvailable += 20;
    const shared = currentUser.lifestyle.filter((tag) => candidate.lifestyle.includes(tag));
    const smokeConflict =
      (currentUser.lifestyle.includes('Siqaret çəkmirəm') && candidate.lifestyle.includes('Siqaret çəkirəm')) ||
      (currentUser.lifestyle.includes('Siqaret çəkirəm') && candidate.lifestyle.includes('Siqaret çəkmirəm'));

    let lifeRatio = shared.length / Math.max(Math.min(currentUser.lifestyle.length, candidate.lifestyle.length), 1);
    if (smokeConflict) lifeRatio *= 0.4;
    weightedSum += Math.min(1, lifeRatio) * 20;

    if (shared.length >= 2 && !smokeConflict) {
      reasons.push('Gündəlik həyat tərzi vərdişləriniz oxşardır.');
    }
  }

  // 4. Move-in date compatibility (15%)
  if (currentUser.moveInDate && candidate.moveInDate) {
    totalWeightAvailable += 15;
    const d1 = new Date(currentUser.moveInDate).getTime();
    const d2 = new Date(candidate.moveInDate).getTime();
    if (!isNaN(d1) && !isNaN(d2)) {
      const daysDiff = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
      const dateRatio = daysDiff <= 15 ? 1 : daysDiff <= 45 ? 0.6 : 0.25;
      weightedSum += dateRatio * 15;
      if (daysDiff <= 15) {
        reasons.push('Köçmə tarixləriniz üst-üstə düşür.');
      }
    }
  }

  // 5. Housing preference compatibility (15%)
  if (currentUser.housingType && candidate.housingType) {
    totalWeightAvailable += 15;
    const sameType = currentUser.housingType === candidate.housingType;
    weightedSum += (sameType ? 1 : 0.5) * 15;
    if (sameType) {
      reasons.push('Yaşayış növü seçiminiz eynidir.');
    }
  }

  if (totalWeightAvailable < 40) return null;

  const score = Math.round((weightedSum / totalWeightAvailable) * 100);
  return {
    score,
    reasons: reasons.length > 0 ? reasons : ['Əsas meyarlar üzrə baza uyğunluq mövcuddur.']
  };
}

export function getTotalMonthlyWithUtilities(apt) {
  if (!apt) return 0;
  const u = apt.utilities || {};
  const uSum = Number(u.electricity || 0) + Number(u.gas || 0) + Number(u.water || 0) + Number(u.internet || 0);
  return Number(apt.rentPerPerson || 0) + uSum;
}

