export type ProposalResponse = 'yes' | 'no';

export interface Proposal {
  id: string;
  owner_id: string;
  recipient_name: string;
  custom_message: string | null;
  personalized_poem: string;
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
}

export interface ProposalInput {
  recipient_name: string;
  custom_message?: string | null;
  personalized_poem: string;
}
