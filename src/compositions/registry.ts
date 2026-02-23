import type { PollResultsProps } from './PollResultsReveal';
import type { BarChartRevealProps } from './BarChartReveal';
import type { CodeShowcaseProps } from './CodeShowcase';

export type TemplateId = 'poll-results' | 'bar-chart' | 'code-showcase';

export interface TemplateSelection {
    template: TemplateId;
    props: PollResultsProps | BarChartRevealProps | CodeShowcaseProps;
    durationInSeconds: number;
}
