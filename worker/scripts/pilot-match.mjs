import {checkMatchConstraints,includesLoose,similarity} from "../../src/lib/auto-apply/candidate-matching.ts";
import {inferSeniority} from "../../src/lib/job-sources/normalization.ts";

export function score(job,p,skills) {
  if(!job.companies?.name || !job.location || !p.target_locations?.length ||
     !p.target_roles?.length || p.excluded_industries?.length || Number(p.minimum_salary)>0) return 0;
  const hosts={ashby:"https://jobs.ashbyhq.com/",greenhouse:"https://job-boards.greenhouse.io/"};
  if(!hosts[job.ats_type] || !job.application_url?.startsWith(hosts[job.ats_type])) return 0;
  if(!Object.values(checkMatchConstraints(job,{...p,willing_to_relocate:false})).every(Boolean)) return 0;
  if(p.employment_types?.length&&!job.employment_type) return 0;
  const level=inferSeniority(job.title)||job.seniority;
  if(p.seniority_levels?.length && !p.seniority_levels.includes(level)) return 0;
  const roles=p.target_roles.filter(role=>includesLoose(job.title,role) &&
    (!level || p.seniority_levels?.includes(level) || inferSeniority(role)===level || ['junior','intern'].includes(level)));
  if(!roles.length) return 0;
  const role=Math.max(...roles.map(r=>similarity(r,job.title)));
  if(role<30)return 0;
  const hits=skills.filter(s=>includesLoose(job.title+' '+(job.description??''),s)).length;
  const skill=skills.length?Math.min(100,Math.round(100*hits/Math.min(8,skills.length))):55;
  const result=Math.round(.55*role+.25*skill+20);
  return result>=Math.max(70,p.minimum_match_score??70)?result:0;
}
