/**
 * Checks whether a student satisfies all eligibility requirements for a job.
 * Returns a structured breakdown used on both backend validation and frontend display.
 */
export const checkJobEligibility = (student, job) => {
  const reasons = [];

  const studentCgpa = Number(student?.cgpa ?? 0);
  const minCgpa = Number(job?.minimumCGPA ?? 0);
  const cgpaMet = studentCgpa >= minCgpa;
  if (!cgpaMet) {
    reasons.push(`Minimum CGPA required is ${minCgpa} (your CGPA: ${studentCgpa})`);
  }

  const requiredSkills = Array.isArray(job?.requiredSkills) ? job.requiredSkills : [];
  const studentSkills = Array.isArray(student?.skills)
    ? student.skills.map((s) => s.trim().toLowerCase()).filter(Boolean)
    : [];

  const missingSkills = requiredSkills.filter(
    (skill) => !studentSkills.includes(skill.trim().toLowerCase())
  );
  const skillsMet = missingSkills.length === 0;
  if (!skillsMet) {
    reasons.push(`Missing required skills: ${missingSkills.join(', ')}`);
  }

  const jobGradYear = job?.graduationYear ? Number(job.graduationYear) : null;
  const studentGradYear = student?.graduationYear ? Number(student.graduationYear) : null;
  const graduationYearMet = !jobGradYear || studentGradYear === jobGradYear;
  if (!graduationYearMet) {
    reasons.push(
      `Eligible graduation year is ${jobGradYear} (your year: ${studentGradYear || 'Not set'})`
    );
  }

  const eligibleBranches = Array.isArray(job?.eligibleBranches)
    ? job.eligibleBranches.map((b) => b.trim().toLowerCase()).filter(Boolean)
    : [];
  const studentBranch = (student?.branch || '').trim().toLowerCase();
  const branchMet =
    eligibleBranches.length === 0 || (Boolean(studentBranch) && eligibleBranches.includes(studentBranch));
  if (!branchMet) {
    reasons.push(
      `Eligible branches: ${job.eligibleBranches.join(', ')} (your branch: ${
        student?.branch || 'Not set'
      })`
    );
  }

  return {
    isEligible: reasons.length === 0,
    reasons,
    details: {
      cgpaMet,
      skillsMet,
      missingSkills,
      graduationYearMet,
      branchMet,
    },
  };
};
