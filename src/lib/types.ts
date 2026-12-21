import type { ThemeConfig } from './theme';
import type { ExperienceContent, OccasionDetails } from './occasions';

export type ProposalResponse = 'yes' | 'no';

export interface Proposal {
  id: string;
  recipient_name: string;
  custom_message: string | null;
  personalized_poem: string;
  /** This proposal's own theme (normalized on read; Black & Gold for legacy records). */
  theme: ThemeConfig;
  /** Occasion template id (normalized on read; romantic proposal for legacy records). */
  occasion: string;
  /** Occasion-specific details (date, location, achievement, ...). */
  occasionDetails: OccasionDetails;
  /** Editable experience texts generated from the occasion template. */
  content: ExperienceContent;
  /** Animation/decor variant derived from the occasion. */
  animation: string;
  unique_slug: string;
  created_at: string;
  updated_at: string;
  opened_at: string | null;
  response: ProposalResponse | null;
  response_at: string | null;
}

/** Only the fields a recipient link is allowed to see. */
export interface PublicProposal {
  recipient_name: string;
  custom_message: string | null;
  personalized_poem: string;
  unique_slug: string;
  /**
   * Theme traveling inside the link so it renders identically on any
   * device. Optional for backward compatibility — older links without a
   * theme render in Black & Gold.
   */
  theme?: ThemeConfig;
  /** Occasion template id. Absent on pre-occasion links → romantic proposal. */
  occasion?: string;
  occasionDetails?: OccasionDetails;
  content?: ExperienceContent;
  animation?: string;
}

export interface ProposalInput {
  recipient_name: string;
  custom_message?: string | null;
  personalized_poem: string;
  theme?: ThemeConfig;
  occasion?: string;
  occasionDetails?: OccasionDetails;
  content?: ExperienceContent;
  animation?: string;
}
