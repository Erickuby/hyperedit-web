import type { PollResultsProps } from './PollResultsReveal';
import type { BarChartRevealProps } from './BarChartReveal';
import type { CodeShowcaseProps } from './CodeShowcase';
import type { JobSearchHookProps } from './JobSearchHook';
import type { JobSearchStepsProps } from './JobSearchSteps';
import type { JobSearchBenefitsProps } from './JobSearchBenefits';
import type { JobSearchCTAProps } from './JobSearchCTA';

export type TemplateId =
    | 'poll-results'
    | 'bar-chart'
    | 'code-showcase'
    | 'job-search-hook'
    | 'job-search-steps'
    | 'job-search-benefits'
    | 'job-search-cta';

export interface TemplateSelection {
    template: TemplateId;
    props: PollResultsProps | BarChartRevealProps | CodeShowcaseProps | JobSearchHookProps | JobSearchStepsProps | JobSearchBenefitsProps | JobSearchCTAProps;
    durationInSeconds: number;
}
