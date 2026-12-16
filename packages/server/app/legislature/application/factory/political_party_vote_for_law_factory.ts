import PoliticalPartyVoteForLaw from '#legislature/domain/models/political_party_vote_for_law';
import type { LegislatureType } from '#legislature/domain/models/legislature_type';
import type PoliticalParty from '#political-party/domain/models/political_party';
import type LawVoteResults from '#law/domain/model/law_vote_results';
import type LawVotesPercentagePerPoliticalAffiliation
  from '#law/domain/model/law_votes_percentage_per_political_affiliation';

export default class PoliticalPartyVoteForLawFactory {
  public create(
    politicalParty: PoliticalParty,
    lawVoteResults: LawVoteResults,
    lawVotesPercentagePerPoliticalParty: LawVotesPercentagePerPoliticalAffiliation,
    legislatureType: LegislatureType,
  ): PoliticalPartyVoteForLaw {
    const politicalPartyVoteForLaw = new PoliticalPartyVoteForLaw();
    politicalPartyVoteForLaw.politicalPartyId = politicalParty.id;
    politicalPartyVoteForLaw.lawVoteResultsId = lawVoteResults.id;
    politicalPartyVoteForLaw.votesFor = politicalParty.getVotesInFavorOfLaw(lawVotesPercentagePerPoliticalParty, legislatureType);
    politicalPartyVoteForLaw.votesAgainst = politicalParty.getVotesAgainstLaw(lawVotesPercentagePerPoliticalParty, legislatureType);
    return politicalPartyVoteForLaw;
  }
}
